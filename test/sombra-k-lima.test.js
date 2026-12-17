import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { K, K_SOMBRA_LIMA, blendEngine } from "../api/_lib/engine.js";
import params from "../api/_lib/engine-params.json" with { type: "json" };
import { documentoSombra, filasSombra, sombraActiva, HORIZONTES_SOMBRA } from "../scripts/lib/sombra-k-lima.js";

function points(price) {
  return Array.from({ length: 48 }, (_, i) => ({
    date: `2025-${String(i + 1).padStart(2, "0")}-01`,
    p10: price * 0.7, p25: price * 0.85, p50: price, p75: price * 1.15, p90: price * 1.3,
  }));
}

test("K conserva el valor por defecto y admite la tabla sombra", () => {
  assert.equal(K(12, "X.LM"), 1.34);
  assert.equal(K(1, "X.LM", K_SOMBRA_LIMA), 0.56);
  assert.equal(K(12, "X.LM", K_SOMBRA_LIMA), 1.82);
  assert.ok(Math.abs(K(2, "X.LM", K_SOMBRA_LIMA) - 0.815) < 1e-12);
});

test("kTable de producción reproduce el resultado publicado", () => {
  const model = points(100); model.last_close = 95;
  const tf = points(110);
  assert.deepEqual(blendEngine(model, points(100), 48, { timesfmPath: tf, symbol: "X.LM" }),
    blendEngine(model, points(100), 48, { timesfmPath: tf, symbol: "X.LM", kTable: params.K.lima }));
});

test("filas sombra compara bandas Lima y omite otros símbolos", () => {
  const model = points(100); model.last_close = 95;
  const tf = points(100);
  const rows = filasSombra("X.LM", model, points(100), tf);
  assert.equal(rows.length, 7);
  assert.deepEqual(rows.map((r) => r.horizon), HORIZONTES_SOMBRA);
  assert.ok(rows.every((r) => r.p50 === 95));
  for (const row of rows) {
    const widthPub = row.p90_publicado - row.p10_publicado;
    const widthSombra = row.p90_sombra - row.p10_sombra;
    if (row.horizon === 1) assert.ok(widthSombra < widthPub);
    if (row.horizon >= 12) assert.ok(widthSombra > widthPub);
  }
  assert.deepEqual(filasSombra("SPY", model, points(100), tf), []);
  assert.equal(documentoSombra(rows, "fixed").generado, "fixed");
});

test("interruptor de sombra requiere exactamente 1", () => {
  for (const value of [undefined, "0", "true"]) assert.equal(sombraActiva({ ENGINE_SOMBRA_K_LIMA: value }), false);
  assert.equal(sombraActiva({ ENGINE_SOMBRA_K_LIMA: "1" }), true);
});

test("la tabla sombra coincide con la propuesta y no decrece", () => {
  const proposal = JSON.parse(readFileSync(new URL("../research/gpu/resultados/propuesta-k-lima.json", import.meta.url), "utf8"));
  assert.deepEqual(K_SOMBRA_LIMA, proposal.K_lima_propuesto);
  const vals = Object.values(K_SOMBRA_LIMA);
  for (let i = 1; i < vals.length; i++) assert.ok(vals[i] >= vals[i - 1]);
});
