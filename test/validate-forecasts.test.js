import test from "node:test";
import assert from "node:assert/strict";
import {
  isPositiveFinite,
  maxLogReturnThreshold,
  validateRow,
  validateForecasts,
  simbolosSinNegociacion,
  saltosSospechosos,
} from "../scripts/validate-forecasts.js";

function makePath(price = 100, length = 48) {
  return Array.from({ length }, (_, i) => ({
    step: i + 1,
    date: `2026-${String(((i % 12) + 1)).padStart(2, "0")}-01`,
    p10: price * 0.85,
    p25: price * 0.92,
    p50: price,
    p75: price * 1.08,
    p90: price * 1.25,
  }));
}

function makeRow(symbol = "PEN=X", horizon = 12, price = 100, overrides = {}) {
  const p10 = overrides.p10 ?? price * 0.85;
  const p25 = overrides.p25 ?? price * 0.92;
  const p50 = overrides.p50 ?? price;
  const p75 = overrides.p75 ?? price * 1.08;
  const p90 = overrides.p90 ?? price * 1.25;
  const path = overrides.path ?? makePath(price, horizon);

  return {
    symbol,
    horizon,
    model: "perdata-engine-v6",
    run_at: "2026-10-28T10:00:00.000Z",
    last_close: overrides.last_close ?? price,
    p10,
    p25,
    p50,
    p75,
    p90,
    path,
    ...overrides,
  };
}

test("isPositiveFinite valida estrictamente números positivos finitos", () => {
  assert.equal(isPositiveFinite(10), true);
  assert.equal(isPositiveFinite(0.0001), true);
  assert.equal(isPositiveFinite(0), false);
  assert.equal(isPositiveFinite(-1), false);
  assert.equal(isPositiveFinite(NaN), false);
  assert.equal(isPositiveFinite(Infinity), false);
  assert.equal(isPositiveFinite(-Infinity), false);
  assert.equal(isPositiveFinite("10"), false);
  assert.equal(isPositiveFinite(null), false);
});

test("maxLogReturnThreshold interpola monótonamente entre 0.35 y 1.8", () => {
  assert.equal(Number(maxLogReturnThreshold(1).toFixed(4)), 0.35);
  assert.equal(Number(maxLogReturnThreshold(48).toFixed(4)), 1.8);
  assert.ok(maxLogReturnThreshold(12) > maxLogReturnThreshold(1));
  assert.ok(maxLogReturnThreshold(24) > maxLogReturnThreshold(12));
});

test("validateRow aprueba una fila normal válida", () => {
  const row = makeRow("PEN=X", 6, 3.75);
  const res = validateRow(row);
  assert.equal(res.valid, true);
  assert.equal(res.suspicious, false);
});

test("validateRow rechaza filas con NaN o valores no positivos", () => {
  const rowNanLastClose = makeRow("PEN=X", 6, 3.75, { last_close: NaN });
  assert.equal(validateRow(rowNanLastClose).valid, false);

  const rowNegative = makeRow("PEN=X", 6, 3.75, { p10: -0.5 });
  assert.equal(validateRow(rowNegative).valid, false);

  const rowZero = makeRow("PEN=X", 6, 3.75, { p50: 0 });
  assert.equal(validateRow(rowZero).valid, false);

  const rowInfinity = makeRow("PEN=X", 6, 3.75, { p90: Infinity });
  assert.equal(validateRow(rowInfinity).valid, false);

  const pathWithNan = makePath(3.75, 6);
  pathWithNan[2].p50 = NaN;
  const rowPathNan = makeRow("PEN=X", 6, 3.75, { path: pathWithNan });
  assert.equal(validateRow(rowPathNan).valid, false);
});

