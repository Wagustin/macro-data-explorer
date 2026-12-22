// Validates candidate PerData Engine forecast rows before publication.
// Ensures numbers are positive and finite, quantiles are monotonic, widths are bounded,
// log changes are reasonable, coverage meets targets, and series are fresh.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { ENGINE } from "../api/_lib/engine.js";
import { SOURCES } from "../api/_lib/sources.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function isPositiveFinite(n) {
  return typeof n === "number" && Number.isFinite(n) && n > 0;
}

export function maxLogReturnThreshold(horizon) {
  const h = Math.max(1, Math.min(48, Number(horizon) || 1));
  return 0.35 + (1.8 - 0.35) * ((h - 1) / 47);
}

// Estados de data/empresas-estado.json en los que una acción sí tiene precio de referencia.
const ESTADOS_CON_PRECIO = new Set(["con_proyeccion", "poca_liquidez"]);

// Fecha de la última operación real (SMV) de un símbolo .LM, o null si no hay dato.
// La serie mensual repite el último cierre cuando no hay operaciones, así que esta fecha manda.
export function ultimaFechaEmisor(symbol, estados = {}) {
  if (typeof symbol !== "string" || !symbol.endsWith(".LM")) return null;
  const nemo = symbol.slice(0, -3);
  let mejor = null;
  for (const e of Object.values(estados || {})) {
    if (e?.nemonico !== nemo || !e.ultima_fecha) continue;
    if (!Number.isFinite(Date.parse(e.ultima_fecha))) continue;
    if (mejor === null || e.ultima_fecha > mejor) mejor = e.ultima_fecha;
  }
  return mejor;
}

// Acciones de Lima sin negociación suficiente: no se publican proyección.
// (i) el emisor de la SMV no está con proyección ni con poca liquidez, o
// (ii) los últimos 4 cierres mensuales son idénticos (la serie no se movió).
export function simbolosSinNegociacion({ symbols = [], history = {}, estados = {} } = {}) {
  const excluidos = new Set();
  for (const symbol of symbols) {
    if (typeof symbol !== "string" || !symbol.endsWith(".LM")) continue;
    const nemo = symbol.slice(0, -3);
    const sinPrecio = Object.values(estados || {}).some(
      (e) => e?.nemonico === nemo && !ESTADOS_CON_PRECIO.has(e.estado)
    );
    if (sinPrecio) { excluidos.add(symbol); continue; }
    const serie = history[symbol];
    if (Array.isArray(serie) && serie.length >= 4) {
      const ult = serie.slice(-4).map((p) => p?.close);
      if (ult.every((v) => Number.isFinite(v)) && ult.every((v) => v === ult[0])) excluidos.add(symbol);
    }
  }
  return excluidos;
}

// Saltos mensuales sospechosos: close[i] / close[i-1] fuera de [1/umbral, umbral].
// Suelen ser splits, agrupaciones o errores de la SMV sin ajustar; aquí solo se detectan.
function detectarSaltos(history, { umbral, soloLima }) {
  const out = [];
  for (const [symbol, serie] of Object.entries(history || {})) {
    if (soloLima && !symbol.endsWith(".LM")) continue;
    if (!Array.isArray(serie)) continue;
    for (let i = 1; i < serie.length; i++) {
      const anterior = serie[i - 1]?.close;
      const actual = serie[i]?.close;
      if (!isPositiveFinite(anterior) || !isPositiveFinite(actual)) continue;
      const ratio = actual / anterior;
      if (ratio > umbral || ratio < 1 / umbral) {
        out.push({ symbol, indice: i, serieLen: serie.length, fecha: serie[i].date, anterior, actual, ratio: Number(ratio.toFixed(4)) });
      }
    }
  }
  return out;
}

export function saltosSospechosos(history, { umbral = 2.5, soloLima = true } = {}) {
  return detectarSaltos(history, { umbral, soloLima }).map(({ symbol, fecha, anterior, actual, ratio }) => ({ symbol, fecha, anterior, actual, ratio }));
}

