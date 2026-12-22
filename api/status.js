/** Public freshness information for the data sources used by PerData. */
import { applyCors, handleRateLimit } from "./_lib/ratelimit.js";
import { d1 } from "./_lib/d1.js";
import { backupStatus } from "./_lib/backup.js";

const hoursSince = (value) => {
  const time = Date.parse(value);
  return Number.isFinite(time) ? Math.max(0, Math.round(((Date.now() - time) / 36e5) * 10) / 10) : null;
};

let smvDateCache = { fecha: null, at: 0 };

function source(updatedAt, staleAfterHours, extra = {}) {
  return { updatedAt: updatedAt || null, ageHours: hoursSince(updatedAt), staleAfterHours, ...extra };
}

async function latestForecastRun() {
  const base = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_KEY || "";
  if (!base || !key) return source(null, 30, { error: "supabase_not_configured" });
  try {
    const r = await fetch(`${base}/rest/v1/forecasts?select=run_at&order=run_at.desc&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) return source(null, 30, { error: `supabase_${r.status}` });
    const rows = await r.json();
    return source(rows[0]?.run_at, 30, { runAt: rows[0]?.run_at || null });
  } catch {
    return source(null, 30, { error: "supabase_unreachable" });
  }
}

async function latestSmvClose() {
  const smvSource = (fecha) => source(fecha ? `${fecha}T23:59:59Z` : null, 96, {
    fecha: fecha || null,
    observationDate: fecha || null,
    ageDays: fecha ? Math.max(0, Math.floor((Date.now() - Date.parse(fecha)) / 864e5)) : null,
    // Más allá del umbral, el vigía/watchdog lo clasifican como aviso de fuente externa sin datos;
    // la sonda a la SMV (scripts/watchdog.js) es la que confirma la causa. Aquí solo se marca la edad.
    ...(fecha && Math.floor((Date.now() - Date.parse(fecha)) / 36e5) > 96 ? { fuenteExterna: true } : {}),
  });
  const hasFreshCache = Date.now() - smvDateCache.at < 5 * 60 * 1000;
  let fecha = hasFreshCache ? smvDateCache.fecha : null;
  const db = d1();
  if (!hasFreshCache && db) {
    try {
      const row = await db.prepare("select max(fecha) as fecha from cotizaciones_smv").first();
      fecha = row?.fecha || null;
      smvDateCache = { fecha, at: Date.now() };
    } catch { /* Try Supabase when D1 is unavailable or empty. */ }
  }
  if (fecha) return smvSource(fecha);
  const base = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_KEY || "";
  if (!base || !key) return source(null, 96, { error: "supabase_not_configured" });
  try {
    const r = await fetch(`${base}/rest/v1/cotizaciones_smv?select=fecha&order=fecha.desc&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) return source(null, 96, { error: `supabase_${r.status}` });
    const fecha = (await r.json())[0]?.fecha || null;
    smvDateCache = { fecha, at: Date.now() };
    return smvSource(fecha);
  } catch {
    return source(null, 96, { error: "supabase_unreachable" });
  }
}

