import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const yml = fs.readFileSync(path.join(ROOT, ".github/workflows/timesfm.yml"), "utf8");

// Each step of the job starts with "      - " at the same indentation.
const steps = yml.split(/^(?=      - )/m).filter((block) => block.startsWith("      - "));
const gateIndex = steps.findIndex((block) => /id:\s*hoy\b/.test(block));
const SKIP = "steps.hoy.outputs.saltar != 'true'";

test("timesfm.yml tiene la entrada manual forzar (boolean, false por defecto)", () => {
  assert.match(yml, /workflow_dispatch:\s*\n\s*inputs:\s*\n\s*forzar:\s*\n(?:\s+.*\n)*?\s+type:\s*boolean\s*\n\s+default:\s*false/);
});

test("el paso ¿Ya corrió hoy? consulta solo corridas exitosas y es el primero", () => {
  assert.ok(gateIndex >= 0, "existe el paso con id hoy");
  assert.equal(gateIndex, 0, "es el primer paso del job");
  assert.match(steps[gateIndex], /--status success/);
  assert.match(steps[gateIndex], /FORZAR: \$\{\{ inputs\.forzar \}\}/);
});

test("todos los pasos posteriores al de comprobación llevan la condición de salto", () => {
  const after = steps.slice(gateIndex + 1);
  assert.ok(after.length > 0);
  for (const block of after) {
    const name = (block.match(/- (?:name: )?(.+)/) || [])[1];
    assert.ok(block.includes(SKIP), `el paso "${name}" tiene la condición de salto`);
  }
});

test("el workflow conserva contents: write y añade actions: read", () => {
  assert.match(yml, /permissions:\s*\n\s*contents: write\s*\n\s*actions: read/);
});