export function validateRow(row) {
  // (a) All numbers finite and positive
  const quantiles = [row.last_close, row.p10, row.p25, row.p50, row.p75, row.p90];
  if (!quantiles.every(isPositiveFinite)) {
    return { valid: false, reason: "non_finite_or_non_positive_values" };
  }

  if (!Array.isArray(row.path) || row.path.length === 0) {
    return { valid: false, reason: "missing_or_empty_path" };
  }

  for (const pt of row.path) {
    if (!Number.isInteger(pt.step) || pt.step <= 0) {
      return { valid: false, reason: "invalid_path_step" };
    }
    const ptValues = [pt.p10, pt.p25, pt.p50, pt.p75, pt.p90];
    if (!ptValues.every(isPositiveFinite)) {
      return { valid: false, reason: "non_finite_or_non_positive_path_quantiles" };
    }
    // (b) Quantile monotonicity on each point of path
    if (!(pt.p10 <= pt.p25 && pt.p25 <= pt.p50 && pt.p50 <= pt.p75 && pt.p75 <= pt.p90)) {
      return { valid: false, reason: "crossed_path_quantiles" };
    }
  }

  // (b) Quantile monotonicity on row
  if (!(row.p10 <= row.p25 && row.p25 <= row.p50 && row.p50 <= row.p75 && row.p75 <= row.p90)) {
    return { valid: false, reason: "crossed_quantiles" };
  }

  // (c) Width (p90 / p10) between 1.0 and 40.0
  const width = row.p90 / row.p10;
  if (!Number.isFinite(width) || width <= 1.0001 || width > 40.0) {
    return { valid: false, reason: "absurd_width", width };
  }

  // (d) Suspicious check: |log(p50 / last_close)|
  const logRatio = Math.abs(Math.log(row.p50 / row.last_close));
  const threshold = maxLogReturnThreshold(row.horizon);
  const suspicious = logRatio > threshold;

  return { valid: true, suspicious, logRatio, threshold };
}

