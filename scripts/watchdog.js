// PerData watchdog: checks the live site and the daily jobs, and emails the owner when something breaks.
// Runs hourly on GitHub Actions (.github/workflows/watchdog.yml), outside our servers, so it also
// notices when Vercel, Supabase or the home server go down.
// One open GitHub issue (label "watchdog") per incident: email when it opens and when it recovers,
// never on every run.
// Usage: node scripts/watchdog.js [--base https://perdata.site] [--full] [--dry-run]
import path from "node:path";
import { pathToFileURL } from "node:url";
import { URL_SMV } from "./fetch-smv-open.js";
import { URL_SMV as URL_SMV_COTIZACIONES, consultarUltimoCierreSmv } from "./fetch-smv-precios.js";

const args = process.argv.slice(2);
const bi = args.indexOf("--base");
const BASE = bi > -1 && args[bi + 1] ? args[bi + 1] : "https://perdata.site";
const DRY = args.includes("--dry-run");

const { GITHUB_TOKEN, GITHUB_REPOSITORY, RESEND_API_KEY, ALERT_EMAIL } = process.env;
const ALERT_FROM = process.env.ALERT_FROM || "PerData Watchdog <soporte@perdata.site>";
const LABEL = "watchdog";

const MAX_FORECAST_AGE_H = 30; // daily model batch at 11:00 UTC
const MAX_NEWS_AGE_H = 30; // daily news refresh at 05:00 UTC
const MAX_FX_AGE_DAYS = 5; // BCRP daily series (weekends and holidays)
export const MAX_SHAREHOLDERS_AGE_DAYS = 5; // SMV open dataset (scripts/fetch-smv-open.js exits 0 on error)
export const MAX_SMV_CLOSE_AGE_DAYS = 4; // Lima closes: weekends and holidays leave up to 4 days without a session
export { consultarUltimoCierreSmv };
// Marker that labels the daily external-source notice comments/issues (see procesarWatchdog).
export const AVISO_DIARIO_MARCA = "PerData aviso diario";

async function getOnce(path, { json = false, timeout = 20000 } = {}) {
  const t0 = Date.now();
  const r = await fetch(BASE + path, { headers: { "User-Agent": "PerDataWatchdog/1.0" }, signal: AbortSignal.timeout(timeout) });
  const body = json ? await r.json().catch(() => null) : await r.text();
  return { status: r.status, body, ms: Date.now() - t0 };
}

// A network error (no HTTP answer at all) is retried once after 10 s before it counts as a failure:
// on 29-oct a single "fetch failed" from the GitHub runner raised an alert while the site was up
async function get(path, opts) {
  try {
    return await getOnce(path, opts);
  } catch (e) {
    await new Promise((resolve) => setTimeout(resolve, 10000));
    return getOnce(path, opts);
  }
}

// GitHub's raw host sometimes answers 503 for a few seconds (three false alarms, 25 to 27-Dec-2026):
// a network error, 429 or 5xx is retried twice before the check sees it.
export async function leerCrudo(url, { fetchImpl = fetch, espera = 10000, intentos = 3 } = {}) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetchImpl(url, { signal: AbortSignal.timeout(15000) });
      if (i >= intentos || (r.status !== 429 && r.status < 500)) return r;
    } catch (e) {
      if (i >= intentos) throw e;
    }
    await new Promise((resolve) => setTimeout(resolve, espera));
  }
}

