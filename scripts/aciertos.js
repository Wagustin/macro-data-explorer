// Evalúa pronósticos guardados en Supabase una vez que su mes objetivo ya cerró.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { fetchT } from "./http.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HISTORY_FILE = path.join(ROOT, "data", "history-120.json");
const OUTPUT_FILE = path.join(ROOT, "data", "aciertos.json");
const horizons = [1, 3, 6, 12];
const REGLA = "solo meses objetivo cerrados";

export function hoyLima(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function addMonths(date, months) {
  const [year, month, day] = date.split("-").map(Number);
  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target.toISOString().slice(0, 10);
}

// Un objetivo está maduro solo si su mes ya cerró: el mes objetivo es anterior al mes en curso de Lima.
export function objetivoMaduro(runDate, horizon, hoy) {
  return addMonths(runDate, Number(horizon)).slice(0, 7) < hoy.slice(0, 7);
}

export function filtrarMaduros(snapshots, hoy) {
  return snapshots.filter((row) => horizons.includes(Number(row.horizon)) && objetivoMaduro(row.run_date, row.horizon, hoy));
}

// Mapa símbolo -> Set de meses "AAAA-MM" cuyo cierre hace falta.
export function mesesNecesarios(maduros) {
  const needed = new Map();
  for (const row of maduros) {
    const month = addMonths(row.run_date, Number(row.horizon)).slice(0, 7);
    if (!needed.has(row.symbol)) needed.set(row.symbol, new Set());
    needed.get(row.symbol).add(month);
  }
  return needed;
}

// cierres: Map "SIMBOLO:AAAA-MM" -> cierre. Devuelve MAE de p50 y cobertura de p10-p90 por horizonte.
export function calcularAciertos(snapshots, cierres, hoy) {
  const maduros = filtrarMaduros(snapshots, hoy);
  const stats = Object.fromEntries(horizons.map((horizon) => [horizon, { n: 0, absolute_error_sum: 0, covered: 0 }]));
  for (const row of maduros) {
    const month = addMonths(row.run_date, Number(row.horizon)).slice(0, 7);
    const close = cierres.get(`${row.symbol}:${month}`);
    if (!Number.isFinite(close) || !Number.isFinite(Number(row.p50))) continue;
    const stat = stats[row.horizon];
    stat.n++;
    stat.absolute_error_sum += Math.abs(close - Number(row.p50));
    if (close >= Number(row.p10) && close <= Number(row.p90)) stat.covered++;
  }
  const horizontes = Object.fromEntries(horizons.map((horizon) => {
    const { n, absolute_error_sum, covered } = stats[horizon];
    return [horizon, { n, mae_p50: n ? absolute_error_sum / n : null, coverage_pct: n ? (covered / n) * 100 : null }];
  }));
  return { maduros: maduros.length, horizontes };
}

function cierresDesdeHistorial(history, needed) {
  const cierres = new Map();
  for (const [symbol, series] of Object.entries(history)) {
    if (!Array.isArray(series)) continue;
    for (const point of series) {
      const month = String(point.date || "").slice(0, 7);
      if (needed.get(symbol)?.has(month) && Number.isFinite(Number(point.close))) cierres.set(`${symbol}:${month}`, Number(point.close));
    }
  }
  return cierres;
}

async function leerSnapshots(base, key) {
  const snapshots = [];
  for (let offset = 0; ; offset += 1000) {
    const url = `${base}/rest/v1/forecast_history?select=symbol,horizon,run_date,last_close,p10,p50,p90&order=run_date.asc&limit=1000&offset=${offset}`;
    const response = await fetchT(url, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
    if (!response.ok) throw new Error(`Supabase forecast_history HTTP ${response.status}: ${(await response.text()).slice(0, 200)}`);
    const page = await response.json();
    snapshots.push(...page);
    if (page.length < 1000) break;
  }
  return snapshots;
}

async function leerCierresSmv(base, key, needed, cierres) {
  const smvSymbols = [...needed.keys()].filter((symbol) => symbol.endsWith(".LM"));
  const nemos = smvSymbols.map((symbol) => symbol.slice(0, -3));
  if (!nemos.length) return;
  const months = [...needed.values()].flatMap((set) => [...set]).sort();
  const inFilter = `(${nemos.map((nemo) => `"${nemo.replaceAll('"', '')}"`).join(",")})`;
  for (let offset = 0; ; offset += 1000) {
    const url = new URL(`${base}/rest/v1/cotizaciones_smv`);
    url.searchParams.set("select", "nemonico,fecha,cierre");
    url.searchParams.set("fin_de_mes", "eq.true");
    url.searchParams.set("nemonico", `in.${inFilter}`);
    url.searchParams.set("fecha", `gte.${months[0]}-01`);
    const [lastYear, lastMonth] = months.at(-1).split("-").map(Number);
    const lastDay = new Date(Date.UTC(lastYear, lastMonth, 0)).getUTCDate();
    url.searchParams.append("fecha", `lte.${months.at(-1)}-${String(lastDay).padStart(2, "0")}`);
    url.searchParams.set("order", "fecha.asc");
    url.searchParams.set("limit", "1000");
    url.searchParams.set("offset", String(offset));
    const response = await fetchT(url, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
    if (!response.ok) throw new Error(`Supabase cotizaciones_smv HTTP ${response.status}: ${(await response.text()).slice(0, 200)}`);
    const page = await response.json();
    for (const quote of page) {
      const symbol = `${quote.nemonico}.LM`;
      const month = String(quote.fecha).slice(0, 7);
      if (needed.get(symbol)?.has(month) && Number.isFinite(Number(quote.cierre))) cierres.set(`${symbol}:${month}`, Number(quote.cierre));
    }
    if (page.length < 1000) break;
  }
}

async function main() {
  const hoy = process.env.ACIERTOS_HOY || hoyLima();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(hoy)) throw new Error(`ACIERTOS_HOY debe ser AAAA-MM-DD, recibido: ${hoy}`);
  const base = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_KEY || "";
  const snapshots = base && key ? await leerSnapshots(base, key) : [];
  const needed = mesesNecesarios(filtrarMaduros(snapshots, hoy));
  let history = {};
  if (fs.existsSync(HISTORY_FILE)) history = JSON.parse(fs.readFileSync(HISTORY_FILE, "utf8"));
  else console.warn("Falta data/history-120.json: solo se usan los cierres de Supabase.");
  const cierres = cierresDesdeHistorial(history, needed);
  if (base && key && needed.size) await leerCierresSmv(base, key, needed, cierres);
  const { maduros, horizontes } = calcularAciertos(snapshots, cierres, hoy);
  fs.writeFileSync(OUTPUT_FILE, `${JSON.stringify({ updated_at: hoy, regla: REGLA, horizons: horizontes }, null, 2)}\n`);
  console.log(`Aciertos guardados en data/aciertos.json (${maduros} proyecciones maduras, ${Object.values(horizontes).reduce((sum, row) => sum + row.n, 0)} evaluadas)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
