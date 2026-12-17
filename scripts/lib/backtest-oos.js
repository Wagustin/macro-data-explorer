// Out-of-sample scoring of the rolling-origin backtest (data/backtest/<model>.json).
// The Engine v6 rule (P50 = last^(1-w) * model50^w, band = P50 * exp(K * ln(model_q / model50)))
// is applied to any model's quantile paths, with w and K fitted only on what was known at each
// origin: a calibration row counts for an origin only if its target month is not after that
// origin (expanding window). Pure functions; scripts/backtest-oos.js does the IO.

export const HS = [1, 3, 6, 12, 24, 36, 48];
export const SHORT = [1, 3, 6, 12];
const COMMODITIES = new Set(["HG=F", "GC=F", "SI=F", "CL=F", "BZ=F", "PL=F", "NG=F", "ZW=F", "ZC=F", "ZS=F", "SB=F", "CC=F", "KC=F",
  "ALUMINIO", "ESTANO", "NIQUEL", "PLOMO", "ZINC", "MINERAL_HIERRO"]);

export const engineGroup = (sym) => (sym.endsWith(".LM") ? "lima" : "resto");
export function assetClass(sym) {
  if (sym.endsWith(".LM")) return "lima";
  if (COMMODITIES.has(sym)) return "commodities";
  if (sym.endsWith("=X") || sym === "DX-Y.NYB") return "divisas";
  return "otros";
}

// One row per cut with a real close h months later. Same series as backtest_models.py:
// the last (still open) month is dropped, and the model saw closes[0 .. t-1].
export function buildRows(history, forecasts, h) {
  const rows = [];
  for (const [key, path] of Object.entries(forecasts)) {
    const [sym, cut] = key.split("|");
    const t = Number(cut);
    const series = history[sym]?.slice(0, -1);
    const q = path?.[h - 1];
    if (!series || t + h - 1 >= series.length || !q || !(q[0] > 0 && q[2] > 0 && q[4] > 0)) continue;
    rows.push({ key, sym, t, origin: series[t - 1].date.slice(0, 7), target: series[t + h - 1].date.slice(0, 7),
      last: series[t - 1].close, actual: series[t + h - 1].close, q: [q[0], q[2], q[4]] });
  }
  return rows.filter((r) => r.last > 0 && r.actual > 0);
}

export const center = (r, w) => Math.pow(r.last, 1 - w) * Math.pow(r.q[1], w);
// How much the model's half-band has to be stretched (around the blended center) to reach the real close
export function need(r, w) {
  const c = center(r, w);
  const d = Math.log(r.actual / c);
  const side = d >= 0 ? Math.log(r.q[2] / r.q[1]) : Math.log(r.q[0] / r.q[1]);
  if (!side) return d === 0 ? 0 : Infinity;
  return d / side;
}
export function predict(r, w, k) {
  const c = center(r, w);
  return { p10: c * Math.exp(k * Math.log(r.q[0] / r.q[1])), p50: c, p90: c * Math.exp(k * Math.log(r.q[2] / r.q[1])) };
}
// Same quantile as scripts/calibrate-engine.js (lower order statistic)
export function quantile(xs, q) {
  const s = xs.filter((x) => !Number.isNaN(x)).sort((a, b) => a - b);
  return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : NaN;
}
export const fitK = (rows, w) => quantile(rows.map((r) => need(r, w)), 0.8);
const ape = (p50, actual) => Math.abs(p50 / actual - 1);
export const W_GRID = Array.from({ length: 11 }, (_, i) => i / 10);
export function fitW(rows) {
  let best = { w: 0, m: Infinity };
  for (const w of W_GRID) {
    const m = rows.reduce((a, r) => a + ape(center(r, w), r.actual), 0) / rows.length;
    if (m < best.m - 1e-12) best = { w, m };
  }
  return best.w;
}

// For every row, the parameters fitted on the calibration rows known at its origin (same engine
// group, target <= origin, optionally other assets only). Rows with fewer than minCal calibration
// rows are dropped, so every variant is scored on the same rows.
export const monthIndex = (ym) => Number(ym.slice(0, 4)) * 12 + Number(ym.slice(5, 7)) - 1;
// windowMonths: keep only calibration rows whose target is within that many months before the origin
// groupOf: how rows are pooled for the fit (default the engine's lima/resto; assetClass for one fit per class)
export function temporalFits(rows, { minCal = 30, otherAssets = false, fitWeight = false, wOf, windowMonths = Infinity, groupOf = engineGroup } = {}) {
  const cache = new Map();
  const out = [];
  for (const r of rows) {
    const g = groupOf(r.sym);
    const ck = `${g}|${r.origin}|${otherAssets ? r.sym : ""}`;
    if (!cache.has(ck)) {
      const cal = rows.filter((c) => groupOf(c.sym) === g && c.target <= r.origin
        && monthIndex(r.origin) - monthIndex(c.target) < windowMonths && (!otherAssets || c.sym !== r.sym));
      if (cal.length < minCal) cache.set(ck, null);
      else {
        const w = fitWeight ? fitW(cal) : wOf(cal[0]);
        cache.set(ck, { w, k: fitK(cal, w), nCal: cal.length });
      }
    }
    const p = cache.get(ck);
    if (p) out.push({ row: r, ...p });
  }
  return out;
}