// What a green send can still get wrong: images that no longer load in the inbox, and the AI reading
// silently falling back to the deterministic one day after day.
export async function checkCalidadBoletin({ fetchImpl = fetch, espera } = {}) {
  const repo = process.env.GITHUB_REPOSITORY || "Wagustin/macro-data-explorer";
  const r = await leerCrudo(`https://raw.githubusercontent.com/${repo}/main/data/boletin-last.json?t=${Date.now()}`, { fetchImpl, espera });
  if (!r.ok) throw new Error(`no se pudo leer el registro de envío (HTTP ${r.status})`);
  const d = await r.json();
  const rotas = [];
  for (const url of d.imagenes || []) {
    const img = await leerCrudo(url, { fetchImpl, espera });
    if (!img.ok) rotas.push(`${url.split("/").slice(-2).join("/")} (HTTP ${img.status})`);
  }
  if (rotas.length) throw new Error(`imágenes del correo del ${d.date} que no cargan: ${rotas.join(", ")}`);
  if (d.dias_sin_ia >= 3) throw new Error(`${d.dias_sin_ia} envíos seguidos sin la lectura del dólar con IA`);
  return `${(d.imagenes || []).length} imágenes cargan; envíos seguidos sin IA: ${d.dias_sin_ia ?? "sin registrar"}`;
}

