// Out-of-sample scoring of the rolling-origin backtest, the honest check that
// scripts/backtest-evaluate.js cannot give (there K and the weights are fitted on the same period
// they are scored on). For every model file in the directory it applies the Engine v6 rule with:
//   prod   today's w and K (api/_lib/engine-params.json, fitted on the whole period: in-sample),
//   oosK   today's w, K refitted at each origin on closes known then (expanding window),
//   oosKW  w and K both refitted that way (lima / resto),
//   oosKWc w and K refitted per asset class (lima, commodities, divisas),
//   raw    the model alone (w = 1, K = 1),
// against "no change" (naive), by horizon and by group (Lima, resto, commodities, divisas), with
// 95 % intervals from a bootstrap by asset. Each model is then compared with TimesFM under the same
// out-of-sample rule (the honest Engine v6) with the adoption rule of backtest-evaluate.js.
// Usage: node scripts/backtest-oos.js [dir] [--history file] [--models a,b] [--B 1000]
// Writes <dir>/oos.json and <dir>/OOS.md.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { w as prodW, K as prodK } from "../api/_lib/engine.js";
import { HS, SHORT, buildRows, predict, temporalFits, assetBlockFits, score, bootstrapByAsset, adoptionRule, assetClass, engineGroup, round } from "./lib/backtest-oos.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const DIR = path.resolve(args[0] && !args[0].startsWith("--") ? args[0] : path.join(ROOT, "data", "backtest"));
const historyFile = opt("history", fs.existsSync(path.join(DIR, "history-120.json")) ? path.join(DIR, "history-120.json") : path.join(ROOT, "data", "history-120.json"));
const B = Number(opt("B", 1000));
const REF = "timesfm";
const history = JSON.parse(fs.readFileSync(historyFile, "utf8"));

const names = opt("models", "") ? opt("models").split(",") : fs.readdirSync(DIR)
  .filter((f) => f.endsWith(".json") && !["results.json", "oos.json", "history-120.json"].includes(f)).map((f) => f.slice(0, -5)).sort();
const models = {};
for (const n of names) {
  const data = JSON.parse(fs.readFileSync(path.join(DIR, `${n}.json`), "utf8"));
  if (data.forecasts) models[n] = data.forecasts;
}
if (!models[REF]) console.log(`Sin ${REF}.json: no hay referencia del Engine v6`);

const SEGMENTS = { todos: () => true, lima: (s) => engineGroup(s) === "lima", resto: (s) => engineGroup(s) === "resto",
  commodities: (s) => assetClass(s) === "commodities", divisas: (s) => assetClass(s) === "divisas" };

function variants(rows, h) {
  rows.forEach((r) => { r.h = h; });
  const wOf = (r) => prodW(h, r.sym);
  const fitsK = temporalFits(rows, { wOf });
  const fitsKW = new Map(temporalFits(rows, { fitWeight: true }).map((f) => [f.row.key, f]));
  // one fit per asset class (commodities, divisas, lima); a class too small to fit falls back to lima/resto
  const fitsKWc = new Map(temporalFits(rows, { fitWeight: true, groupOf: assetClass }).map((f) => [f.row.key, f]));
  const keep = fitsK.filter((f) => fitsKW.has(f.row.key));
  const out = { naive: [], prod: [], raw: [], oosK: [], oosKW: [], oosKWc: [] };
  for (const f of keep) {
    const r = f.row, g = fitsKW.get(r.key), c = fitsKWc.get(r.key) || g;
    out.naive.push({ row: r, p50: r.last });
    out.prod.push({ row: r, ...predict(r, prodW(h, r.sym), prodK(h, r.sym)) });
    out.raw.push({ row: r, ...predict(r, 1, 1) });
    out.oosK.push({ row: r, ...predict(r, f.w, f.k), w: f.w, k: f.k });
    out.oosKW.push({ row: r, ...predict(r, g.w, g.k), w: g.w, k: g.k });
    out.oosKWc.push({ row: r, ...predict(r, c.w, c.k), w: c.w, k: c.k });
  }
  out.blocks = assetBlockFits(rows, { wOf }).map((f) => ({ row: f.row, ...predict(f.row, f.w, f.k) }));
  // every row, needing no calibration: today's rule and the model alone
  out.allProd = rows.map((r) => ({ row: r, ...predict(r, prodW(h, r.sym), prodK(h, r.sym)) }));
  out.allRaw = rows.map((r) => ({ row: r, ...predict(r, 1, 1) }));
  return out;
}
const sumApe = (preds) => preds.reduce((a, p) => a + Math.abs(p.p50 / p.row.actual - 1), 0);
// paired items: {row, a, b} -> relative MAPE change of a against b, in %
const relStat = (items) => (sumApe(items.map((x) => ({ row: x.row, p50: x.a.p50 }))) / sumApe(items.map((x) => ({ row: x.row, p50: x.b.p50 }))) - 1) * 100;
const covStat = (preds) => preds.filter((p) => p.row.actual >= p.p10 && p.row.actual <= p.p90).length / preds.length * 100;
const pair = (A, Bs) => { const m = new Map(Bs.map((p) => [p.row.key, p])); return A.filter((p) => m.has(p.row.key)).map((p) => ({ row: p.row, a: p, b: m.get(p.row.key) })); };

