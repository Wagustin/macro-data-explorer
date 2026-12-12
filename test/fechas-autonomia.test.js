import test from "node:test";
import assert from "node:assert/strict";

import { seleccionarResumenAnual } from "../scripts/build-dolar-html.js";
import { cifrasEnHechos } from "../scripts/dolar-lectura.js";
import { worldBankIndicatorUrl } from "../api/historical.js";
import { seleccionarSemanasCompletas } from "../scripts/build-semana-dolar.js";

test("seleccionarResumenAnual usa el año del último cierre y cae al anterior si hay menos de 2 ruedas", () => {
  const serie2027 = [
    ["2026-12-30", 3.45],
    ["2026-12-31", 3.46],
    ["2027-01-04", 3.47],
    ["2027-01-05", 3.49],
  ];
  const res2027 = seleccionarResumenAnual(serie2027);
  assert.equal(res2027.anio, "2027");
  assert.equal(res2027.ruedas, 2);
  assert.equal(res2027.primerCierre, 3.47);
  assert.equal(res2027.ultimoCierre, 3.49);

  const soloUnCierre2027 = [
    ["2026-12-30", 3.45],
    ["2026-12-31", 3.46],
    ["2027-01-04", 3.47],
  ];
  const fallback2026 = seleccionarResumenAnual(soloUnCierre2027);
  assert.equal(fallback2026.anio, "2026");
  assert.equal(fallback2026.ruedas, 2);
});

test("cifrasEnHechos acepta años calendario según anio inyectado y rechaza cifras inventadas", () => {
  const hechos = [{ id: "cobre-5", texto: "El cobre acumuló +3.50 % en cinco sesiones." }];
  const rango = { p10: 3.4, p50: 3.45, p90: 3.5 };
  assert.equal(
    cifrasEnHechos("En enero de 2027 el cobre acumuló +3.50 %.", ["cobre-5"], hechos, rango, { anio: 2027 }),
    true,
  );
  assert.equal(
    cifrasEnHechos("En enero de 2027 el cobre subió 9.99 %.", ["cobre-5"], hechos, rango, { anio: 2027 }),
    false,
  );
  assert.equal(
    cifrasEnHechos("En enero de 2035 el cobre acumuló +3.50 %.", ["cobre-5"], hechos, rango, { anio: 2027 }),
    false,
  );
});

test("worldBankIndicatorUrl usa el año inyectado sin depender de 2026 fijo", () => {
  const url = worldBankIndicatorUrl("FP.CPI.TOTL.ZG", 2027);
  assert.equal(
    url,
    "https://api.worldbank.org/v2/country/PER/indicator/FP.CPI.TOTL.ZG?format=json&date=2014:2027&per_page=50",
  );
});

test("seleccionarSemanasCompletas incluye semanas con viernes feriado cuando hoyIso ya pasó ese viernes", () => {
  const porSemana = new Map([
    [
      "2026-12-21",
      [
        { fecha: "2026-12-21", cierre: 3.45 },
        { fecha: "2026-12-22", cierre: 3.46 },
        { fecha: "2026-12-23", cierre: 3.47 },
        { fecha: "2026-12-24", cierre: 3.48 },
      ],
    ],
  ]);

  assert.deepEqual(seleccionarSemanasCompletas(porSemana, "2026-12-24"), []);

  const cerradas = seleccionarSemanasCompletas(porSemana, "2026-12-26");
  assert.equal(cerradas.length, 1);
  assert.equal(cerradas[0].lunes, "2026-12-21");
  assert.equal(cerradas[0].viernes, "2026-12-24");
  assert.equal(cerradas[0].puntos.length, 4);
});
