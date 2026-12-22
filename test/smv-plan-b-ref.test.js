import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = path.join(ROOT, "scripts/smv-plan-b.sh");

const GIT_ENV = {
  GIT_AUTHOR_NAME: "test",
  GIT_AUTHOR_EMAIL: "test@example.invalid",
  GIT_COMMITTER_NAME: "test",
  GIT_COMMITTER_EMAIL: "test@example.invalid",
};

function git(cwd, ...args) {
  return execFileSync("git", args, { cwd, env: { ...process.env, ...GIT_ENV }, stdio: ["ignore", "pipe", "pipe"] })
    .toString()
    .trim();
}

// Script de descarga falso: imprime el formato que parsea smv-plan-b.sh
function fetchFalso(linea) {
  return `console.log(${JSON.stringify(linea)});\n`;
}

const LINEA_ETIQUETADA = "SMV: 3/3 valores consultados, 5 filas guardadas";
const LINEA_MAIN = "SMV: 1/3 valores consultados, 2 filas guardadas (main)";

// Remoto bare + repo de trabajo con v-planb-1 y un commit posterior en main; luego un clon REPO
function prepararRepos(tmp) {
  const remoto = path.join(tmp, "remoto.git");
  const trabajo = path.join(tmp, "trabajo");
  const repo = path.join(tmp, "repo");
  git(tmp, "init", "-q", "--bare", "-b", "main", remoto);
  git(tmp, "init", "-q", "-b", "main", trabajo);
  fs.mkdirSync(path.join(trabajo, "scripts"));
  const fetch = path.join(trabajo, "scripts/fetch-smv-precios.js");
  fs.writeFileSync(fetch, fetchFalso(LINEA_ETIQUETADA));
  git(trabajo, "add", "scripts/fetch-smv-precios.js");
  git(trabajo, "commit", "-q", "-m", "fetch etiquetado");
  git(trabajo, "tag", "v-planb-1");
  fs.writeFileSync(fetch, fetchFalso(LINEA_MAIN));
  git(trabajo, "commit", "-q", "-am", "fetch cambiado en main");
  git(trabajo, "remote", "add", "origin", remoto);
  git(trabajo, "push", "-q", "origin", "main", "v-planb-1");
  git(tmp, "clone", "-q", remoto, repo);
  fs.writeFileSync(path.join(repo, ".env"), "SYNC_SECRET=prueba\n");
  return { repo };
}

// gh falso: `run list` responde "nada"; `workflow run` registra sus argumentos en GH_LOG
function ghFalso(tmp) {
  const bin = path.join(tmp, "bin");
  fs.mkdirSync(bin);
  const gh = path.join(bin, "gh");
  fs.writeFileSync(
    gh,
    `#!/usr/bin/env bash
if [ "$1" = run ] && [ "$2" = list ]; then echo nada; exit 0; fi
if [ "$1" = workflow ] && [ "$2" = run ]; then printf '%s\\n' "$*" >> "$GH_LOG"; exit 0; fi
exit 1
`,
  );
  fs.chmodSync(gh, 0o755);
  return bin;
}

function ejecutar(tmp, repo, extra) {
  const home = path.join(tmp, "home");
  fs.mkdirSync(home, { recursive: true });
  const bin = ghFalso(tmp);
  return spawnSync("bash", [SCRIPT], {
    encoding: "utf8",
    env: {
      PATH: `${bin}:${process.env.PATH}`,
      HOME: home,
      REPO: repo,
      GH_LOG: path.join(tmp, "gh.log"),
      PLANB_SECO: "1",
      PLANB_FORZAR: "1",
      ...extra,
    },
  });
}

function leerLog(tmp) {
  const log = path.join(tmp, "home/.local/state/smv-plan-b.log");
  return fs.existsSync(log) ? fs.readFileSync(log, "utf8") : "";
}

function conTmp(prefijo, fn) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), prefijo));
  try {
    fn(tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

test("smv-plan-b.sh pasa bash -n", () => {
  execFileSync("bash", ["-n", SCRIPT]);
});

test("con PLANB_REF ejecuta la versión etiquetada y no la de main", () => {
  conTmp("planb-ref-", (tmp) => {
    const { repo } = prepararRepos(tmp);
    const r = ejecutar(tmp, repo, { PLANB_REF: "v-planb-1" });
    assert.equal(r.status, 0, r.stderr + r.stdout);
    const log = leerLog(tmp);
    assert.match(log, /PLANB_REF=v-planb-1 sha=[0-9a-f]{7}/);
    assert.match(log, /descarga ok: valores=3\/3 filas=5/);
    assert.doesNotMatch(log, /filas=2/);
    assert.doesNotMatch(r.stdout, /\(main\)/);
  });
});

test("con PLANB_REF no hace git pull sobre el clon principal", () => {
  conTmp("planb-nopull-", (tmp) => {
    const { repo } = prepararRepos(tmp);
    // Clon un commit por detrás de origin/main: un git pull lo movería, PLANB_REF no debe
    git(repo, "reset", "-q", "--hard", "HEAD~1");
    const antes = git(repo, "rev-parse", "HEAD");
    const r = ejecutar(tmp, repo, { PLANB_REF: "v-planb-1" });
    assert.equal(r.status, 0, r.stderr + r.stdout);
    assert.equal(git(repo, "rev-parse", "HEAD"), antes);
    assert.doesNotMatch(leerLog(tmp), /aviso: sin PLANB_REF/);
  });
});

test("con PLANB_REF inexistente sale con código 1 y lo registra", () => {
  conTmp("planb-noexiste-", (tmp) => {
    const { repo } = prepararRepos(tmp);
    const r = ejecutar(tmp, repo, { PLANB_REF: "no-existe-planb" });
    assert.equal(r.status, 1);
    assert.match(leerLog(tmp), /error: PLANB_REF no existe/);
    assert.equal(fs.existsSync(path.join(tmp, "gh.log")), false);
  });
});

test("sin PLANB_REF ejecuta main y avisa de que no está fijado", () => {
  conTmp("planb-main-", (tmp) => {
    const { repo } = prepararRepos(tmp);
    const r = ejecutar(tmp, repo, {});
    assert.equal(r.status, 0, r.stderr + r.stdout);
    const log = leerLog(tmp);
    assert.match(log, /aviso: sin PLANB_REF, ejecuto main sin fijar/);
    assert.match(log, /descarga ok: valores=1\/3 filas=2/);
  });
});
