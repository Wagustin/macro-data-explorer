import test from "node:test";
import assert from "node:assert/strict";

import { ENGINE } from "../api/_lib/engine.js";
import { probRise, tendencia, formatForecastPayload } from "../api/forecast.js";

test("probRise devuelve null cuando la banda no tiene ancho (p10 === p90)", () => {
  assert.equal(probRise(10, { p10: 10, p50: 10, p90: 10 }), null);
  assert.equal(probRise(10, { p10: 10, p50: 12, p90: 10 }), null);
});

test("probRise con banda real devuelve un porcentaje entre 0 y 100", () => {
  const v = probRise(10, { p10: 9, p50: 10.5, p90: 12 });
  assert.equal(typeof v, "number");
  assert.ok(v > 50 && v < 100, `valor inesperado ${v}`);
});

test("tendencia usa el umbral de 0,5 % en ambos sentidos", () => {
  assert.equal(tendencia(0), "Sin cambio");
  assert.equal(tendencia(0.49), "Sin cambio");
  assert.equal(tendencia(-0.49), "Sin cambio");
  assert.equal(tendencia(0.5), "Alcista (Bullish)");
  assert.equal(tendencia(-0.6), "Bajista / Lateral (Bearish)");
});

test("formatForecastPayload de una fila v6 plana: sin probabilidad, «Sin cambio» y sin calibration", () => {
  const row = {
    model: ENGINE.id,
    run_at: "2026-12-22T00:00:00Z",
    last_close: 10,
    p10: 10, p25: 10, p50: 10, p75: 10, p90: 10,
    path: [{ date: "2027-01-31", p10: 10, p25: 10, p50: 10, p75: 10, p90: 10 }],
  };
  const out = formatForecastPayload(row, "TEST.LM", 1);
  assert.equal(out.probabilityOfRise, null);
  assert.equal(out.trend, "Sin cambio");
  assert.equal(out.metrics.driftDirection, "Sin cambio");
  assert.equal(out.expectedReturnPct, 0);
  assert.equal(Object.prototype.hasOwnProperty.call(out, "calibration"), false);
});
