// eval-lectura-dolar.js
// Mide la explicación del dólar sobre días pasados reconstruidos con data/official (no envía nada).
//   node scripts/eval-lectura-dolar.js                       # simulado: determinista + guardas ante salidas malas
//   NVIDIA_API_KEY=... node scripts/eval-lectura-dolar.js --real --reps 20 \
//     --modelos nvidia/nemotron-3-ultra-550b-a55b,minimaxai/minimax-m3.1-flash,openai/gpt-oss-20b,z-ai/glm-5.3
// Con --real, por modelo y día: latencia, tokens (usage de la API), guardas, veredicto del revisor y
// estabilidad entre repeticiones (mismo factor principal y mismos hechos citados). Escribe en --out
// (por defecto eval/lectura-dolar/) resultados.json y una comparación ciega (ciega.md + clave.json).
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { hechosDolar, explicacionDia, guardaExplicacion, promptExplicacion, sinFactorClaro, factoresActivos, relevancia, matizRegional, RELEVANTE } from "./dolar-lectura.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); const i = process.argv.indexOf(`--${k}`); return a ? a.split("=").slice(1).join("=") : i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const REAL = process.argv.includes("--real");
const REPS = Number(arg("reps", REAL ? 5 : 1));
const OUT = path.resolve(ROOT, arg("out", "eval/lectura-dolar"));
const MODELOS = String(arg("modelos", "nvidia/nemotron-3-ultra-550b-a55b,minimaxai/minimax-m3.1-flash")).split(",").filter(Boolean);
const REVISOR = arg("revisor", "mistralai/mistral-large-4-1t-a52b");
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, "data", f), "utf8"));

// Días con movimientos distintos del sol y de los factores (todos con real y peso disponibles).
export const DIAS = ["2026-10-20", "2026-10-23", "2026-10-28", "2026-11-03", "2026-11-06", "2026-11-09", "2026-11-17",
  "2026-11-20", "2026-11-24", "2026-11-27", "2026-12-01", "2026-12-04"];

const siguienteHabil = (iso) => { const d = new Date(`${iso}T12:00:00Z`); do d.setUTCDate(d.getUTCDate() + 1); while ([0, 6].includes(d.getUTCDay())); return d.toISOString().slice(0, 10); };

// Reconstruye `datos` tal como los vería el boletín la mañana siguiente a `dia` (sin titulares:
// el repo solo guarda los de los últimos días).
export function datosDelDia(dia) {
  const bcrp = read("official/bcrp-daily.json"), ctx = read("official/bcrp-contexto.json"), region = read("official/region-fx.json");
  const hasta = (s) => ({ serie: s.filter((p) => p[0] <= dia) });
  const series = {};
  for (const k of ["PEN", "COBRE", "ORO", "WTI"]) series[k] = hasta(bcrp.series[k].serie);
  for (const k of ["USDBRL", "USDCOP"]) series[k] = hasta(region.series[k].serie);
  series.DXY = hasta(read("official/fed-fx-rates.json").series.DXY_AMPLIO);
  const contexto = {};
  for (const k of ["INTERVENCION_BCRP", "TASA_REFERENCIA", "RIN"]) contexto[k] = hasta(ctx.series[k].serie);
  return { series, contexto, rangos: {}, noticias: [], hoy: siguienteHabil(dia) };
}

// Lo que el correo mostraba ANTES de este cambio: solo los factores (o «sin un factor claro hoy»).
const textoAntes = (hechos) => (factoresActivos(hechos).map((f) => f.texto).join(" ") || sinFactorClaro(hechos));
// DESPUÉS (determinista): explicación, factores no regionales, lo relevante sin dirección y el matiz.
const textoDespues = (hechos) => [
  explicacionDia(hechos).texto,
  factoresActivos(hechos).filter((f) => !["brl-5", "cop-5"].includes(f.id)).map((f) => f.texto).join(" ") || sinFactorClaro(hechos),
  relevancia(hechos).filter((r) => r.score >= RELEVANTE && !r.lado && r.id !== "calendario").slice(0, 3).map((r) => r.texto).join(" "),
  matizRegional(hechos),
].filter(Boolean).join(" ");
const topDeterminista = (hechos) => relevancia(hechos).find((r) => r.score >= RELEVANTE)?.id || "dolar-5";

