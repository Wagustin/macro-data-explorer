import test from "node:test";
import assert from "node:assert/strict";
import { addMonths, objetivoMaduro, calcularAciertos } from "../scripts/aciertos.js";

const HOY = "2026-12-22";

// Pronósticos sintéticos. Solo los objetivos de meses cerrados (antes de 2026-12) deben evaluarse.
const SNAPSHOTS = [
  { symbol: "X", horizon: 1, run_date: "2026-10-15", p10: 90, p50: 100, p90: 110 }, // objetivo 2026-11: cerrado
  { symbol: "X", horizon: 1, run_date: "2026-11-20", p10: 90, p50: 100, p90: 110 }, // objetivo 2026-12: mes en curso
  { symbol: "X", horizon: 3, run_date: "2026-08-10", p10: 95, p50: 98, p90: 104 }, // objetivo 2026-11: cerrado
  { symbol: "Y", horizon: 1, run_date: "2026-09-01", p10: 100, p50: 100, p90: 120 }, // objetivo 2026-10: cerrado
];

const CIERRES = new Map([
  ["X:2026-11", 105],
  ["Y:2026-10", 90],
  ["X:2026-12", 150], // cierre del mes en curso: nunca debe usarse
]);

test("addMonths avanza meses y recorta el día al último del mes destino", () => {
  assert.equal(addMonths("2026-10-15", 1), "2026-11-15");
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
});

test("objetivoMaduro solo acepta meses objetivo ya cerrados", () => {
  assert.equal(objetivoMaduro("2026-10-15", 1, HOY), true);
  assert.equal(objetivoMaduro("2026-11-20", 1, HOY), false);
  assert.equal(objetivoMaduro("2026-08-10", 3, HOY), true);
  // El 1 de diciembre el mes de noviembre ya cerró; el objetivo de diciembre no.
  assert.equal(objetivoMaduro("2026-10-31", 1, "2026-12-01"), true);
  assert.equal(objetivoMaduro("2026-11-30", 1, "2026-12-01"), false);
});

test("calcularAciertos evalúa solo objetivos cerrados, con MAE y cobertura correctos", () => {
  const { maduros, horizontes } = calcularAciertos(SNAPSHOTS, CIERRES, HOY);
  assert.equal(maduros, 3);
  // h=1: X (cierre 105, p50 100, dentro de 90-110) y Y (cierre 90, p50 100, fuera de 100-120).
  assert.equal(horizontes[1].n, 2);
  assert.equal(horizontes[1].mae_p50, 7.5);
  assert.equal(horizontes[1].coverage_pct, 50);
  // h=3: X (cierre 105, p50 98, fuera de 95-104): error 7, cobertura 0.
  assert.equal(horizontes[3].n, 1);
  assert.equal(horizontes[3].mae_p50, 7);
  assert.equal(horizontes[3].coverage_pct, 0);
  // Sin datos, n=0 y métricas nulas.
  assert.deepEqual(horizontes[12], { n: 0, mae_p50: null, coverage_pct: null });
});

test("un objetivo sin cierre disponible no se cuenta", () => {
  const { horizontes } = calcularAciertos(SNAPSHOTS, new Map(), HOY);
  assert.equal(horizontes[1].n, 0);
  assert.equal(horizontes[3].n, 0);
});
