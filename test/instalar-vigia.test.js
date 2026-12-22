import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = path.join(ROOT, "scripts/instalar-vigia.sh");
const REPO = "repos/Wagustin/macro-data-explorer";
const SHA_COMMIT = "a".repeat(40);
const SHA_TAG_OBJ = "b".repeat(40);
const SHA_TARGET = "c".repeat(40);

// gh falso: sirve refs, objetos de tag y contenidos desde FAKE_GH_DIR
// FAKE_GH_DIR/refs/<etiqueta>.json, FAKE_GH_DIR/objs/<sha>.json, FAKE_GH_DIR/<etiqueta>/<archivo>
function ghFalso(dir) {
  const gh = path.join(dir, "gh");
  fs.writeFileSync(
    gh,
    `#!/usr/bin/env bash
F="$FAKE_GH_DIR"
if [ "$1" != api ]; then exit 2; fi
case "$2" in
  ${REPO}/git/ref/tags/*)
    t="\${2##*/}"; [ -f "$F/refs/$t.json" ] && cat "$F/refs/$t.json" && exit 0; echo "Not Found" >&2; exit 1 ;;
  ${REPO}/git/tags/*)
    s="\${2##*/}"; [ -f "$F/objs/$s.json" ] && cat "$F/objs/$s.json" && exit 0; exit 1 ;;
  ${REPO}/contents/scripts/*)
    p="\${2#${REPO}/contents/scripts/}"; f="\${p%%\\?*}"; e="\${p##*ref=}"
    [ -f "$F/$e/$f" ] && cat "$F/$e/$f" && exit 0; echo "Not Found" >&2; exit 1 ;;
esac
exit 2
`,
  );
  fs.chmodSync(gh, 0o755);
  return gh;
}

const VIGIA_OK = "export const version = 'nueva';\n";
const NIM_OK = "export const decide = () => 'ok';\n";

// Entorno: directorio de gh falso con una etiqueta válida (commit directo) y otra anotada
function entorno(tmp, { etiquetas = {} } = {}) {
  const fake = path.join(tmp, "fake");
  fs.mkdirSync(path.join(fake, "refs"), { recursive: true });
  fs.mkdirSync(path.join(fake, "objs"), { recursive: true });
  fs.writeFileSync(path.join(fake, "refs/vigia-2026-12-22.json"), JSON.stringify({ object: { type: "commit", sha: SHA_COMMIT } }));
  fs.writeFileSync(path.join(fake, "refs/vigia-anotada.json"), JSON.stringify({ object: { type: "tag", sha: SHA_TAG_OBJ } }));
  fs.writeFileSync(path.join(fake, "objs", `${SHA_TAG_OBJ}.json`), JSON.stringify({ object: { type: "commit", sha: SHA_TARGET } }));
  for (const [nombre, archivos] of Object.entries(etiquetas)) {
    fs.mkdirSync(path.join(fake, nombre), { recursive: true });
    for (const [f, c] of Object.entries(archivos)) fs.writeFileSync(path.join(fake, nombre, f), c);
  }
  return { gh: ghFalso(tmp), fake };
}

function instalar(tmp, env, etiqueta, destino) {
  return spawnSync("bash", [SCRIPT, etiqueta, destino], {
    encoding: "utf8",
    env: { PATH: process.env.PATH, HOME: tmp, GH: env.gh, FAKE_GH_DIR: env.fake },
  });
}