test("validateRow rechaza cuantiles cruzados en la fila y en el path", () => {
  // Cuantiles cruzados en fila: p10 > p25
  const rowCrossedRow = makeRow("PEN=X", 6, 100, { p10: 95, p25: 90 });
  const res1 = validateRow(rowCrossedRow);
  assert.equal(res1.valid, false);
  assert.equal(res1.reason, "crossed_quantiles");

  // Cuantiles cruzados en fila: p75 > p90
  const rowCrossedRow2 = makeRow("PEN=X", 6, 100, { p75: 120, p90: 110 });
  assert.equal(validateRow(rowCrossedRow2).valid, false);

  // Cuantiles cruzados en el path: p25 > p50 en un paso
  const badPath = makePath(100, 6);
  badPath[1].p25 = 105;
  badPath[1].p50 = 100;
  const rowCrossedPath = makeRow("PEN=X", 6, 100, { path: badPath });
  const res2 = validateRow(rowCrossedPath);
  assert.equal(res2.valid, false);
  assert.equal(res2.reason, "crossed_path_quantiles");
});

test("validateRow rechaza anchos absurdos (p90/p10 < 1.0 o > 40.0)", () => {
  // p90/p10 < 1.0
  const narrowRow = makeRow("PEN=X", 6, 100, { p10: 100, p25: 100, p50: 100, p75: 100, p90: 90 });
  assert.equal(validateRow(narrowRow).valid, false);

  // p90/p10 > 40.0
  const wideRow = makeRow("PEN=X", 6, 100, { p10: 2, p25: 10, p50: 50, p75: 80, p90: 90 }); // width = 45
  const res = validateRow(wideRow);
  assert.equal(res.valid, false);
  assert.equal(res.reason, "absurd_width");
});

test("validateRow detecta filas sospechosas sin descartarlas si cumplen (a)-(c)", () => {
  // En H=1, umbral es 0.35. Si last_close=100 y p50=150, log(1.5)=0.405 > 0.35
  const rowSuspicious = makeRow("PEN=X", 1, 100, {
    last_close: 100,
    p10: 120,
    p25: 135,
    p50: 150,
    p75: 170,
    p90: 190,
    path: [{ step: 1, date: "2026-11-01", p10: 120, p25: 135, p50: 150, p75: 170, p90: 190 }],
  });
  const res = validateRow(rowSuspicious);
  assert.equal(res.valid, true);
  assert.equal(res.suspicious, true);
});

const NOW = Date.parse("2026-11-27T12:00:00Z");

test("validateForecasts aprueba un lote completo válido", () => {
  const rows = [];
  const history = {
    "PEN=X": Array.from({ length: 30 }, (_, i) => ({ date: `2024-${String((i % 12) + 1).padStart(2, "0")}-01`, close: 3.75 })),
    "HG=F": Array.from({ length: 30 }, (_, i) => ({ date: `2024-${String((i % 12) + 1).padStart(2, "0")}-01`, close: 4.2 })),
  };
  // Marcar última fecha fresca (hace 5 días)
  const recentDate = new Date(NOW - 5 * 864e5).toISOString().slice(0, 10);
  history["PEN=X"][29].date = recentDate;
  history["HG=F"][29].date = recentDate;

  for (const sym of ["PEN=X", "HG=F"]) {
    for (let h = 1; h <= 48; h++) {
      rows.push(makeRow(sym, h, sym === "PEN=X" ? 3.75 : 4.2));
    }
  }

  const { validRows, report, exito } = validateForecasts({ rows, history, previousCount: 96, now: NOW });
  assert.equal(exito, true);
  assert.equal(validRows.length, 96);
  assert.equal(report.descartadas, 0);
  assert.equal(report.cobertura_ok, true);
  assert.equal(report.frescura_ok, true);
});

test("validateForecasts falla cuando más del 5% de filas son defectuosas", () => {
  const rows = [];
  const recentDate = new Date(NOW).toISOString().slice(0, 10);
  const history = {
    "PEN=X": Array.from({ length: 30 }, () => ({ date: recentDate, close: 100 })),
  };

  // 100 filas: 6 defectuosas (6%), 94 válidas
  for (let i = 1; i <= 94; i++) {
    rows.push(makeRow("PEN=X", (i % 48) + 1, 100));
  }
  for (let i = 95; i <= 100; i++) {
    rows.push(makeRow("PEN=X", (i % 48) + 1, 100, { p50: NaN }));
  }

  const { report, exito } = validateForecasts({ rows, history, previousCount: 100, now: NOW });
  assert.equal(exito, false);
  assert.equal(report.descartadas, 6);
  assert.equal(report.pct_descartadas, 6);
});