const result = { generated: new Date().toISOString(), history: path.basename(historyFile), assets: Object.keys(history).length, models: {}, compare: {} };
const cache = {};
for (const [name, fc] of Object.entries(models)) {
  result.models[name] = {};
  cache[name] = {};
  for (const h of HS) {
    const v = variants(buildRows(history, fc, h), h);
    cache[name][h] = v;
    const seg = {};
    for (const [s, pred] of Object.entries(SEGMENTS)) {
      const pick = (arr) => arr.filter((p) => pred(p.row.sym));
      const sc = Object.fromEntries(["naive", "prod", "raw", "oosK", "oosKW", "oosKWc", "blocks"].map((k) => [k, score(pick(v[k]))]));
      if (!sc.naive.n) continue;
      const oosK = pick(v.oosK), naive = pick(v.naive), oosKW = pick(v.oosKW), oosKWc = pick(v.oosKWc);
      sc.ci = {
        oosKvsNaive: bootstrapByAsset(pair(oosK, naive), relStat, { B }),
        oosKWvsNaive: bootstrapByAsset(pair(oosKW, naive), relStat, { B }),
        oosKWcvsNaive: bootstrapByAsset(pair(oosKWc, naive), relStat, { B }),
        coverageOosK: bootstrapByAsset(oosK, covStat, { B }),
        coverageOosKWc: bootstrapByAsset(oosKWc, covStat, { B }),
      };
      sc.wOosKW = round(oosKW.reduce((a, p) => a + p.w, 0) / oosKW.length);
      sc.wOosKWc = round(oosKWc.reduce((a, p) => a + p.w, 0) / oosKWc.length);
      seg[s] = sc;
    }
    result.models[name][h] = seg;
  }
}

// Each model against TimesFM under the same out-of-sample rule, on the cuts both have. A fine-tuned
// model (<base>_ft_<mode>) only has the cuts after its first fold, too few to refit K on its own
// past; it is compared with its zero-shot base with today's w and K (prod) and alone (raw).
const comparisons = [];
if (models[REF]) for (const name of Object.keys(models).filter((n) => n !== REF && !n.includes("_ft_"))) comparisons.push([name, REF, "oosK"]);
for (const name of Object.keys(models).filter((n) => n.includes("_ft_"))) {
  const base = name.split("_ft_")[0];
  if (models[base]) for (const variant of ["allProd", "allRaw"]) comparisons.push([name, base, variant]);
}
for (const [name, ref, variant] of comparisons) {
  const cmp = {};
  for (const [s, pred] of Object.entries(SEGMENTS)) {
    const byH = {};
    for (const h of HS) {
      const p = pair(cache[name][h][variant], cache[ref][h][variant]).filter((x) => pred(x.row.sym));
      if (!p.length) continue;
      byH[h] = { cand: score(p.map((x) => x.a)), ref: score(p.map((x) => x.b)), relMapeCI: bootstrapByAsset(p, relStat, { B }) };
    }
    cmp[s] = { byH, rule: adoptionRule(byH, SHORT), ruleLong: adoptionRule(byH, [12, 24, 36, 48]) };
  }
  result.compare[`${name} vs ${ref} (${variant})`] = cmp;
}