const checks = [
  ["Portada", async () => {
    const r = await get("/");
    if (r.status !== 200 || !r.body.includes("PerData")) throw new Error(`HTTP ${r.status}`);
    return `${r.ms} ms`;
  }],
  ["Terminal, Empresas y Precios", async () => {
    for (const p of ["/explorer", "/empresas", "/precios"]) {
      const r = await get(p);
      if (r.status !== 200) throw new Error(`${p}: HTTP ${r.status}`);
    }
    return "200";
  }],
  ["Datos del dólar (BCRP)", async () => {
    const r = await get("/api/historical?symbol=PEN%3DX", { json: true });
    const daily = r.body?.daily || r.body?.series || [];
    const last = daily[daily.length - 1]?.date;
    if (!last) throw new Error(`sin datos (HTTP ${r.status})`);
    const age = (Date.now() - Date.parse(last)) / 864e5;
    if (age > MAX_FX_AGE_DAYS) throw new Error(`último dato del ${last}`);
    if (!/BCRP/.test(r.body?.dailySource || "")) throw new Error(`el BCRP no responde; se está usando ${r.body?.dailySource || "otra fuente"}`);
    return `último dato ${last}`;
  }],
  ["Proyección a 1 mes", async () => {
    const r = await get("/api/forecast?symbol=PEN%3DX&horizon=1", { json: true });
    if (r.status !== 200 || r.body?.success === false) throw new Error(r.body?.error || `HTTP ${r.status}`);
    return `${r.ms} ms`;
  }],
  ["Proyecciones diarias (PerData Engine)", async () => {
    const r = await get("/api/status", { json: true });
    const f = r.body?.forecasts;
    if (!f || f.error) throw new Error(f?.error || `HTTP ${r.status}`);
    if (f.ageHours > MAX_FORECAST_AGE_H) throw new Error(`la última corrida fue hace ${f.ageHours} h (${f.runAt})`);
    return `hace ${f.ageHours} h`;
  }],
  ["Motor: calidad del último cálculo", async () => {
    const repo = process.env.GITHUB_REPOSITORY || "Wagustin/macro-data-explorer";
    const r = await leerCrudo(`https://raw.githubusercontent.com/${repo}/main/data/engine-report.json?t=${Date.now()}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const d = await r.json();
    const updated = d.actualizado || d.run_at;
    const age = (Date.now() - Date.parse(updated)) / 36e5;
    if (age > 30) throw new Error(`informe de hace ${Math.round(age)} h (${updated})`);
    const total = d.filas ?? d.total_filas ?? 0;
    const discarded = d.descartadas ?? 0;
    const pct = d.pct_descartadas ?? (total > 0 ? (discarded / total) * 100 : 0);
    if (pct > 5) throw new Error(`descartadas: ${pct.toFixed(1)}% (${discarded}/${total})`);
    if (d.exito === false) throw new Error("el motor falló la validación");
    return `hace ${Math.round(age)} h, ${d.validas ?? total} válidas, descartadas ${pct.toFixed(1)}%`;
  }],
  ["Copia de seguridad", async () => {
    const r = await get("/api/status", { json: true });
    const b = r.body?.backup;
    if (!b || b.error) throw new Error(b?.error || `HTTP ${r.status}`);
    if (b.edadHoras > 30) throw new Error(`última copia de ${b.fecha}, hace ${b.edadHoras} h`);
    if (b.incompletas?.length) throw new Error(`copia del ${b.fecha} incompleta: ${b.incompletas.join(", ")}`);
    return `${b.fecha}, hace ${b.edadHoras} h`;
  }],
  ["Cotizaciones de Lima (SMV)", () => checkCotizacionesSmv()],
  ["Noticias", async () => {
    const r = await get("/api/status", { json: true });
    const n = r.body?.news;
    if (!n || n.error) throw new Error(n?.error || `HTTP ${r.status}`);
    if (n.ageHours > MAX_NEWS_AGE_H) throw new Error(`actualizadas hace ${n.ageHours} h`);
    if (!n.count) throw new Error("0 noticias");
    return `${n.count} noticias, hace ${n.ageHours} h`;
  }],
  ["Hechos de importancia (SMV)", async () => {
    const r = await leerCrudo(`https://raw.githubusercontent.com/${process.env.GITHUB_REPOSITORY || "Wagustin/macro-data-explorer"}/main/data/smv-hechos.json`);
    const d = await r.json();
    const age = (Date.now() - Date.parse(d.actualizado)) / 36e5;
    if (!(age <= 30)) throw new Error(`última lectura hace ${Math.round(age)} h (${d.actualizado})`);
    return `leído hace ${Math.round(age)} h`;
  }],
  ["Accionistas (SMV)", () => checkAccionistasSmv()],
  ["Datos oficiales (EIA, Banco Mundial, SUNAT)", async () => {
    const repo = process.env.GITHUB_REPOSITORY || "Wagustin/macro-data-explorer";
    const r = await leerCrudo(`https://raw.githubusercontent.com/${repo}/main/data/official/sunat-fx.json`);
    const d = await r.json();
    const age = (Date.now() - Date.parse(d.actualizado)) / 864e5;
    if (!(age <= 4)) throw new Error(`última descarga hace ${Math.round(age)} días (${d.actualizado})`);
    return `descargados hace ${Math.round(age * 24)} h`;
  }],
  ["Resumen de noticias (IA)", async () => {
    const repo = process.env.GITHUB_REPOSITORY || "Wagustin/macro-data-explorer";
    const r = await leerCrudo(`https://raw.githubusercontent.com/${repo}/main/data/noticias-resumen.json`);
    const d = await r.json();
    const age = (Date.now() - Date.parse(d.actualizado)) / 36e5;
    if (!(age <= 12)) throw new Error(`último resumen hace ${Math.round(age)} h`);
    return `${d.historias?.length || 0} historias, hace ${Math.round(age)} h (${d.modelo})`;
  }],
  ["Boletín de hoy", async () => {
    const lima = new Date(Date.now() - 5 * 36e5);
    const diaDeEnvio = lima.getUTCDay() >= 1 && lima.getUTCDay() <= 6;
    const minutes = lima.getUTCHours() * 60 + lima.getUTCMinutes();
    if (!diaDeEnvio || minutes < 7 * 60 + 30) return "no toca revisar todavía";
    const repo = process.env.GITHUB_REPOSITORY || "Wagustin/macro-data-explorer";
    const r = await leerCrudo(`https://raw.githubusercontent.com/${repo}/main/data/boletin-last.json?t=${Date.now()}`);
    if (!r.ok && r.status !== 404) throw new Error(`no se pudo leer el registro de envío (HTTP ${r.status})`);
    const d = r.ok ? await r.json() : {};
    const today = lima.toISOString().slice(0, 10);
    if (d.date !== today) throw new Error(`no se ha enviado hoy (último envío: ${d.date || "nunca"})`);
    return `enviado a ${d.recipients} destinatario(s)`;
  }],
  ["Calidad del boletín (IA e imágenes)", () => checkCalidadBoletin()],
];

async function gh(method, path, body) {
  const r = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}${path}`, {
    method,
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error(`GitHub ${method} ${path}: HTTP ${r.status}`);
  return r.status === 204 ? null : r.json();
}

async function email(subject, text) {
  if (!RESEND_API_KEY || !ALERT_EMAIL) return console.log("(sin RESEND_API_KEY/ALERT_EMAIL: no se envía correo)");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: ALERT_FROM, to: [ALERT_EMAIL], subject, text }),
  });
  if (!r.ok) throw new Error(`Resend: HTTP ${r.status} ${await r.text()}`);
}

export async function checkAccionistasSmv({
  repo = GITHUB_REPOSITORY || "Wagustin/macro-data-explorer",
  sourceUrl = URL_SMV,
  fetchImpl = fetch,
  now = Date.now(),
  espera,
} = {}) {
  const r = await leerCrudo(`https://raw.githubusercontent.com/${repo}/main/data/smv-accionistas.json?t=${now}`, { fetchImpl, espera });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const d = await r.json();
  const age = (now - Date.parse(d?.actualizado)) / 864e5;
  if (!Number.isFinite(age)) throw new Error("sin fecha de actualización");
  if (age <= MAX_SHAREHOLDERS_AGE_DAYS) return `actualizado hace ${Math.round(age * 24)} h`;

  // File is stale: probe the external SMV endpoint to distinguish an external outage from our own job failing.
  let src;
  try {
    src = await fetchImpl(sourceUrl, {
      headers: { "User-Agent": "PerDataBot/1.0 (+https://perdata.site)" },
      signal: AbortSignal.timeout(15000),
    });
  } catch (e) {
    const motivo = e.name === "TimeoutError" ? "timeout" : "error de red";
    return { aviso: true, info: `fuente externa caída (${motivo}); datos del ${d.actualizado}` };
  }
  await src.body?.cancel?.().catch(() => {});
  if (!src.ok) {
    return { aviso: true, info: `fuente externa caída (HTTP ${src.status}); datos del ${d.actualizado}` };
  }
  throw new Error(`actualizado hace ${Math.round(age)} días (${d.actualizado})`);
}