test("validateForecasts excluye filas defectuosas si son <= 5% conservando las válidas", () => {
  const rows = [];
  const recentDate = new Date(NOW).toISOString().slice(0, 10);
  const history = {
    "PEN=X": Array.from({ length: 30 }, () => ({ date: recentDate, close: 100 })),
  };

  // 100 filas: 2 defectuosas (2%), 98 válidas
  for (let i = 1; i <= 98; i++) {
    rows.push(makeRow("PEN=X", (i % 48) + 1, 100));
  }
  for (let i = 99; i <= 100; i++) {
    rows.push(makeRow("PEN=X", (i % 48) + 1, 100, { p10: NaN }));
  }

  const { validRows, report, exito } = validateForecasts({ rows, history, previousCount: 100, now: NOW });
  assert.equal(exito, true);
  assert.equal(report.descartadas, 2);
  assert.equal(report.pct_descartadas, 2);
  assert.equal(validRows.length, 98);
});

test("validateForecasts falla por baja cobertura (<90% del día anterior)", () => {
  const rows = [];
  const recentDate = new Date(NOW).toISOString().slice(0, 10);
  const history = {
    "PEN=X": Array.from({ length: 30 }, () => ({ date: recentDate, close: 100 })),
  };

  // 80 filas válidas con anterior de 100 -> cobertura = 80% (< 90%)
  for (let i = 1; i <= 80; i++) {
    rows.push(makeRow("PEN=X", (i % 48) + 1, 100));
  }

  const { report, exito } = validateForecasts({ rows, history, previousCount: 100, now: NOW });
  assert.equal(exito, false);
  assert.equal(report.cobertura_ok, false);
});

test("validateForecasts falla si un símbolo con historia suficiente pierde todos sus plazos", () => {
  const recentDate = new Date(NOW).toISOString().slice(0, 10);
  const history = {
    "PEN=X": Array.from({ length: 30 }, () => ({ date: recentDate, close: 100 })),
    "BAP.LM": Array.from({ length: 30 }, (_, i) => ({ date: recentDate, close: 150 + i })),
  };

  // Solo rows para PEN=X, BAP.LM pierde todos sus plazos
  const rows = [];
  for (let h = 1; h <= 48; h++) {
    rows.push(makeRow("PEN=X", h, 100));
  }

  const { report, exito } = validateForecasts({ rows, history, previousCount: 48, now: NOW });
  assert.equal(exito, false);
  assert.equal(report.cobertura_ok, false);
  assert.ok(report.simbolos_faltantes.includes("BAP.LM"));
});

test("validateForecasts falla por frescura si el último cierre supera los 45 días", () => {
  const oldDate = new Date(NOW - 50 * 864e5).toISOString().slice(0, 10);
  const history = {
    "BAP.LM": Array.from({ length: 30 }, (_, i) => ({ date: oldDate, close: 100 + i })),
  };

  const rows = [];
  for (let h = 1; h <= 48; h++) {
    rows.push(makeRow("BAP.LM", h, 100));
  }

  const { report, exito } = validateForecasts({ rows, history, previousCount: 48, now: NOW });
  assert.equal(exito, false);
  assert.equal(report.frescura_ok, false);
  assert.equal(report.simbolos_viejos.length, 1);
});

test("validateForecasts ignora el conteo previo si pertenece a otro motor", () => {
  const recentDate = new Date(NOW).toISOString().slice(0, 10);
  const history = { "PEN=X": Array.from({ length: 30 }, () => ({ date: recentDate, close: 100 })) };
  const rows = Array.from({ length: 48 }, (_, i) => makeRow("PEN=X", i + 1));

  const { report, exito } = validateForecasts({ rows, history, previousCount: 2928, previousModel: "perdata-engine-v3", now: NOW });
  assert.equal(exito, true);
  assert.equal(report.cobertura_ok, true);
});