fs.writeFileSync(path.join(DIR, "oos.json"), JSON.stringify(result, null, 1));

// Report
const f = (x, d = 1) => (x === null || x === undefined || Number.isNaN(x) ? "-" : Number(x).toFixed(d));
const ci = (c) => (c ? `[${f(c[0])}, ${f(c[1])}]` : "-");
let md = `# Backtest fuera de muestra (${result.generated.slice(0, 10)})\n\n` +
  `${result.assets} activos (${result.history}). Regla del Engine v6 aplicada a cada modelo; w y K se ajustan en cada corte solo con cierres ya conocidos (ventana creciente, mínimo 30 filas de calibración por grupo Lima/resto). ` +
  `MAPE en % (menor es mejor); Δ vs naive = cambio relativo del MAPE frente al último cierre, con IC 95 % por bootstrap de activos; cobertura = % de cierres reales dentro de P10-P90 (meta 78-81 %).\n`;
for (const [name, byH] of Object.entries(result.models)) {
  md += `\n## ${name}\n\n| Grupo | Meses | n | activos | MAPE naive | MAPE prod | Δ prod/oosK vs naive (IC) | Δ oosKW (w) vs naive (IC) | Δ oosKWc (w) vs naive (IC) | Cob. prod | Cob. oosK (IC) | Cob. oosKWc (IC) | Cob. bloques | Cob. raw |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n`;
  for (const s of Object.keys(SEGMENTS)) for (const h of HS) {
    const x = byH[h]?.[s];
    if (!x) continue;
    const rel = (a) => f((a / x.naive.mape - 1) * 100);
    md += `| ${s} | ${h} | ${x.naive.n} | ${x.naive.assets} | ${f(x.naive.mape)} | ${f(x.prod.mape)} | ${rel(x.oosK.mape)} ${ci(x.ci.oosKvsNaive)} | ${rel(x.oosKW.mape)} (${f(x.wOosKW, 2)}) ${ci(x.ci.oosKWvsNaive)} | ${rel(x.oosKWc.mape)} (${f(x.wOosKWc, 2)}) ${ci(x.ci.oosKWcvsNaive)} | ${f(x.prod.coverage)} | ${f(x.oosK.coverage)} ${ci(x.ci.coverageOosK)} | ${f(x.oosKWc.coverage)} ${ci(x.ci.coverageOosKWc)} | ${f(x.blocks.coverage)} | ${f(x.raw.coverage)} |\n`;
  }
}
if (Object.keys(result.compare).length) {
  md += `\n## Comparaciones por pares (mismos cortes)\n\nCada candidato frente a TimesFM con la regla del Engine v6 fuera de muestra (oosK); cada afinado frente a su modelo base con w y K de hoy (allProd) y solo (allRaw), en todos sus cortes. Celdas: Δ MAPE mediano relativo, cobertura candidato / referencia, IC 95 % del Δ MAPE medio. Regla: Δ MAPE mediano ≤ -1 % en 3 de 4 plazos cortos sin perder cobertura.\n\n| Comparación | Grupo | ${HS.join(" | ")} | Regla 1-12 | Regla 12-48 |\n|---|---|${HS.map(() => "---").join("|")}|---|---|\n`;
  for (const [name, cmp] of Object.entries(result.compare)) for (const [s, c] of Object.entries(cmp)) {
    md += `| ${name} | ${s} | ${HS.map((h) => { const x = c.byH[h]; return x ? `${f((x.cand.medianApe / x.ref.medianApe - 1) * 100)} % · ${f(x.cand.coverage)}/${f(x.ref.coverage)} · ${ci(x.relMapeCI)}` : "-"; }).join(" | ")} | ${c.rule.passed ? "sí" : "no"} | ${c.ruleLong.passed ? "sí" : "no"} |\n`;
  }
}
fs.writeFileSync(path.join(DIR, "OOS.md"), md);
console.log(md);