// Cotizaciones de Lima: distingues «nuestro job falló» de «la SMV no publica».
// Si el último cierre guardado es viejo, se consulta (una vez, con timeout) el último cierre que
// la propia SMV publica para ALICORC1: si tampoco tiene datos más nuevos que los nuestros, el
// check es AVISO («fuente externa sin datos», sin FALLA ni run en rojo); si la fuente tiene datos
// nuevos, es FALLA de nuestro job; si la sonda falla o es ambigua, sigue en FALLA como siempre.
export async function checkCotizacionesSmv({
  status = null,
  fetchImpl = fetch,
  sondaImpl = consultarUltimoCierreSmv,
  now = Date.now(),
  base = BASE,
  nemo = "ALICORC1",
  timeoutMs = 30000,
} = {}) {
  let smv = status?.smv ?? null;
  if (!smv) {
    const r = await getOnce(`/api/status`, { json: true });
    // getOnce usa BASE del módulo; aquí respetamos `base` si el llamante pasó otra.
    smv = r.body?.smv ?? null;
    if (!smv || smv.error) throw new Error(smv?.error || `HTTP ${r.status}`);
  }
  if (!smv || smv.error) throw new Error(smv?.error || "sin bloque smv en /api/status");
  const fecha = smv.fecha || null;
  const ageDays = typeof smv.ageDays === "number" ? smv.ageDays : fecha ? Math.floor((now - Date.parse(fecha)) / 864e5) : NaN;
  if (!Number.isFinite(ageDays)) throw new Error("sin fecha del último cierre");
  if (ageDays <= MAX_SMV_CLOSE_AGE_DAYS) return `último cierre ${fecha}`;

  // Cierre viejo: sonda barata a la propia SMV para un nemónico líquido, con timeout.
  let sonda;
  try {
    sonda = await sondaImpl({ nemo, fetchImpl, timeoutMs });
  } catch (e) {
    // La sonda nunca debería lanzar; si lo hace, se trata como ambigua (FALLA, como hoy).
    throw new Error(`último cierre guardado: ${fecha} (sonda a la SMV falló: ${e.message})`);
  }
  if (!sonda?.ok) {
    throw new Error(`último cierre guardado: ${fecha} (sonda a la SMV: ${sonda?.motivo || "sin respuesta"})`);
  }
  // La fuente tampoco tiene datos más nuevos que los nuestros (incluye «sin registros»).
  if (!sonda.fecha || !fecha || sonda.fecha <= fecha) {
    const desde = fecha || "—";
    return {
      aviso: true,
      info: `fuente externa sin datos nuevos: la SMV no publica cierres posteriores al ${desde} (último guardado ${desde}); el job diario sigue intentando solo y actualizará en cuanto la SMV publique. No hace falta que hagas nada.`,
    };
  }
  // The SMV publishes in the Lima evening and our job runs after 01:00 UTC (later when GitHub delays it):
  // until 10:00 UTC of the day after that close, not having it yet is not a failure.
  if (now < Date.parse(`${sonda.fecha}T10:00:00Z`) + 864e5) {
    return { aviso: true, info: `último guardado ${fecha}; la SMV acaba de publicar ${sonda.fecha} y el job de la noche aún tiene margen. No hace falta que hagas nada.` };
  }
  // La fuente SÍ tiene datos más nuevos: es fallo de nuestro job.
  throw new Error(`último cierre guardado: ${fecha}; la SMV ya publica hasta ${sonda.fecha} para ${nemo}`);
}