test("validateForecasts acepta histórico mensual del Banco Mundial con 60 días", () => {
  const date = new Date(NOW - 60 * 864e5).toISOString().slice(0, 10);
  const history = { "NG=F": Array.from({ length: 30 }, () => ({ date, close: 100 })) };
  const rows = Array.from({ length: 48 }, (_, i) => makeRow("NG=F", i + 1));

  const { report, exito } = validateForecasts({ rows, history, now: NOW });
  assert.equal(exito, true);
  assert.equal(report.frescura_ok, true);
  assert.deepEqual(report.simbolos_viejos, []);
});

test("validateForecasts falla si un símbolo con historia suficiente solo tiene filas inválidas", () => {
  const recentDate = new Date(NOW).toISOString().slice(0, 10);
  const history = { "BAP.LM": Array.from({ length: 30 }, (_, i) => ({ date: recentDate, close: 100 + i })) };
  const rows = Array.from({ length: 48 }, (_, i) => makeRow("BAP.LM", i + 1, 100, { p50: NaN }));

  const { report, exito } = validateForecasts({ rows, history, now: NOW });
  assert.equal(exito, false);
  assert.equal(report.cobertura_ok, false);
  assert.ok(report.simbolos_faltantes.includes("BAP.LM"));
});

test("validateRow descarta una banda sin ancho (p10 === p90)", () => {
  const flatRow = makeRow("PEN=X", 6, 100, { p10: 100, p25: 100, p50: 100, p75: 100, p90: 100 });
  const res = validateRow(flatRow);
  assert.equal(res.valid, false);
  assert.equal(res.reason, "absurd_width");
});

test("validateForecasts bloquea la publicación si TimesFM está caído", () => {
  const rows = [];
  for (let h = 1; h <= 48; h++) rows.push(makeRow("PEN=X", h, 3.75));
  const history = { "PEN=X": Array.from({ length: 30 }, (_, i) => ({ date: `2026-${String((i % 12) + 1).padStart(2, "0")}-01`, close: 3.75 + i * 0.01 })) };
  history["PEN=X"][29].date = new Date(NOW - 5 * 864e5).toISOString().slice(0, 10);

  const caido = validateForecasts({ rows, history, previousCount: 48, now: NOW, timesfm: { ok: false, error: "x" } });
  assert.equal(caido.exito, false);
  assert.equal(caido.report.timesfm_ok, false);

  const ok = validateForecasts({ rows, history, previousCount: 48, now: NOW, timesfm: { ok: true } });
  assert.equal(ok.exito, true);
  assert.equal(ok.report.timesfm_ok, true);

  const sinDato = validateForecasts({ rows, history, previousCount: 48, now: NOW });
  assert.equal(sinDato.exito, true);
  assert.equal(sinDato.report.timesfm_ok, true);
});

// Serie mensual sintética de 30 puntos que termina hace 5 días respecto de NOW.
function serieLima({ planos = false } = {}) {
  return Array.from({ length: 30 }, (_, i) => ({
    date: new Date(NOW - (5 + (29 - i) * 30) * 864e5).toISOString().slice(0, 10),
    close: planos ? 12 : 10 + i * 0.1,
  }));
}

// Filas válidas de 48 plazos para cada símbolo, con historia y totales coherentes.
function casoLima(symbols, history, estados = {}) {
  const rows = symbols.flatMap((sym) => Array.from({ length: 48 }, (_, i) => makeRow(sym, i + 1, 10)));
  return validateForecasts({ rows, history, previousCount: rows.length, now: NOW, estados });
}

test("simbolosSinNegociacion excluye emisores dormidos o parados y deja los de poca liquidez", () => {
  const history = { "AAA.LM": serieLima(), "CCC.LM": serieLima() };
  const estados = {
    1: { nemonico: "AAA", estado: "dormida" },
    2: { nemonico: "CCC", estado: "poca_liquidez" },
  };
  const out = simbolosSinNegociacion({ symbols: ["AAA.LM", "CCC.LM", "PEN=X"], history, estados });
  assert.deepEqual([...out], ["AAA.LM"]);
});