function conTmp(fn) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "instalar-vigia-"));
  try {
    fn(tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

test("scripts/instalar-vigia.sh pasa bash -n", () => {
  const r = spawnSync("bash", ["-n", SCRIPT], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
});

test("instala los dos archivos de la etiqueta, escribe VERSION y deja la carpeta en 700", () => {
  conTmp((tmp) => {
    const env = entorno(tmp, { etiquetas: { "vigia-2026-12-22": { "vigia.mjs": VIGIA_OK, "nim-decision.mjs": NIM_OK } } });
    const destino = path.join(tmp, "perdata-vigia");
    const r = instalar(tmp, env, "vigia-2026-12-22", destino);
    assert.equal(r.status, 0, r.stderr + r.stdout);
    assert.equal(fs.readFileSync(path.join(destino, "vigia.mjs"), "utf8"), VIGIA_OK);
    assert.equal(fs.readFileSync(path.join(destino, "nim-decision.mjs"), "utf8"), NIM_OK);
    assert.equal(fs.readFileSync(path.join(destino, "VERSION"), "utf8"), `vigia-2026-12-22 ${SHA_COMMIT}\n`);
    assert.equal(fs.statSync(destino).mode & 0o777, 0o700);
    assert.equal(fs.readdirSync(destino).some((f) => f.startsWith(".")), false, "quedan temporales");
  });
});

test("una reinstalación guarda la versión anterior en anterior/ y usa el SHA de una etiqueta anotada", () => {
  conTmp((tmp) => {
    const env = entorno(tmp, {
      etiquetas: {
        "vigia-2026-12-22": { "vigia.mjs": VIGIA_OK, "nim-decision.mjs": NIM_OK },
        "vigia-anotada": { "vigia.mjs": VIGIA_OK, "nim-decision.mjs": NIM_OK },
      },
    });
    const destino = path.join(tmp, "perdata-vigia");
    fs.mkdirSync(destino, { mode: 0o700 });
    fs.writeFileSync(path.join(destino, "vigia.mjs"), "export const version = 'vieja';\n");
    fs.writeFileSync(path.join(destino, "nim-decision.mjs"), NIM_OK);
    const r = instalar(tmp, env, "vigia-anotada", destino);
    assert.equal(r.status, 0, r.stderr + r.stdout);
    assert.equal(fs.readFileSync(path.join(destino, "anterior/vigia.mjs"), "utf8"), "export const version = 'vieja';\n");
    assert.equal(fs.readFileSync(path.join(destino, "VERSION"), "utf8"), `vigia-anotada ${SHA_TARGET}\n`);
  });
});

test("una etiqueta inexistente sale con código 1 y no toca el destino", () => {
  conTmp((tmp) => {
    const env = entorno(tmp, {});
    const destino = path.join(tmp, "perdata-vigia");
    const r = instalar(tmp, env, "vigia-no-existe", destino);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /no existe/);
    assert.equal(fs.existsSync(destino), false);
  });
});

test("un archivo con error de sintaxis sale con código 1 y deja el destino intacto", () => {
  conTmp((tmp) => {
    const env = entorno(tmp, {
      etiquetas: { "vigia-2026-12-22": { "vigia.mjs": "export const roto = ;\n", "nim-decision.mjs": NIM_OK } },
    });
    const destino = path.join(tmp, "perdata-vigia");
    fs.mkdirSync(destino, { mode: 0o700 });
    fs.writeFileSync(path.join(destino, "vigia.mjs"), VIGIA_OK);
    fs.writeFileSync(path.join(destino, "nim-decision.mjs"), NIM_OK);
    const r = instalar(tmp, env, "vigia-2026-12-22", destino);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /sintaxis/);
    assert.equal(fs.readFileSync(path.join(destino, "vigia.mjs"), "utf8"), VIGIA_OK);
    assert.equal(fs.existsSync(path.join(destino, "anterior")), false);
    assert.equal(fs.existsSync(path.join(destino, "VERSION")), false);
  });
});

test("sin etiqueta muestra el uso y sale con código 1", () => {
  conTmp((tmp) => {
    const env = entorno(tmp, {});
    const r = spawnSync("bash", [SCRIPT], { encoding: "utf8", env: { PATH: process.env.PATH, HOME: tmp, GH: env.gh, FAKE_GH_DIR: env.fake } });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /uso:/);
  });
});
