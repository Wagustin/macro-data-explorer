import test from "node:test";
import assert from "node:assert/strict";
import {
  mesesCompletos,
  retornosMensuales,
  retornosHastaFinDeMes,
  resumenPorFraccion,
  escenariosHorizonte,
} from "../research/b4-mes-abierto/medir.mjs";

// Serie diaria sintética de 3 meses. Enero cierra en 121, febrero en 133,1 y marzo queda abierto.
const SERIE = [
  ["2026-01-01", 100],
  ["2026-01-15", 110],
  ["2026-01-31", 121],
  ["2026-02-01", 121],
  ["2026-02-28", 133.1],
  ["2026-03-01", 130],
];

const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} no es ${b}`);

test("el mes en curso (último mes con dato) no entra como mes completo", () => {
  const completos = [...mesesCompletos(SERIE).keys()];
  assert.deepEqual(completos, ["2026-01", "2026-02"]);
});

test("retornosHastaFinDeMes calcula r = ln(cierre_fin_de_mes / valor_d) por día", () => {
  const registros = retornosHastaFinDeMes(SERIE);
  assert.equal(registros.length, 5);
  const porFecha = Object.fromEntries(registros.map((x) => [x.fecha, x]));
  cerca(porFecha["2026-01-01"].r, Math.log(121 / 100));
  cerca(porFecha["2026-01-15"].r, Math.log(121 / 110));
  cerca(porFecha["2026-01-31"].r, 0);
  cerca(porFecha["2026-02-01"].r, Math.log(133.1 / 121));
  cerca(porFecha["2026-02-28"].r, 0);
});

test("agrupa cada día por decil de la fracción del mes transcurrida", () => {
  const porFecha = Object.fromEntries(retornosHastaFinDeMes(SERIE).map((x) => [x.fecha, x]));
  // Día 1: fracción 0 (decil 0). Día 15 de enero: 14/31 = 0,45 (decil 4). Día 31: 30/31 (decil 9).
  assert.equal(porFecha["2026-01-01"].decil, 0);
  assert.equal(porFecha["2026-01-15"].decil, 4);
  assert.equal(porFecha["2026-01-31"].decil, 9);
  assert.equal(porFecha["2026-02-28"].decil, 9);
});

test("retornosMensuales usa solo meses completos consecutivos", () => {
  const mensuales = retornosMensuales(SERIE);
  assert.equal(mensuales.length, 1);
  cerca(mensuales[0], Math.log(133.1 / 121));
});

test("resumenPorFraccion agrupa n, desviación y media de |r| por decil", () => {
  const registros = retornosHastaFinDeMes(SERIE);
  const sigma1 = 0.5;
  const resumen = resumenPorFraccion(registros, sigma1);
  assert.equal(resumen.length, 10);
  assert.equal(resumen[0].n, 2);
  cerca(resumen[0].media_abs_r, (Math.log(1.21) + Math.log(1.1)) / 2);
  assert.equal(resumen[4].n, 1);
  assert.equal(resumen[4].desv_r, null);
  assert.equal(resumen[9].n, 2);
  cerca(resumen[9].media_abs_r, 0);
  assert.equal(resumen[1].n, 0);
  assert.equal(resumen[1].media_abs_r, null);
});

test("escenariosHorizonte compara sigma cerrado y abierto para la fracción pedida", () => {
  // Dos días en el decil 2 (20-30 %) con r = +0,02 y -0,02: desviación = 0,02 * sqrt(2).
  const registros = [
    { decil: 2, r: 0.02 },
    { decil: 2, r: -0.02 },
  ];
  const filas = escenariosHorizonte(registros, 0.1, [1, 4], [0.25]);
  assert.equal(filas.length, 2);
  const h1 = filas.find((x) => x.h === 1);
  const h4 = filas.find((x) => x.h === 4);
  cerca(h1.sigma_cerrado, 0.1);
  cerca(h1.sigma_abierto, Math.sqrt(0.01 + 0.02 ** 2 * 2));
  cerca(h4.sigma_cerrado, 0.2);
  cerca(h4.sigma_abierto, Math.sqrt(0.04 + 0.02 ** 2 * 2));
  cerca(h1.diferencia_pct, ((Math.sqrt(0.0108) - 0.1) / 0.1) * 100);
});
