// Guarda el workflow del boletín: los modos que no son "send" nunca deben
// llegar a scripts/boletin.js sin --dry-run, y no quedan flags fantasma.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const yml = readFileSync(join(here, "..", ".github", "workflows", "boletin.yml"), "utf8");

const runLine = yml
  .split("\n")
  .find((l) => l.trim().startsWith("run: node scripts/boletin.js"));

test("el workflow del boletín tiene la línea run de boletin.js", () => {
  assert.ok(runLine, "no se encontró la línea run: node scripts/boletin.js");
});

test("no quedan flags fantasma --list-models ni --probe", () => {
  assert.ok(!yml.includes("--list-models"), "aparece --list-models");
  assert.ok(!yml.includes("--probe"), "aparece --probe");
});

test("cualquier modo distinto de send pasa --dry-run", () => {
  assert.ok(
    runLine.includes('$([ "$MODE" != "send" ] && echo --dry-run)'),
    "la línea run no fuerza --dry-run para modos distintos de send",
  );
});
