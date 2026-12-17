// Contract of data/backtest/<model>.json (scripts/backtest_models.py): {model, quantiles, forecasts}
// where forecasts["SYM|t"] is 48 rows of 5 finite, non-decreasing quantiles (they can be negative: the scorers skip such rows) (P10 P25 P50 P75 P90),
// t is a cut of that symbol (36, 42, ... months of context over the series without its open month).
// A fine-tuned model may cover only the cuts after its first training fold.
export const MAX_H = 48, MIN_CONTEXT = 36, STEP = 6;

export function cortesEsperados(history) {
  const out = new Set();
  for (const [sym, series] of Object.entries(history)) {
    for (let t = MIN_CONTEXT; t < series.length - 1; t += STEP) out.add(`${sym}|${t}`);
  }
  return out;
}

export function validarSalida(data, history, { parcial = false } = {}) {
  const errores = [];
  if (!data || typeof data !== "object" || !data.forecasts || typeof data.forecasts !== "object") return ["falta forecasts"];
  if (JSON.stringify(data.quantiles) !== JSON.stringify([0.1, 0.25, 0.5, 0.75, 0.9])) errores.push("quantiles distintos de P10-P90");
  const esperados = cortesEsperados(history);
  const claves = Object.keys(data.forecasts);
  if (!claves.length) errores.push("sin cortes");
  for (const k of claves) {
    if (!esperados.has(k)) { errores.push(`corte desconocido ${k}`); continue; }
    const rows = data.forecasts[k];
    if (!Array.isArray(rows) || rows.length !== MAX_H) { errores.push(`${k}: ${rows?.length} filas`); continue; }
    for (const row of rows) {
      if (!Array.isArray(row) || row.length !== 5 || !row.every(Number.isFinite)) { errores.push(`${k}: fila no válida`); break; }
      if (row.some((v, i) => i && v < row[i - 1])) { errores.push(`${k}: cuantiles cruzados`); break; }
    }
  }
  const faltan = [...esperados].filter((k) => !(k in data.forecasts)).length;
  if (faltan && !parcial && !data.parcial) errores.push(`faltan ${faltan} cortes`);
  return errores;
}
