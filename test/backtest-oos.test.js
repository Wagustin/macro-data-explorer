import test from "node:test";
import assert from "node:assert/strict";
import {
  assetClass, engineGroup, buildRows, center, predict, need, quantile, fitW,
  temporalFits, score, bootstrapByAsset, adoptionRule,
} from "../scripts/lib/backtest-oos.js";
import { cortesEsperados, validarSalida } from "../research/gpu/validar.mjs";

// Fecha YYYY-MM-01 a partir de un índice de mes (0 = 2020-01)
const ymd = (i) => `${2020 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}-01`;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test("clasificación de activos por clase y grupo de motor", () => {
  assert.equal(assetClass("BBVAC1.LM"), "lima");
  assert.equal(assetClass("GC=F"), "commodities");
  assert.equal(assetClass("ZINC"), "commodities");
  assert.equal(assetClass("EURUSD=X"), "divisas");
  assert.equal(assetClass("DX-Y.NYB"), "divisas");
  assert.equal(assetClass("^TNX"), "otros");
  assert.equal(engineGroup("X.LM"), "lima");
  assert.equal(engineGroup("GC=F"), "resto");
});

test("buildRows genera una fila para h=1 y ninguna para h=5", () => {
  const history = { A: Array.from({ length: 41 }, (_, i) => ({ date: ymd(i), close: 100 + i })) };
  const forecasts = { "A|36": Array.from({ length: 48 }, () => [90, 95, 100, 105, 110]) };
  const rows1 = buildRows(history, forecasts, 1);
  assert.equal(rows1.length, 1);
  assert.equal(rows1[0].last, 135);
  assert.equal(rows1[0].actual, 136);
  assert.equal(rows1[0].origin, "2022-12");
  assert.equal(rows1[0].target, "2023-01");
  assert.deepEqual(rows1[0].q, [90, 100, 110]);
  assert.equal(buildRows(history, forecasts, 5).length, 0);
});

test("center, predict y need con banda asimétrica", () => {
  const r = { last: 100, actual: 121, q: [80, 110, 150] };
  near(center(r, 0), 100);
  near(center(r, 1), 110);
  const p = predict(r, 1, 1);
  near(p.p10, 80);
  near(p.p50, 110);
  near(p.p90, 150);
  near(need(r, 1), Math.log(121 / 110) / Math.log(150 / 110));
});

test("quantile usa el estadístico de orden inferior y NaN para vacío", () => {
  assert.equal(quantile([5, 1, 3, 2, 4], 0.8), 5);
  assert.ok(Number.isNaN(quantile([], 0.5)));
});

test("fitW devuelve 1 si el modelo acierta en q[1] y 0 si el real es el último cierre", () => {
  const perfecto = Array.from({ length: 5 }, () => ({ last: 100, actual: 110, q: [90, 110, 130] }));
  const persistencia = Array.from({ length: 5 }, () => ({ last: 100, actual: 100, q: [90, 110, 130] }));
  assert.equal(fitW(perfecto), 1);
  assert.equal(fitW(persistencia), 0);
});

test("temporalFits solo calibra con filas con target no posterior al origen", () => {
  const old = Array.from({ length: 35 }, () => ({ sym: "GC=F", origin: "2019-01", target: "2019-06", last: 100, actual: 100, q: [90, 100, 110] }));
  const nuevas = Array.from({ length: 5 }, () => ({ sym: "GC=F", origin: "2020-01", target: "2020-06", last: 100, actual: 100, q: [90, 100, 110] }));
  const rows = [...old, ...nuevas];
  const out = temporalFits(rows, { minCal: 30, wOf: () => 1 });
  assert.equal(out.length, 5);
  assert.ok(out.every((x) => x.nCal === 35 && x.k === 0));
  assert.deepEqual(temporalFits(rows, { minCal: 30, wOf: () => 1, windowMonths: 6 }), []);
});

test("score calcula n, activos, MAPE y cobertura", () => {
  const s = score([
    { row: { sym: "A", actual: 100 }, p10: 90, p50: 110, p90: 120 },
    { row: { sym: "B", actual: 100 }, p10: 95, p50: 100, p90: 105 },
  ]);
  assert.equal(s.n, 2);
  assert.equal(s.assets, 2);
  assert.equal(s.mape, 5);
  // Ambas bandas contienen el real (100 esta en [90,120] y en [95,105]): cobertura 100, no 50
  assert.equal(s.coverage, 100);
});

test("bootstrapByAsset es determinista y devuelve [7,7] para estadístico constante", () => {
  const items = [{ row: { sym: "A" }, v: 1 }, { row: { sym: "B" }, v: 3 }, { row: { sym: "C" }, v: 5 }];
  const stat = (xs) => xs.reduce((a, x) => a + x.v, 0) / xs.length;
  const a = bootstrapByAsset(items, stat, { B: 200, seed: 1 });
  const b = bootstrapByAsset(items, stat, { B: 200, seed: 1 });
  assert.deepEqual(a, b);
  assert.deepEqual(bootstrapByAsset(items, () => 7, { B: 200, seed: 1 }), [7, 7]);
});

test("adoptionRule exige mejora de al menos 1 % en los cuatro horizontes cortos", () => {
  const byH = (medianApe) => Object.fromEntries([1, 3, 6, 12].map((h) => [h, {
    cand: { n: 10, medianApe, coverage: 80 },
    ref: { n: 10, medianApe: 10, coverage: 79 },
  }]));
  assert.equal(adoptionRule(byH(9)).passed, true);
  assert.equal(adoptionRule(byH(9.95)).passed, false);
  const dosHorizontes = { 1: byH(9)[1], 3: byH(9)[3] };
  assert.equal(adoptionRule(dosHorizontes).passed, false);
});

test("cortesEsperados y validarSalida detectan cortes faltantes, cruzados y desconocidos", () => {
  const history = { A: Array.from({ length: 44 }, (_, i) => ({ date: ymd(i), close: 100 + i })) };
  assert.deepEqual([...cortesEsperados(history)].sort(), ["A|36", "A|42"]);

  const fila = [1, 2, 3, 4, 5];
  const completa = {
    quantiles: [0.1, 0.25, 0.5, 0.75, 0.9],
    forecasts: {
      "A|36": Array.from({ length: 48 }, () => [...fila]),
      "A|42": Array.from({ length: 48 }, () => [...fila]),
    },
  };
  assert.deepEqual(validarSalida(completa, history), []);

  const sinUno = { ...completa, forecasts: { "A|36": completa.forecasts["A|36"] } };
  const errSinUno = validarSalida(sinUno, history);
  assert.ok(errSinUno.some((e) => e.includes("faltan 1 cortes")), errSinUno.join("; "));
  assert.deepEqual(validarSalida(sinUno, history, { parcial: true }), []);

  const cruzada = {
    ...completa,
    forecasts: { "A|36": Array.from({ length: 48 }, () => [1, 3, 2, 4, 5]), "A|42": completa.forecasts["A|42"] },
  };
  assert.ok(validarSalida(cruzada, history).some((e) => e.includes("cuantiles cruzados")));

  const desconocida = { ...completa, forecasts: { ...completa.forecasts, "B|36": completa.forecasts["A|36"] } };
  assert.ok(validarSalida(desconocida, history).some((e) => e.includes("corte desconocido")));
});
