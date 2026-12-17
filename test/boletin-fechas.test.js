import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
// El mismo entorno fijo en este proceso: renderForTests importa scripts/boletin.js aquí.
import "./fixtures/boletin/entorno.mjs";

const base = () => ({
  cierre: { valor: 3.42, fecha: "2026-11-10", fuente: "BCRP" },
  markets: [], smvFacts: [], historiasTodas: [], historiasTop3: [],
  daily: null, forecast: null, bcrp: { series: {} },
  todayLima: "2026-11-11",
});

test("rango diario vigente se muestra con su central y su amplio", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "boletin-fechas-"));
  process.env.BOLETIN_PREVIEW_PATH = path.join(tmp, "preview.html");
  if (!process.argv.includes("--dry-run")) process.argv.push("--dry-run");
  const { renderForTests } = await import("../scripts/boletin.js");
  const facts = {
    ...base(),
    daily: {
      manana: { fecha_objetivo: "2026-11-11", p10: 3.401, p25: 3.411, p50: 3.42, p75: 3.429, p90: 3.439 },
      semana: { fecha_objetivo: "2026-11-18", p10: 3.381, p25: 3.401, p50: 3.42, p75: 3.441, p90: 3.461 },
    },
  };
  const { pagado } = renderForTests(facts, "miércoles, 11 de noviembre de 2026", { img: null });
  // Central de hoy (p25–p75) y central de la semana.
  assert.ok(pagado.includes("3.411"), "aparece 3.411 (p25 de hoy)");
  assert.ok(pagado.includes("3.429"), "aparece 3.429 (p75 de hoy)");
  assert.ok(pagado.includes("3.401"), "aparece 3.401 (p25 de la semana)");
  assert.ok(pagado.includes("3.441"), "aparece 3.441 (p75 de la semana)");
});

test("rango diario vencido no se muestra", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "boletin-fechas-"));
  process.env.BOLETIN_PREVIEW_PATH = path.join(tmp, "preview.html");
  if (!process.argv.includes("--dry-run")) process.argv.push("--dry-run");
  const { renderForTests } = await import("../scripts/boletin.js");
  const facts = {
    ...base(),
    daily: {
      manana: { fecha_objetivo: "2026-11-10", p10: 3.401, p25: 3.411, p50: 3.42, p75: 3.429, p90: 3.439 },
      semana: { fecha_objetivo: "2026-11-10", p10: 3.381, p25: 3.401, p50: 3.42, p75: 3.441, p90: 3.461 },
    },
  };
  const { pagado, gratis } = renderForTests(facts, "miércoles, 11 de noviembre de 2026", { img: null });
  for (const html of [pagado, gratis]) {
    assert.ok(!html.includes("3.411"), "no aparece 3.411");
    assert.ok(!html.includes("3.429"), "no aparece 3.429");
    assert.ok(!html.includes("3.441"), "no aparece 3.441");
    assert.ok(!html.includes("Rango probable"), "no aparece «Rango probable»");
  }
});

test("mercados con dos fechas muestran el rango de datos", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "boletin-fechas-"));
  process.env.BOLETIN_PREVIEW_PATH = path.join(tmp, "preview.html");
  if (!process.argv.includes("--dry-run")) process.argv.push("--dry-run");
  const { renderForTests } = await import("../scripts/boletin.js");
  const markets = [
    { name: "Cobre", unit: "US$", date: "2026-11-09", value: 4.9, change: 1.2, dec: 2 },
    { name: "Oro", unit: "US$", date: "2026-11-10", value: 3600, change: -0.5, dec: 2 },
  ];
  const { pagado } = renderForTests({ ...base(), markets }, "miércoles, 11 de noviembre de 2026", { img: null });
  assert.ok(pagado.includes("Datos del 9 nov al 10 nov."), "rango de fechas de mercados");
});

test("mercado con una sola fecha muestra «Datos al»", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "boletin-fechas-"));
  process.env.BOLETIN_PREVIEW_PATH = path.join(tmp, "preview.html");
  if (!process.argv.includes("--dry-run")) process.argv.push("--dry-run");
  const { renderForTests } = await import("../scripts/boletin.js");
  const markets = [
    { name: "Cobre", unit: "US$", date: "2026-11-09", value: 4.9, change: 1.2, dec: 2 },
  ];
  const { pagado } = renderForTests({ ...base(), markets }, "miércoles, 11 de noviembre de 2026", { img: null });
  assert.ok(pagado.includes("Datos al 9 nov."), "fecha única de mercados");
});

test("precio de empresa con fecha muestra «al 4 dic»", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "boletin-fechas-"));
  process.env.BOLETIN_PREVIEW_PATH = path.join(tmp, "preview.html");
  if (!process.argv.includes("--dry-run")) process.argv.push("--dry-run");
  const { renderForTests } = await import("../scripts/boletin.js");
  const cards = [{ name: "Alicorp", nemo: "ALICORC1", price: 8.5, currency: "S/", change: 0.5, priceDate: "2026-12-04", serie: [], forecast: null, smv: [], news: [] }];
  const { personal } = renderForTests(base(), "miércoles, 11 de noviembre de 2026", { img: null, cards });
  assert.ok(personal.includes("al 4 dic"), "fecha del precio");
});

test("precio de empresa sin fecha no muestra «al undefined» ni «al 4 dic»", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "boletin-fechas-"));
  process.env.BOLETIN_PREVIEW_PATH = path.join(tmp, "preview.html");
  if (!process.argv.includes("--dry-run")) process.argv.push("--dry-run");
  const { renderForTests } = await import("../scripts/boletin.js");
  const cards = [{ name: "Alicorp", nemo: "ALICORC1", price: 8.5, currency: "S/", change: 0.5, priceDate: null, serie: [], forecast: null, smv: [], news: [] }];
  const { personal } = renderForTests(base(), "miércoles, 11 de noviembre de 2026", { img: null, cards });
  assert.ok(personal.includes("S/ 8.50"), "muestra el precio");
  assert.ok(!personal.includes("al 4 dic"), "no muestra fecha");
  assert.ok(!personal.includes("al undefined"), "no muestra «al undefined»");
});

test("precio de empresa con fecha numérica no muestra una fecha basura", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "boletin-fechas-"));
  process.env.BOLETIN_PREVIEW_PATH = path.join(tmp, "preview.html");
  if (!process.argv.includes("--dry-run")) process.argv.push("--dry-run");
  const { renderForTests } = await import("../scripts/boletin.js");
  const cards = [{ name: "Alicorp", nemo: "ALICORC1", price: 8.5, currency: "S/", change: 0.5, priceDate: 1765000000, serie: [], forecast: null, smv: [], news: [] }];
  const { personal } = renderForTests(base(), "miércoles, 11 de noviembre de 2026", { img: null, cards });
  assert.ok(!personal.includes("al 1765"), "no muestra el timestamp como fecha");
});
