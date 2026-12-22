import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readWorkflow(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function extractWorkflowName(yamlText) {
  const match = yamlText.match(/^name:\s*(.+)$/m);
  return match ? match[1].trim() : null;
}

test("deploy.yml falla si falta CLOUDFLARE_API_TOKEN, corre todos los días y conserva concurrency", () => {
  const deployYml = readWorkflow(".github/workflows/deploy.yml");

  // Solo el paso del token: el de congelado termina con exit 0 a propósito (congelar no es un fallo).
  const pasoToken = deployYml.slice(deployYml.indexOf('if [ -z "$CF_TOKEN" ]; then'), deployYml.indexOf("- uses: actions/setup-node"));
  assert.match(pasoToken, /if \[ -z "\$CF_TOKEN" \]; then[\s\S]*?exit 1/);
  assert.doesNotMatch(pasoToken, /exit 0/);
  assert.ok(deployYml.includes('cron: "30 23 * * *"'));
  assert.match(deployYml, /concurrency:\s*\n\s*group:\s*deploy\s*\n\s*cancel-in-progress:\s*false/);
});

test("deploy.yml workflow_run coincide exactamente con el campo name: de cada workflow referenciado", () => {
  const deployYml = readWorkflow(".github/workflows/deploy.yml");
  const expectedFiles = [
    ".github/workflows/official-data.yml",
    ".github/workflows/smv-precios.yml",
    ".github/workflows/boletin.yml",
    ".github/workflows/news.yml",
    ".github/workflows/smv.yml",
  ];

  const wfSectionMatch = deployYml.match(/workflows:\s*\n((?:\s*-\s*.+\n)+)/);
  assert.ok(wfSectionMatch, "deploy.yml debe definir workflow_run.workflows");
  const referencedNames = wfSectionMatch[1]
    .split("\n")
    .map((line) => line.replace(/^\s*-\s*/, "").trim())
    .filter(Boolean);

  const actualNames = expectedFiles.map((file) => {
    const name = extractWorkflowName(readWorkflow(file));
    assert.ok(name, `${file} debe definir name:`);
    return name;
  });

  assert.deepEqual(referencedNames, actualNames);
});