test("simbolosSinNegociacion excluye un símbolo cuyos últimos 4 cierres son iguales", () => {
  const serie = serieLima();
  for (let i = 26; i < 30; i++) serie[i].close = 12;
  const out = simbolosSinNegociacion({ symbols: ["BBB.LM"], history: { "BBB.LM": serie }, estados: {} });
  assert.deepEqual([...out], ["BBB.LM"]);
});

test("validateForecasts no publica una acción dormida y no la cuenta como faltante ni viejo", () => {
  const history = { "PEN=X": serieLima(), "AAA.LM": serieLima() };
  const estados = { 1: { nemonico: "AAA", estado: "dormida", ultima_fecha: "2026-01-10" } };
  const { validRows, report, exito } = casoLima(["PEN=X", "AAA.LM"], history, estados);
  assert.equal(validRows.some((r) => r.symbol === "AAA.LM"), false);
  assert.equal(validRows.length, 48);
  assert.deepEqual(report.simbolos_sin_negociacion, ["AAA.LM"]);
  assert.equal(report.sin_negociacion, 1);
  assert.equal(report.cobertura_ok, true);
  assert.equal(report.frescura_ok, true);
  assert.equal(report.simbolos_viejos.length, 0);
  assert.equal(exito, true);
});

test("validateForecasts excluye una acción con los últimos 4 cierres planos", () => {
  const plana = serieLima();
  for (let i = 26; i < 30; i++) plana[i].close = 12;
  const history = { "PEN=X": serieLima(), "BBB.LM": plana };
  const { validRows, report } = casoLima(["PEN=X", "BBB.LM"], history, {});
  assert.equal(validRows.some((r) => r.symbol === "BBB.LM"), false);
  assert.deepEqual(report.simbolos_sin_negociacion, ["BBB.LM"]);
});

test("validateForecasts conserva una acción con poca liquidez y cierres variados", () => {
  const history = { "PEN=X": serieLima(), "CCC.LM": serieLima() };
  const estados = { 2: { nemonico: "CCC", estado: "poca_liquidez", ultima_fecha: "2026-11-20" } };
  const { validRows, report, exito } = casoLima(["PEN=X", "CCC.LM"], history, estados);
  assert.equal(validRows.some((r) => r.symbol === "CCC.LM"), true);
  assert.equal(report.sin_negociacion, 0);
  assert.equal(exito, true);
});

test("validateForecasts usa la última operación de la SMV para la frescura de una acción de Lima", () => {
  const history = { "PEN=X": serieLima(), "DDD.LM": serieLima() };
  // La historia termina hace 5 días, pero la última operación real fue hace 200
  const viejaSmv = new Date(NOW - 200 * 864e5).toISOString().slice(0, 10);
  const estados = { 3: { nemonico: "DDD", estado: "con_proyeccion", ultima_fecha: viejaSmv } };
  const { validRows, report } = casoLima(["PEN=X", "DDD.LM"], history, estados);
  assert.equal(validRows.some((r) => r.symbol === "DDD.LM"), false);
  assert.ok(report.simbolos_viejos.some((v) => v.symbol === "DDD.LM"));
  assert.equal(report.sin_negociacion, 0);
});

test("las bandas planas de una acción sin negociación no cuentan como descartadas ni hunden la cobertura", () => {
  const history = { "PEN=X": serieLima(), "AAA.LM": serieLima({ planos: true }) };
  const estados = { 1: { nemonico: "AAA", estado: "dormida", ultima_fecha: "2017-02-16" } };
  const flat = { p10: 10, p25: 10, p50: 10, p75: 10, p90: 10, path: [{ step: 1, date: "2026-12-01", p10: 10, p25: 10, p50: 10, p75: 10, p90: 10 }] };
  const rows = [
    ...Array.from({ length: 48 }, (_, i) => makeRow("PEN=X", i + 1, 10)),
    ...Array.from({ length: 48 }, (_, i) => makeRow("AAA.LM", i + 1, 10, flat)),
  ];
  // Yesterday both symbols were published (96 rows); today only PEN=X is.
  const { validRows, report, exito } = validateForecasts({ rows, history, previousCount: 96, now: NOW, estados });
  assert.equal(validRows.length, 48);
  assert.equal(report.descartadas, 0);
  assert.equal(report.cobertura_ok, true);
  assert.equal(exito, true);
});