export function validateForecasts({ rows, history = {}, previousCount = null, previousModel = ENGINE.id, now = Date.now(), timesfm = undefined, estados = {}, porSimbolo = false, excluirSaltos = false }) {
  const t0 = Date.now();
  const totalRows = Array.isArray(rows) ? rows.length : 0;
  const validRows = [];
  const discarded = [];
  const suspicious = [];

  // Untraded Lima stocks are set aside BEFORE validating: their flat bands must not count as
  // discarded rows, missing symbols or stale series (they are simply not published).
  const allSymbols = new Set([...(Array.isArray(rows) ? rows : []).map((r) => r?.symbol), ...Object.keys(history)]);
  const sinNegociacion = simbolosSinNegociacion({ symbols: [...allSymbols], history, estados });
  const saltos = saltosSospechosos(history);
  // Exclusión por saltos (opcional): acciones de Lima con un salto en los últimos 24 cierres de su serie.
  // Se apartan igual que las sin negociación: no se publican y no cuentan como descartadas ni faltantes.
  const excluidosPorSalto = new Set(
    excluirSaltos
      ? detectarSaltos(history, { umbral: 2.5, soloLima: true }).filter((s) => s.indice >= s.serieLen - 24).map((s) => s.symbol)
      : []
  );
  const apartados = new Set([...sinNegociacion, ...excluidosPorSalto]);
  let filasSinNegociacion = 0;

  for (let i = 0; i < totalRows; i++) {
    const row = rows[i];
    if (apartados.has(row?.symbol)) { filasSinNegociacion++; continue; }
    const res = validateRow(row);
    if (!res.valid) {
      discarded.push({ index: i, symbol: row?.symbol, horizon: row?.horizon, reason: res.reason, width: res.width });
    } else {
      validRows.push(row);
      if (res.suspicious) {
        suspicious.push({ symbol: row.symbol, horizon: row.horizon, logRatio: Number(res.logRatio.toFixed(4)), threshold: Number(res.threshold.toFixed(4)) });
      }
    }
  }

  // Sufficient history assets (>= 24 monthly points)
  const sufficientSymbols = Object.entries(history)
    .filter(([_, s]) => Array.isArray(s) && s.length >= 24)
    .map(([sym]) => sym);

  const symbolsWithRows = new Set(validRows.map((r) => r.symbol));

  // Validación por símbolo (opcional): si una fila de un símbolo se descarta, se apartan todas sus filas.
  // Esas filas ya están contadas como cumplidas en la cobertura y el símbolo no pasa a faltante,
  // así que la decisión de publicar es la misma que sin la opción; solo cambia qué se publica.
  const simbolosIncompletos = new Set(porSimbolo ? discarded.map((d) => d.symbol) : []);
  const arrastradas = validRows
    .filter((r) => simbolosIncompletos.has(r.symbol))
    .map((r) => ({ symbol: r.symbol, horizon: r.horizon, reason: "simbolo_incompleto" }));
  const missingSymbols = sufficientSymbols.filter((sym) => !symbolsWithRows.has(sym) && !apartados.has(sym));
  const sinDatos = sufficientSymbols.filter((sym) => !rows.some((r) => r.symbol === sym));

  // (e) Cobertura check
  let cobertura_ok = true;
  if (missingSymbols.length > 0) {
    cobertura_ok = false;
  }
  const sameModelPreviousCount = previousModel === ENGINE.id && previousCount > 0 ? previousCount : null;
  const benchmarkCount = sameModelPreviousCount || (sufficientSymbols.length > 0 ? sufficientSymbols.length * 48 : totalRows);
  // Set-aside rows count as accounted for, so the first day of the exclusion does not fail coverage
  if (benchmarkCount > 0 && validRows.length + filasSinNegociacion + arrastradas.length < 0.9 * benchmarkCount) {
    cobertura_ok = false;
  }


  // (f) Frescura check
  const staleSymbols = [];
  const freshnessBySymbol = new Map();
  for (const sym of symbolsWithRows) {
    if (apartados.has(sym)) continue;
    const series = history[sym];
    const hasSeries = Array.isArray(series) && series.length > 0;
    const lastDate = ultimaFechaEmisor(sym, estados) || (hasSeries ? series[series.length - 1]?.date : null);
    if (!lastDate) continue;
    const ageDays = (now - Date.parse(lastDate)) / 864e5;
    const thresholdDays = SOURCES[sym] ? 100 : 45;
    const stale = ageDays > thresholdDays;
    freshnessBySymbol.set(sym, !stale);
    if (stale) staleSymbols.push({ symbol: sym, lastDate, ageDays: Number(ageDays.toFixed(1)), thresholdDays });
  }
  const frescura_ok = symbolsWithRows.size === 0 || staleSymbols.length <= symbolsWithRows.size * 0.2;
  const publishableRows = validRows.filter((row) => !apartados.has(row.symbol) && !simbolosIncompletos.has(row.symbol) && freshnessBySymbol.get(row.symbol) !== false);

  const filasEvaluadas = totalRows - filasSinNegociacion;
  const pctDescartadas = filasEvaluadas > 0 ? (discarded.length / filasEvaluadas) * 100 : 0;
  const discardedAcceptable = pctDescartadas <= 5.0;

  // TimesFM caído: no se publican filas nuevas (las de ayer siguen en la base)
  const timesfmOk = !(timesfm && timesfm.ok === false);

  const exito = totalRows > 0 && discardedAcceptable && cobertura_ok && frescura_ok && timesfmOk;

  const report = {
    actualizado: new Date(now).toISOString(),
    ...(timesfm ? { timesfm } : {}),
    timesfm_ok: timesfmOk,
    model: ENGINE.id,
    filas: totalRows,
    validas: publishableRows.length,
    descartadas: discarded.length,
    pct_descartadas: Number(pctDescartadas.toFixed(2)),
    sospechosas: suspicious.length,
    simbolos_sin_datos: sinDatos.length,
    simbolos_totales: sufficientSymbols.length,
    tiempo_ms: Date.now() - t0,
    cobertura_ok,
    frescura_ok,
    exito,
    detalles_descartadas: discarded.slice(0, 50),
    detalles_sospechosas: suspicious.slice(0, 50),
    simbolos_faltantes: missingSymbols,
    simbolos_viejos: staleSymbols,
    simbolos_sin_negociacion: [...sinNegociacion].sort(),
    sin_negociacion: sinNegociacion.size,
    simbolos_incompletos: [...simbolosIncompletos].sort(),
    excluidos_por_salto: [...excluidosPorSalto].sort(),
    filas_arrastradas: arrastradas.length,
    detalles_arrastradas: arrastradas.slice(0, 50),
    saltos_sospechosos: {
      total: saltos.length,
      simbolos: [...new Set(saltos.map((s) => s.symbol))].sort(),
      detalle: saltos.slice(0, 50),
    },
  };

  return { validRows: publishableRows, report, exito };
}

