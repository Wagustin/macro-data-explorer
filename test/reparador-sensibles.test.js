import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { rutaPermitida, validarDiff, motivoWorkflowSensible, scriptsDeWorkflowsConSecretos, modulosProtegidos } from "../scripts/reparador.mjs";

// The auto-repair bot only opens PRs (a human merges them). It must still never touch payments, plans, mail or secret-bearing workflows.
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

test("deniega scripts y api que no están en la lista cerrada (engine-daily.js, api/news.js)", () => {
  assert.equal(rutaPermitida("scripts/engine-daily.js"), false);
  assert.equal(rutaPermitida("api/news.js"), false);
});

test("el cierre de módulos protegidos sigue imports relativos (estáticos, export from, dinámicos)", () => {
  const tmpRaiz = fs.mkdtempSync(path.join(os.tmpdir(), "reparador-cierre-"));
  fs.mkdirSync(path.join(tmpRaiz, ".github/workflows"), { recursive: true });
  fs.mkdirSync(path.join(tmpRaiz, "scripts/c"), { recursive: true });
  fs.writeFileSync(path.join(tmpRaiz, ".github/workflows/con-secreto.yml"), "jobs:\n  a:\n    steps:\n      - env:\n          K: ${{ secrets.API_KEY }}\n      - run: node scripts/a.js\n");
  fs.writeFileSync(path.join(tmpRaiz, "scripts/a.js"), 'import { x } from "./b.js";\nexport { z } from "./e.js";\n');
  fs.writeFileSync(path.join(tmpRaiz, "scripts/b.js"), 'const m = await import("./c/d.mjs");\nexport const x = 1;\n');
  fs.writeFileSync(path.join(tmpRaiz, "scripts/c/d.mjs"), "export const d = 1;\n");
  fs.writeFileSync(path.join(tmpRaiz, "scripts/e.js"), "export const z = 1;\n");
  fs.writeFileSync(path.join(tmpRaiz, "scripts/suelto.js"), "export const s = 1;\n");

  const protegidos = modulosProtegidos(tmpRaiz);
  for (const r of ["scripts/a.js", "scripts/b.js", "scripts/c/d.mjs", "scripts/e.js"]) {
    assert.equal(protegidos.has(r), true, r);
  }
  assert.equal(protegidos.has("scripts/suelto.js"), false);
  assert.equal(protegidos.has("scripts/lib/**"), true);
});

test("un workflow en raíz temporal es reparable solo si existe y no usa secretos", () => {
  const tmpRaiz = fs.mkdtempSync(path.join(os.tmpdir(), "reparador-wfp-"));
  fs.mkdirSync(path.join(tmpRaiz, ".github/workflows"), { recursive: true });
  fs.writeFileSync(path.join(tmpRaiz, ".github/workflows/con-secreto.yml"), "K: ${{ secrets.API_KEY }}\n");
  fs.writeFileSync(path.join(tmpRaiz, ".github/workflows/sin-secreto.yml"), "jobs: {}\n");
  assert.equal(rutaPermitida(".github/workflows/sin-secreto.yml", tmpRaiz), true);
  assert.equal(rutaPermitida(".github/workflows/con-secreto.yml", tmpRaiz), false);
  assert.equal(rutaPermitida(".github/workflows/no-existe.yml", tmpRaiz), false);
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
  // La lista cerrada rechaza primero (el archivo no existe); el mensaje exacto depende de la barrera que salte antes.
  assert.match(await validarDiff(diff, { comprobarAplica: aplicaOk }), /crear workflows|Ruta no permitida/);
});

test("permite las lecturas del boletín, no el envío ni la cadena de modelos", () => {
  for (const r of ["scripts/dolar-lectura.js", "scripts/empresa-lectura.js"]) assert.equal(rutaPermitida(r), true, r);
  for (const r of ["scripts/boletin.js", "scripts/llm.js", "scripts/lib/boletin-envio.js"]) assert.equal(rutaPermitida(r), false, r);
});
