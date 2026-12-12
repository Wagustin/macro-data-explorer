import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { evaluarResultadoSmv, esDiaHabilLima } from "../scripts/fetch-smv-precios.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("evaluarResultadoSmv falla en día hábil con 200 valores y 0 filas guardadas", () => {
  // Viernes 20:30 Lima = sábado 01:30 UTC (horario habitual del cron smv-precios.yml)
  const viernesLima = new Date("2026-12-12T01:30:00Z");
  assert.equal(esDiaHabilLima(viernesLima), true);

  const res = evaluarResultadoSmv({
    ok: 200,
    totalValores: 200,
    filasGuardadas: 0,
    valoresConFilas: 0,
    ahora: viernesLima,
  });
  assert.equal(res.ok, false);
  assert.match(res.motivo, /0 filas guardadas/);
});

test("evaluarResultadoSmv falla en día hábil cuando menos del 5% de los valores devolvieron filas", () => {
  const juevesLima = new Date("2026-12-11T01:30:00Z"); // jueves 20:30 Lima
  const res = evaluarResultadoSmv({
    ok: 200,
    totalValores: 200,
    filasGuardadas: 15,
    valoresConFilas: 5,
    ahora: juevesLima,
  });
  assert.equal(res.ok, false);
  assert.match(res.motivo, /< 5%/);
});

test("evaluarResultadoSmv aprueba en día hábil con filas normales", () => {
  const viernesLima = new Date("2026-12-12T01:30:00Z");
  const res = evaluarResultadoSmv({
    ok: 200,
    totalValores: 200,
    filasGuardadas: 600,
    valoresConFilas: 45,
    ahora: viernesLima,
  });
  assert.deepEqual(res, { ok: true, motivo: null });
});

test("evaluarResultadoSmv no exige filas en fin de semana (hora Lima)", () => {
  const sabadoLima = new Date("2026-12-12T15:00:00Z"); // sábado 10:00 Lima
  const domingoLima = new Date("2026-12-14T01:30:00Z"); // domingo 20:30 Lima
  assert.equal(esDiaHabilLima(sabadoLima), false);
  assert.equal(esDiaHabilLima(domingoLima), false);

  for (const ahora of [sabadoLima, domingoLima]) {
    const res = evaluarResultadoSmv({
      ok: 200,
      totalValores: 200,
      filasGuardadas: 0,
      valoresConFilas: 0,
      ahora,
    });
    assert.deepEqual(res, { ok: true, motivo: null });
  }
});

test("smv-plan-b.sh, smv-plan-b-hechos.sh y smv-precios.yml conservan sus contratos", () => {
  const planB = fs.readFileSync(path.join(ROOT, "scripts/smv-plan-b.sh"), "utf8");
  const planBHechos = fs.readFileSync(path.join(ROOT, "scripts/smv-plan-b-hechos.sh"), "utf8");
  const workflow = fs.readFileSync(path.join(ROOT, ".github/workflows/smv-precios.yml"), "utf8");

  assert.equal(planB.includes("v22.23.2"), false);
  assert.equal(planBHechos.includes("v22.23.2"), false);
  assert.ok(planB.includes("cotizaciones_smv?select=fecha&order=fecha.desc&limit=1"));
  assert.ok(planB.includes("PLANB_FORZAR"));
  assert.ok(planB.includes("PLANB_SECO"));

  assert.ok(workflow.includes("saltar_descarga:"));
  assert.ok(workflow.includes('cron: "23 1 * * 2-6"'));
});