function writeSummaryTable(report) {
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryFile) return;

  const status = report.exito ? "Aprobado" : "Rechazado";
  const md = `### Validación de Proyecciones (PerData Engine)

| Métrica | Valor |
| --- | --- |
| Filas evaluadas | ${report.filas} |
| Filas válidas | ${report.validas} |
| Descartadas | ${report.descartadas} (${report.pct_descartadas}%) |
| Sospechosas (|log| elevado) | ${report.sospechosas} |
| Símbolos sin datos | ${report.simbolos_sin_datos} / ${report.simbolos_totales} |
| Cobertura (>= 90% y sin pérdidas totales) | ${report.cobertura_ok ? "OK" : "FALLÓ"} |
| Frescura (<= 45 / 100 días; máximo 20% de símbolos excluidos) | ${report.frescura_ok ? "OK" : "FALLÓ"} |
| TimesFM | ${report.timesfm_ok ? "OK" : "FALLÓ"} |
| Resultado | **${status}** |
| Tiempo de validación | ${report.tiempo_ms} ms |
`;

  try {
    fs.appendFileSync(summaryFile, md, "utf8");
  } catch (err) {
    console.warn("No se pudo escribir GITHUB_STEP_SUMMARY:", err.message);
  }
}

// CLI runner
if (import.meta.url === `file://${process.argv[1]}`) {
  const rowsPath = path.join(ROOT, "data", "engine-rows.json");
  const historyPath = path.join(ROOT, "data", "history-120.json");
  const reportPath = path.join(ROOT, "data", "engine-report.json");

  if (!fs.existsSync(rowsPath)) {
    console.error(`Error: archivo no encontrado: ${rowsPath}`);
    process.exit(1);
  }

  // engine-report.json también guarda el estado de TimesFM (lo escribe el motor); se lee antes de sobrescribirlo
  let previousCount = null;
  let timesfm;
  if (fs.existsSync(reportPath)) {
    try {
      const prevReport = JSON.parse(fs.readFileSync(reportPath, "utf8"));
      timesfm = prevReport.timesfm;
      if (prevReport.model === ENGINE.id) previousCount = prevReport.validas || null;
    } catch {
      // Ignorar error al leer reporte previo
    }
  }

  const rows = JSON.parse(fs.readFileSync(rowsPath, "utf8"));
  const history = fs.existsSync(historyPath) ? JSON.parse(fs.readFileSync(historyPath, "utf8")) : {};

  const estadosPath = path.join(ROOT, "data", "empresas-estado.json");
  let estados = {};
  if (fs.existsSync(estadosPath)) {
    estados = JSON.parse(fs.readFileSync(estadosPath, "utf8")).emisores || {};
  } else {
    console.warn(`Aviso: no existe ${estadosPath}; no se excluyen acciones sin negociación.`);
  }

  // Interruptores apagados por defecto; solo se leen aquí, en el punto de entrada CLI.
  const porSimbolo = process.env.PERDATA_VALIDAR_POR_SIMBOLO === "1";
  const excluirSaltos = process.env.PERDATA_EXCLUIR_SALTOS === "1";
  const { validRows, report, exito } = validateForecasts({ rows, history, previousCount, timesfm, estados, porSimbolo, excluirSaltos });

  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

  // If validation succeeded or partially discarded, write back only valid rows for publication
  if (exito) {
    fs.writeFileSync(rowsPath, JSON.stringify(validRows, null, 2));
  }

  writeSummaryTable(report);

  console.log(`Validación completada: ${report.validas}/${report.filas} válidas, ${report.descartadas} descartadas (${report.pct_descartadas}%), ${report.sospechosas} sospechosas.`);

  if (!exito) {
    console.error(`FALLO DE VALIDACIÓN: descartadas=${report.pct_descartadas}%, cobertura=${report.cobertura_ok}, frescura=${report.frescura_ok}`);
    process.exit(1);
  }

  process.exit(0);
}