// Salidas simuladas: una fiel y cuatro con defectos típicos, para medir que las guardas los atajan.
function simuladas(hechos) {
  const h = hechos.find((x) => x.id === topDeterminista(hechos));
  const fiel = { puntos: [{ texto: h.texto, hechos: [h.id] }], incertidumbre: "Hoy la evidencia medida no alcanza para explicar todo el movimiento." };
  return {
    fiel,
    cifra_inventada: { ...fiel, puntos: [{ texto: `${h.texto.replace(/(\d+)\.(\d+) %/, (m, a, b) => `${a}.${(Number(b) + 7) % 100} %`)}`, hechos: [h.id] }] },
    fecha_inventada: { ...fiel, puntos: [{ texto: "El movimiento empezó el 2 de enero de 2026, según los datos.", hechos: [h.id] }] },
    causa: { ...fiel, puntos: [{ texto: "La caída del cobre provocó un dólar más alto en Lima.", hechos: [h.id] }] },
    direccion_sin_respaldo: { ...fiel, puntos: [{ texto: "Las reservas del BCRP suelen acompañar un dólar más bajo en estas semanas.", hechos: ["rin"] }] },
  };
}

async function nim(model, prompt, timeoutMs = 25000) {
  const t0 = Date.now();
  try {
    const r = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.NVIDIA_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, temperature: 0.2, max_tokens: 900, response_format: { type: "json_object" }, chat_template_kwargs: { thinking: false, enable_thinking: false },
        messages: [{ role: "system", content: "Respondes solo con el JSON pedido, sin análisis previo ni texto adicional." }, { role: "user", content: prompt }] }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const ms = Date.now() - t0;
    if (!r.ok) return { ms, error: `HTTP ${r.status}` };
    const j = await r.json();
    const c = String(j.choices?.[0]?.message?.content || "").replace(/<think>[\s\S]*?<\/think>/g, "");
    return { ms, usage: j.usage || null, out: JSON.parse(c.slice(c.indexOf("{"), c.lastIndexOf("}") + 1)) };
  } catch (e) {
    return { ms: Date.now() - t0, error: e.message };
  }
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const resultados = { modo: REAL ? "real" : "simulado", fecha: new Date().toISOString(), dias: [] };
  const ciega = [];
  const clave = {};
  for (const dia of DIAS) {
    const hechos = hechosDolar(datosDelDia(dia));
    const base = explicacionDia(hechos);
    const fila = { dia, estado: base.estado, jerarquia: base.jerarquia, top: topDeterminista(hechos), relevantes: relevancia(hechos).filter((r) => r.score >= RELEVANTE).map((r) => `${r.id}:${r.score}`), dolar5: hechos.find((x) => x.id === "dolar-5")?.variacion, antes: textoAntes(hechos), despues: textoDespues(hechos), modelos: {} };
    if (!REAL) {
      fila.guardas = Object.fromEntries(Object.entries(simuladas(hechos)).map(([k, out]) => {
        const g = guardaExplicacion(out, hechos, base);
        return [k, g.ok ? (g.puntos.some((p) => p.movido) ? "a contexto" : "pasa") : `rechaza (${g.motivo.split(":")[0]})`];
      }));
    } else {
      for (const model of MODELOS) {
        const runs = [];
        for (let i = 0; i < REPS; i++) {
          const r = await nim(model, promptExplicacion(hechos, base));
          const g = r.out ? guardaExplicacion(r.out, hechos, base) : { ok: false, motivo: r.error || "sin JSON" };
          let rev = null;
          if (g.ok && i === 0) {
            const texto = [...g.puntos.map((p) => p.texto), g.incertidumbre].join(" ");
            const rr = await nim(REVISOR, `Eres el revisor de PerData. Hechos:\n${hechos.map((h) => `${h.id}|${h.texto}`).join("\n")}\nEstado medido: ${base.estado}. Texto:\n${texto}\nRechaza si añade cifras, fechas o causas, si da dirección a algo que no es un factor activo o si contradice el estado. Devuelve SOLO {"ok":true|false,"motivo":""}`, 15000);
            rev = rr.out ? { ok: rr.out.ok, motivo: rr.out.motivo, ms: rr.ms } : { error: rr.error };
          }
          runs.push({ ms: r.ms, tokens: r.usage, error: r.error || null, guarda: g.ok ? "pasa" : g.motivo, principal: g.ok ? g.puntos[0]?.hechos.join("+") : null, ids: g.ok ? [...new Set(g.puntos.flatMap((p) => p.hechos))].sort().join(",") : null, texto: g.ok ? [...g.puntos.map((p) => p.texto), g.incertidumbre].filter(Boolean).join(" ") : null, revisor: rev });
        }
        const ok = runs.filter((x) => x.guarda === "pasa");
        const moda = (xs) => { const c = {}; for (const x of xs) c[x] = (c[x] || 0) + 1; return Math.max(0, ...Object.values(c)); };
        const ms = runs.map((x) => x.ms).sort((a, b) => a - b);
        fila.modelos[model] = {
          pasa_guardas: `${ok.length}/${runs.length}`,
          estable_principal: ok.length ? `${moda(ok.map((x) => x.principal))}/${ok.length}` : "0/0",
          coincide_top: `${ok.filter((x) => String(x.principal || "").split("+").includes(fila.top)).length}/${ok.length}`,
          estable_ids: ok.length ? `${moda(ok.map((x) => x.ids))}/${ok.length}` : "0/0",
          ms_mediana: ms[Math.floor(ms.length / 2)], ms_max: ms.at(-1),
          tokens_medios: Math.round(runs.reduce((a, x) => a + (x.tokens?.total_tokens || 0), 0) / runs.length),
          revisor: runs[0]?.revisor, ejemplo: ok[0]?.texto || null, runs,
        };
        if (ok[0]?.texto) {
          const ab = Math.random() < 0.5;
          ciega.push(`## ${dia} · ${model.split("/")[0]}-${ciega.length + 1}\n\nA: ${ab ? fila.despues : ok[0].texto}\n\nB: ${ab ? ok[0].texto : fila.despues}\n\n¿Cuál explica mejor, sin inventar? A / B / igual:\n`);
          clave[`${dia} #${ciega.length}`] = { A: ab ? "determinista" : model, B: ab ? model : "determinista" };
        }
      }
    }
    resultados.dias.push(fila);
    console.log(`${dia} ${String(fila.dolar5).padStart(6)} % ${base.estado.padEnd(9)} top=${fila.top.padEnd(14)} ${fila.guardas ? JSON.stringify(fila.guardas) : Object.entries(fila.modelos).map(([m, x]) => `${m.split("/")[1]}: guardas ${x.pasa_guardas}, ${x.ms_mediana} ms, ${x.tokens_medios} tok, estable ${x.estable_principal}`).join(" | ")}`);
  }
  fs.writeFileSync(path.join(OUT, `resultados-${resultados.modo}.json`), JSON.stringify(resultados, null, 1) + "\n");
  if (ciega.length) {
    fs.writeFileSync(path.join(OUT, "ciega.md"), `# Comparación ciega: explicación del dólar\n\n${ciega.join("\n")}`);
    fs.writeFileSync(path.join(OUT, "clave.json"), JSON.stringify(clave, null, 1) + "\n");
  }
  console.log(`Resultados en ${OUT}`);
}

const esPrincipal = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (esPrincipal) await main();