// Serie mensual sintética de 6 puntos con un único cambio de cierre en la posición `i`.
function serieConSalto(factor, i = 3) {
  return Array.from({ length: 6 }, (_, k) => ({ date: `2026-0${k + 1}-01`, close: k < i ? 10 : 10 * factor }));
}

test("saltosSospechosos detecta un salto ×3 y otro ÷3 en símbolos .LM", () => {
  const history = { "AAA.LM": serieConSalto(3), "BBB.LM": serieConSalto(1 / 3) };
  const out = saltosSospechosos(history);
  assert.deepEqual(out.map((s) => s.symbol).sort(), ["AAA.LM", "BBB.LM"]);
  const subida = out.find((s) => s.symbol === "AAA.LM");
  assert.equal(subida.fecha, "2026-04-01");
  assert.equal(subida.anterior, 10);
  assert.equal(subida.actual, 30);
  assert.equal(subida.ratio, 3);
  assert.equal(out.find((s) => s.symbol === "BBB.LM").ratio, 0.3333);
});

test("saltosSospechosos ignora una variación ×2 y no marca series planas", () => {
  const history = { "AAA.LM": serieConSalto(2), "BBB.LM": serieConSalto(1) };
  assert.deepEqual(saltosSospechosos(history), []);
});

test("saltosSospechosos ignora símbolos que no son .LM si soloLima está activo", () => {
  const history = { "PEN=X": serieConSalto(3), "AAA.LM": serieConSalto(3) };
  assert.deepEqual([...new Set(saltosSospechosos(history).map((s) => s.symbol))], ["AAA.LM"]);
  assert.deepEqual([...new Set(saltosSospechosos(history, { soloLima: false }).map((s) => s.symbol))].sort(), ["AAA.LM", "PEN=X"]);
});

test("validateForecasts añade saltos_sospechosos al informe sin cambiar la decisión", () => {
  const recentDate = new Date(NOW).toISOString().slice(0, 10);
  const history = {
    "PEN=X": Array.from({ length: 30 }, () => ({ date: recentDate, close: 100 })),
    "AAA.LM": Array.from({ length: 30 }, (_, i) => ({ date: recentDate, close: i < 20 ? 100 : 300 + i * 0.1 })),
  };
  const rows = [];
  for (let h = 1; h <= 48; h++) {
    rows.push(makeRow("PEN=X", h, 100));
    rows.push(makeRow("AAA.LM", h, 100));
  }
  const { report, exito, validRows } = validateForecasts({ rows, history, previousCount: 96, now: NOW });
  assert.deepEqual(report.saltos_sospechosos.simbolos, ["AAA.LM"]);
  assert.equal(report.saltos_sospechosos.total, 1);
  assert.equal(report.saltos_sospechosos.detalle.length, 1);
  assert.equal(report.saltos_sospechosos.detalle[0].symbol, "AAA.LM");
  assert.equal(exito, true);
  assert.equal(validRows.length, 96);
});

// PEN=X con 48 filas válidas y AAA.LM con 47 válidas y una inválida (p50 NaN en el plazo 48).
function casoParcial(opciones = {}) {
  const history = { "PEN=X": serieLima(), "AAA.LM": serieLima() };
  const rows = [
    ...Array.from({ length: 48 }, (_, i) => makeRow("PEN=X", i + 1, 10)),
    ...Array.from({ length: 47 }, (_, i) => makeRow("AAA.LM", i + 1, 10)),
    makeRow("AAA.LM", 48, 10, { p50: NaN }),
  ];
  return validateForecasts({ rows, history, previousCount: 96, now: NOW, ...opciones });
}

test("con porSimbolo, una fila inválida aparta todas las filas de su símbolo", () => {
  const { validRows, report, exito } = casoParcial({ porSimbolo: true });
  assert.equal(validRows.some((r) => r.symbol === "AAA.LM"), false);
  assert.equal(validRows.length, 48);
  assert.deepEqual(report.simbolos_incompletos, ["AAA.LM"]);
  assert.equal(report.filas_arrastradas, 47);
  assert.ok(report.detalles_arrastradas.every((d) => d.reason === "simbolo_incompleto" && d.symbol === "AAA.LM"));
  assert.equal(report.descartadas, 1);
  assert.deepEqual(report.simbolos_faltantes, []);
  assert.equal(report.cobertura_ok, true);
  assert.equal(exito, true);
});

