import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { rutaPermitida, validarDiff, motivoWorkflowSensible, scriptsDeWorkflowsConSecretos } from "../scripts/reparador.mjs";

// The auto-repair bot merges after npm test: it must not touch payments, plans, mail or secret-bearing workflows.
const aplicaOk = async () => {};
function diffArchivo(ruta, { añadir = [], nuevo = false } = {}) {
  let d = `diff --git a/${ruta} b/${ruta}\n`;
  d += nuevo ? "new file mode 100644\n--- /dev/null\n" : `--- a/${ruta}\n`;
  d += `+++ b/${ruta}\n@@ -1,3 +1,4 @@\n # ctx\n`;
  for (const l of añadir) d += `+${l}\n`;
  return d;
}

for (const ruta of ["api/stripe-webhook.js", "api/_lib/plans.js", "api/seguimiento.js", "api/interes.js", "api/_lib/email.js", "api/_lib/ratelimit.js"]) {
  test(`deniega ${ruta}`, () => assert.equal(rutaPermitida(ruta), false));
}

test("sigue permitiendo scripts y api no sensibles", () => {
  assert.equal(rutaPermitida("scripts/engine-daily.js"), true);
  assert.equal(rutaPermitida("api/news.js"), true);
});

test("no permite scripts ejecutados por workflows con secretos", () => {
  const tmpRaiz = fs.mkdtempSync(path.join(os.tmpdir(), "reparador-sec-"));
  fs.mkdirSync(path.join(tmpRaiz, ".github/workflows"), { recursive: true });
  fs.writeFileSync(path.join(tmpRaiz, ".github/workflows/con-secreto.yml"), "jobs:\n  a:\n    steps:\n      - env:\n          K: ${{ secrets.API_KEY }}\n      - run: node scripts/a.js\n");
  fs.writeFileSync(path.join(tmpRaiz, ".github/workflows/sin-secreto.yml"), "jobs:\n  b:\n    steps:\n      - run: node scripts/b.js\n");
  const denegados = scriptsDeWorkflowsConSecretos(tmpRaiz);
  assert.equal(denegados.has("scripts/a.js"), true);
  assert.equal(denegados.has("scripts/b.js"), false);
  assert.equal(denegados.has("scripts/lib/**"), true);

  assert.equal(rutaPermitida("scripts/fetch-news.js"), false);
  assert.equal(rutaPermitida("scripts/lib/algo.js"), false);
});

// A temporary repo root, so the test does not depend on the real workflows changing
const raiz = fs.mkdtempSync(path.join(os.tmpdir(), "reparador-wf-"));
fs.mkdirSync(path.join(raiz, ".github/workflows"), { recursive: true });
fs.writeFileSync(path.join(raiz, ".github/workflows/con-secreto.yml"), "jobs:\n  a:\n    steps:\n      - env:\n          K: ${{ secrets.API_KEY }}\n");
fs.writeFileSync(path.join(raiz, ".github/workflows/sin-secreto.yml"), "jobs:\n  a:\n    steps:\n      - run: node scripts/x.js\n");
const wf = (nombre, extra) => ({ ruta: `.github/workflows/${nombre}`, nuevo: false, seccion: diffArchivo(`.github/workflows/${nombre}`, extra), ...extra });

test("un workflow que usa secretos no se toca", () => {
  assert.match(motivoWorkflowSensible(wf("con-secreto.yml", { añadir: ["      - run: echo hola"] }), raiz), /secretos/);
});

test("un workflow sin secretos se puede reparar, pero sin añadir secretos ni permisos", () => {
  assert.equal(motivoWorkflowSensible(wf("sin-secreto.yml", { añadir: ["      - run: echo hola"] }), raiz), null);
  assert.match(motivoWorkflowSensible(wf("sin-secreto.yml", { añadir: ["          K: ${{ secrets.OTRA }}"] }), raiz), /secretos o permisos/);
  assert.match(motivoWorkflowSensible(wf("sin-secreto.yml", { añadir: ["permissions:", "  contents: write"] }), raiz), /secretos o permisos/);
});

test("no crea workflows nuevos", async () => {
  const diff = diffArchivo(".github/workflows/nuevo.yml", { nuevo: true, añadir: ["on: push"] });
  assert.match(await validarDiff(diff, { comprobarAplica: aplicaOk }), /crear workflows/);
});