export async function evaluarChecks(checksList = checks) {
  const results = [];
  for (const [name, fn] of checksList) {
    try {
      const res = await fn();
      if (res && typeof res === "object" && res.aviso) {
        results.push({ name, ok: true, aviso: true, info: res.info });
      } else {
        results.push({ name, ok: true, aviso: false, info: res });
      }
    } catch (e) {
      results.push({ name, ok: false, aviso: false, info: e.name === "TimeoutError" ? "no responde (timeout)" : e.message });
    }
  }
  return results;
}

export function formatearReporte(results) {
  return results.map((r) => `${r.aviso ? "AVISO" : r.ok ? "OK   " : "FALLA"}  ${r.name}: ${r.info}`).join("\n");
}

// ¿Ya avisamos hoy de avisos externos (marca + fecha de Lima de hoy) en el cuerpo o en un comentario?
// Con 4 días de margen entre los umbrales, el aviso diario nunca pisa un fallo real recién abierto.
export function avisoDiarioYaEnviadoHoy(textos, hoy) {
  if (!hoy) return false;
  return (textos || []).some((t) => String(t).includes(AVISO_DIARIO_MARCA) && String(t).includes(hoy));
}

export async function procesarWatchdog({
  checksList = checks,
  dry = DRY,
  token = GITHUB_TOKEN,
  repo = GITHUB_REPOSITORY,
  runId = process.env.GITHUB_RUN_ID,
  now = new Date(),
  ghImpl = gh,
  emailImpl = email,
  log = console.log,
} = {}) {
  const results = await evaluarChecks(checksList);
  const failed = results.filter((r) => !r.ok);
  const avisosExternos = results.filter((r) => r.aviso);
  const report = formatearReporte(results);
  log(report);

  if (dry || !token || !repo) return { exitCode: failed.length ? 1 : 0, results, failed, report };

  const open = await ghImpl("GET", `/issues?state=open&labels=${LABEL}&per_page=1`);
  const runUrl = runId ? `https://github.com/${repo}/actions/runs/${runId}` : "";
  const hoy = new Date(now.getTime() - 5 * 36e5).toISOString().slice(0, 10); // fecha en Lima

  // Fuente externa sin datos (AVISO, sin FALLA): aviso claro una vez al día como máximo.
  // - Con incidencia abierta: comentario con marca en la misma incidencia (sin correo nuevo).
  // - Sin incidencia ni fallos: una incidencia SOLO de aviso (sin etiqueta "watchdog", para que no
  //   quede abierta para siempre ni la cierre un run posterior) + correo una vez al día.
  // - Con fallos reales: el aviso va dentro del cuerpo del fallo, en vez de una incidencia aparte.
  // Cuando la fuente vuelve (sin avisos y sin fallos), la incidencia de aviso se cierra sola.
  const esAvisoPuro = (issue) => issue && !String(issue.title || "").startsWith("Incidencia:");
  let avisoIssue = null;
  if (avisosExternos.length && open.length) avisoIssue = open.find(esAvisoPuro) || null;

  const textoAvisoDiario = (r) =>
    `${AVISO_DIARIO_MARCA} ${hoy}: fuente externa sin datos nuevos.\n${r.info}\nQué hacemos solo: el job diario sigue intentando cada día; cuando la SMV publique, los datos se actualizan sin tocar nada.\nQué no hace falta que hagas: nada. No es un fallo de PerData; no abras ni cierres nada a mano.`;

  if (failed.length && !open.length) {
    const title = `Incidencia: ${failed.map((f) => f.name).join(", ")}`;
    const extra = avisosExternos.length
      ? `\n\n${avisosExternos.map(textoAvisoDiario).join("\n\n")}`
      : "";
    const body = `${report}${extra}\n\nDetectado: ${now.toISOString()}\n${runUrl}`;
    const issue = await ghImpl("POST", "/issues", { title, body: "```\n" + body + "\n```", labels: [LABEL] });
    await emailImpl(`PerData: ${title}`, `${body}\n\nIncidencia: ${issue.html_url}\n\nSe volverá a avisar cuando se recupere.`);
  } else if (failed.length && open.length) {
    log(`Incidencia ya abierta: ${open[0].html_url} (sin correo nuevo)`);
  } else if (!failed.length && open.length) {
    const [primera, ...resto] = open;
    const hayFalloReal = open.some((i) => !esAvisoPuro(i));
    if (!avisosExternos.length && !hayFalloReal) {
      await ghImpl("POST", `/issues/${primera.number}/comments`, { body: "Recuperado:\n```\n" + report + "\n```" });
      await ghImpl("PATCH", `/issues/${primera.number}`, { state: "closed" });
      await emailImpl("PerData: recuperado", `Todo vuelve a funcionar.\n\n${report}\n\n${primera.html_url}`);
    } else {
      // comments de las incidencias sin etiqueta y de la primera con etiqueta: permite detectar el
      // aviso diario de hoy y cerrar el aviso cuando la fuente vuelva (sin tocar la incidencia de fallo).
      const textosPorIssue = new Map();
      for (const issue of open.filter((i) => esAvisoPuro(i) || i === primera)) {
        try {
          const comments = await ghImpl("GET", `/issues/${issue.number}/comments?per_page=20`);
          textosPorIssue.set(issue.number, [...(Array.isArray(comments) ? comments : []).map((c) => c?.body || ""), issue.body || ""]);
        } catch { textosPorIssue.set(issue.number, [issue.body || ""]); }
      }
      const yaAvisadoHoy = [...textosPorIssue.values()].some((textos) => avisoDiarioYaEnviadoHoy(textos, hoy));
      const recupero = !avisosExternos.length && hayFalloReal;
      if (recupero) {
        await ghImpl("POST", `/issues/${primera.number}/comments`, { body: "Recuperado:\n```\n" + report + "\n```" });
        await ghImpl("PATCH", `/issues/${primera.number}`, { state: "closed" });
        await emailImpl("PerData: recuperado", `Todo vuelve a funcionar.\n\n${report}\n\n${primera.html_url}`);
      }
      if (avisosExternos.length) {
        const cuerpo = avisosExternos.map(textoAvisoDiario).join("\n\n");
        if (avisoIssue) {
          if (!yaAvisadoHoy) {
            await ghImpl("POST", `/issues/${avisoIssue.number}/comments`, { body: cuerpo });
            log(`Aviso diario en ${avisoIssue.html_url} (sin correo nuevo)`);
          } else {
            log(`Aviso diario ya enviado hoy en ${avisoIssue.html_url}`);
          }
        } else if (!yaAvisadoHoy && !hayFalloReal) {
          const issue = await ghImpl("POST", "/issues", {
            title: "Aviso: fuente externa sin datos nuevos",
            body: cuerpo + `\n\nDetectado: ${now.toISOString()}`,
          });
          await emailImpl("PerData: aviso de fuente externa", `${cuerpo}\n\nIncidencia: ${issue.html_url}`);
        } else if (!yaAvisadoHoy && hayFalloReal) {
          // Hay fallo real abierto pero no aviso de hoy: deja el aviso diario en esa incidencia (sin correo).
          await ghImpl("POST", `/issues/${primera.number}/comments`, { body: cuerpo });
          log(`Aviso diario en ${primera.html_url} (sin correo nuevo)`);
        } else {
          log("Aviso diario ya enviado hoy");
        }
      }
      if (!avisosExternos.length) {
        // La fuente volvió: cierra la incidencia solo de aviso si sigue abierta.
        for (const issue of open.filter((i) => esAvisoPuro(i))) {
          let yaCerrada = false;
          try {
            const detalle = await ghImpl("GET", `/issues/${issue.number}`);
            yaCerrada = detalle?.state === "closed" || String(detalle?.body || "").includes("Recuperado:");
          } catch { yaCerrada = false; }
          if (!yaCerrada) {
            await ghImpl("POST", `/issues/${issue.number}/comments`, { body: "Recuperado: la fuente externa volvió a publicar.\n```\n" + report + "\n```" });
            await ghImpl("PATCH", `/issues/${issue.number}`, { state: "closed" });
          }
        }
      }
    }
  } else if (avisosExternos.length) {
    // Sin fallos y sin incidencias abiertas: la primera vez abre la incidencia de aviso y envía
    // el correo del día. Las corridas siguientes la encuentran en `open` y van por comentario.
    const cuerpo = avisosExternos.map(textoAvisoDiario).join("\n\n");
    const issue = await ghImpl("POST", "/issues", {
      title: "Aviso: fuente externa sin datos nuevos",
      body: cuerpo + `\n\nDetectado: ${now.toISOString()}`,
    });
    await emailImpl("PerData: aviso de fuente externa", `${cuerpo}\n\nIncidencia: ${issue.html_url}`);
  }
  return { exitCode: failed.length ? 1 : 0, results, failed, report };
}

// Once a day the full smoke suite (107 checks) runs as one more check
async function main() {
  if (args.includes("--full")) {
    checks.push(["Pruebas completas (smoke)", async () => {
      const { execFileSync } = await import("node:child_process");
      try {
        const out = execFileSync("node", ["scripts/smoke.js", "--base", BASE], { encoding: "utf8", timeout: 300000 });
        return (out.match(/TOTAL:.*$/m) || ["ok"])[0].replace(/\x1b\[[0-9;]*m/g, "");
      } catch (e) {
        const out = String(e.stdout || "").replace(/\x1b\[[0-9;]*m/g, "");
        const fails = out.split("\n").filter((l) => l.includes("FAIL")).slice(0, 6).join("; ");
        throw new Error(fails || e.message);
      }
    }]);
  }

  if (args.includes("--test-email")) {
    await email("PerData: prueba del vigilante", "Si lees esto, las alertas de PerData llegan bien a tu correo.\n\nNo hay que hacer nada.");
    console.log("Correo de prueba enviado");
    process.exit(0);
  }

  const { exitCode } = await procesarWatchdog();
  process.exit(exitCode);
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  main();
}