// Asset blocks (not temporal): K fitted on the other folds of assets over the whole period.
export function assetBlockFits(rows, { folds = 5, wOf } = {}) {
  const syms = [...new Set(rows.map((r) => r.sym))].sort();
  const fold = new Map(syms.map((s, i) => [s, i % folds]));
  const ks = new Map();
  for (let f = 0; f < folds; f++) for (const g of ["lima", "resto"]) {
    const cal = rows.filter((r) => fold.get(r.sym) !== f && engineGroup(r.sym) === g);
    if (cal.length) ks.set(`${f}|${g}`, fitK(cal, wOf(cal[0])));
  }
  return rows.map((r) => ({ row: r, w: wOf(r), k: ks.get(`${fold.get(r.sym)}|${engineGroup(r.sym)}`) }))
    .filter((x) => Number.isFinite(x.k));
}

// Scores of a list of {row, p10, p50, p90}
export function score(preds) {
  const n = preds.length;
  if (!n) return { n: 0 };
  const errs = preds.map((p) => ape(p.p50, p.row.actual)).sort((a, b) => a - b);
  const inside = preds.filter((p) => p.p10 !== undefined && p.row.actual >= p.p10 && p.row.actual <= p.p90).length;
  const banded = preds.filter((p) => p.p10 !== undefined).length;
  return {
    n, assets: new Set(preds.map((p) => p.row.sym)).size,
    mape: round(errs.reduce((a, e) => a + e, 0) / n * 100),
    medianApe: round(errs[Math.floor(n / 2)] * 100),
    coverage: banded ? round(inside / banded * 100, 1) : null,
    medianWidth: banded ? round(quantile(preds.filter((p) => p.p10 !== undefined).map((p) => (p.p90 - p.p10) / p.p50), 0.5) * 100, 1) : null,
  };
}
export const round = (x, d = 2) => Number(x.toFixed(d));

// Deterministic PRNG so the bootstrap is reproducible
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Cluster bootstrap by asset: resample symbols with replacement, recompute stat(items) on the
// items of the drawn symbols. Returns the 2.5 % and 97.5 % percentiles.
export function bootstrapByAsset(items, stat, { B = 1000, seed = 1, symOf = (x) => x.row.sym } = {}) {
  const bySym = new Map();
  for (const it of items) {
    const s = symOf(it);
    if (!bySym.has(s)) bySym.set(s, []);
    bySym.get(s).push(it);
  }
  const groups = [...bySym.keys()].sort().map((s) => bySym.get(s));
  if (!groups.length) return null;
  const rand = mulberry32(seed);
  const vals = [];
  for (let b = 0; b < B; b++) {
    const sample = [];
    for (let i = 0; i < groups.length; i++) sample.push(...groups[Math.floor(rand() * groups.length)]);
    const v = stat(sample);
    if (Number.isFinite(v)) vals.push(v);
  }
  vals.sort((a, b) => a - b);
  return [round(vals[Math.floor(0.025 * vals.length)]), round(vals[Math.min(vals.length - 1, Math.floor(0.975 * vals.length))])];
}

// Adoption rule of scripts/backtest-evaluate.js: median APE at least 1 % lower (relative) in at
// least 3 of the 4 short horizons, without losing coverage (coverage not lower, or already inside
// the 78-81 % target). byH: {h: {cand:{n,medianApe,coverage}, ref:{...}}}
export function adoptionRule(byH, horizons = SHORT) {
  let ok = 0, seen = 0;
  const detail = {};
  for (const h of horizons) {
    const x = byH[h];
    if (!x?.cand?.n || !x?.ref?.n) continue;
    seen++;
    const rel = round((x.cand.medianApe / x.ref.medianApe - 1) * 100);
    const dCov = round((x.cand.coverage ?? 0) - (x.ref.coverage ?? 0), 1);
    const pass = rel <= -1 && (dCov >= 0 || (x.cand.coverage >= 78 && x.cand.coverage <= 81));
    if (pass) ok++;
    detail[h] = { relMedianApePct: rel, coverageDeltaPp: dCov, pass };
  }
  return { detail, passed: seen === horizons.length && ok >= 3 };
}