test("con porSimbolo la decisión de publicar es la misma que sin la opción", () => {
  const sin = casoParcial();
  const con = casoParcial({ porSimbolo: true });
  assert.equal(con.exito, sin.exito);
  assert.equal(con.report.cobertura_ok, sin.report.cobertura_ok);
  assert.equal(con.report.frescura_ok, sin.report.frescura_ok);
  assert.equal(con.report.descartadas, sin.report.descartadas);
  assert.deepEqual(con.report.simbolos_incompletos, ["AAA.LM"]);
});

test("sin porSimbolo (interruptor apagado) se publican las filas válidas de AAA.LM como hoy", () => {
  const { validRows, report, exito } = casoParcial();
  assert.equal(validRows.filter((r) => r.symbol === "AAA.LM").length, 47);
  assert.equal(validRows.length, 95);
  assert.deepEqual(report.simbolos_incompletos, []);
  assert.equal(report.filas_arrastradas, 0);
  assert.equal(exito, true);
});

// Serie de 30 puntos que salta ×3 en el índice `indice` (y no termina plana).
function serieLimaConSalto(indice) {
  return serieLima().map((p, i) => ({ ...p, close: i < indice ? 10 + i * 0.1 : 40 + i * 0.1 }));
}

test("con excluirSaltos, una acción de Lima con salto reciente no se publica ni cuenta como descartada", () => {
  const history = { "PEN=X": serieLima(), "AAA.LM": serieLimaConSalto(25) };
  const rows = [
    ...Array.from({ length: 48 }, (_, i) => makeRow("PEN=X", i + 1, 10)),
    ...Array.from({ length: 48 }, (_, i) => makeRow("AAA.LM", i + 1, 10)),
  ];
  const { validRows, report, exito } = validateForecasts({ rows, history, previousCount: 96, now: NOW, excluirSaltos: true });
  assert.equal(validRows.some((r) => r.symbol === "AAA.LM"), false);
  assert.equal(validRows.length, 48);
  assert.deepEqual(report.excluidos_por_salto, ["AAA.LM"]);
  assert.equal(report.descartadas, 0);
  assert.deepEqual(report.simbolos_faltantes, []);
  assert.deepEqual(report.simbolos_viejos, []);
  assert.equal(report.cobertura_ok, true);
  assert.equal(exito, true);
});

test("excluirSaltos no aparta un salto anterior a los últimos 24 cierres", () => {
  const history = { "PEN=X": serieLima(), "AAA.LM": serieLimaConSalto(2) };
  const rows = [
    ...Array.from({ length: 48 }, (_, i) => makeRow("PEN=X", i + 1, 10)),
    ...Array.from({ length: 48 }, (_, i) => makeRow("AAA.LM", i + 1, 10)),
  ];
  const { validRows, report } = validateForecasts({ rows, history, previousCount: 96, now: NOW, excluirSaltos: true });
  assert.equal(validRows.filter((r) => r.symbol === "AAA.LM").length, 48);
  assert.deepEqual(report.excluidos_por_salto, []);
});

test("sin excluirSaltos (interruptor apagado) la acción con salto reciente se publica como hoy", () => {
  const history = { "PEN=X": serieLima(), "AAA.LM": serieLimaConSalto(25) };
  const rows = [
    ...Array.from({ length: 48 }, (_, i) => makeRow("PEN=X", i + 1, 10)),
    ...Array.from({ length: 48 }, (_, i) => makeRow("AAA.LM", i + 1, 10)),
  ];
  const { validRows, report, exito } = validateForecasts({ rows, history, previousCount: 96, now: NOW });
  assert.equal(validRows.filter((r) => r.symbol === "AAA.LM").length, 48);
  assert.deepEqual(report.excluidos_por_salto, []);
  assert.equal(exito, true);
});