async function latestNews() {
  try {
    const r = await fetch("https://raw.githubusercontent.com/Wagustin/macro-data-explorer/main/data/noticias.json", { signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error("news unavailable");
    const d = await r.json();
    return source(d.actualizado, 6, { count: (d.noticias || []).length });
  } catch {
    return source(null, 6, { error: "news_unreachable" });
  }
}

// Historias del resumen «Lo importante de hoy» que revisó un segundo modelo: ok true o false cuenta
// como revisada (un revisor respondió); null o sin campo, no.
export async function latestRevision() {
  try {
    const r = await fetch("https://raw.githubusercontent.com/Wagustin/macro-data-explorer/main/data/noticias-resumen.json", { signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error("digest unavailable");
    const d = await r.json();
    const historias = d.historias || [];
    const revisadas = historias.filter((h) => typeof h.revision?.ok === "boolean").length;
    return { actualizado: d.actualizado || null, historias: historias.length, revisadas, pct: historias.length ? Math.round((100 * revisadas) / historias.length) : null };
  } catch {
    return { error: "digest_unreachable" };
  }
}

// Fecha del último dato del archivo. Con `series`, la del más atrasado de esas series: así un cobre
// detenido no queda tapado por un dólar al día (factores de la lectura del dólar del boletín).
export async function latestOfficial(file, staleAfterHours, { series = null } = {}) {
  try {
    const r = await fetch(`https://raw.githubusercontent.com/Wagustin/macro-data-explorer/main/data/official/${file}.json`, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error("official data unavailable");
    const data = await r.json();
    const lastOf = (item) => {
      const rows = Array.isArray(item) ? item : item?.serie;
      return Array.isArray(rows) ? rows.map((row) => row?.[0]).filter(Boolean).sort().at(-1) || null : null;
    };
    let date;
    if (series) {
      const lasts = series.map((k) => lastOf(data.series?.[k]));
      date = lasts.includes(null) ? null : lasts.sort()[0];
    } else {
      date = Object.values(data.series || {}).map(lastOf).filter(Boolean).sort().at(-1) || null;
    }
    return source(date ? `${date}T23:59:59Z` : null, staleAfterHours, { observationDate: date });
  } catch {
    return source(null, staleAfterHours, { error: "official_data_unreachable" });
  }
}

async function latestD1Sync() {
  const db = d1();
  if (!db) return source(null, 30, { error: "d1_unavailable" });
  try {
    const row = await db.prepare("select max(synced_at) as synced_at from sync_meta").first();
    return source(row?.synced_at, 30);
  } catch {
    return source(null, 30, { error: "d1_sync_time_unavailable" });
  }
}

// Snapshot completo de las fuentes. Cada petición real a /api/status lo recalcula; la memo de abajo evita
// repetirlo: ~8 subpeticiones (Supabase, GitHub raw, lista de R2) no hacen falta cada pocos segundos.
async function calcularEstado() {
  // cobre: cobre y WTI del BCRP (llegan con 2 días hábiles de rezago; feriados largos: 6 días).
  // regionFx: real brasileño (PTAX) y peso colombiano (TRM), publicados el mismo día.
  const [forecasts, news, smv, bcrp, eia, d1Sync, backup, cobre, regionFx, revision] = await Promise.all([
    latestForecastRun(), latestNews(), latestSmvClose(), latestOfficial("bcrp-daily", 96), latestOfficial("eia-oil", 240), latestD1Sync(), backupStatus({ BACKUPS: globalThis.PERDATA_BACKUPS, BACKUP_KEY: process.env.BACKUP_KEY }),
    latestOfficial("bcrp-daily", 144, { series: ["COBRE", "WTI"] }), latestOfficial("region-fx", 120, { series: ["USDBRL", "USDCOP"] }), latestRevision(),
  ]);
  return { ok: true, now: new Date().toISOString(), forecasts, news, smv, bcrp, eia, d1Sync, backup, cobre, regionFx, revision };
}

// Memo en memoria del módulo: 45 s. Los umbrales del vigía y del watchdog (scripts/watchdog.js,
// scripts/vigia.mjs) están en horas, así que una lectura de hasta 45 s de antigüedad no les afecta.
// Las peticiones que llegan mientras se calcula comparten la misma promesa. Si el cálculo falla, no se guarda.
export const STATUS_TTL_MS = 45000;
let memo = null;

export function _resetStatusCache() { memo = null; }

export function obtenerEstado(ahora = Date.now(), calcular = calcularEstado) {
  if (memo && ahora - memo.at < STATUS_TTL_MS) return memo.promesa;
  const entrada = { at: ahora, promesa: calcular() };
  memo = entrada;
  entrada.promesa.catch(() => { if (memo === entrada) memo = null; });
  return entrada.promesa;
}

export default async function handler(req, res) {
  applyCors(req, res, "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Método no permitido." });
  if (handleRateLimit(req, res)) return;
  const estado = await obtenerEstado();
  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(estado));
}
