import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { commitDeCodigo, esRutaGenerada, esperarCi, evaluarCi } from "../scripts/deploy-gate.mjs";
import { anotacion, buscarDestino, elegirDestino } from "../scripts/rollback-target.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const leer = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

test("rutas generadas: data, fichas, notas, páginas regeneradas y el interruptor; el código no", () => {
  for (const r of ["data/noticias.json", "empresa/BVN/index.html", "semana/2026-12-18/index.html", "dolar.html", "empresas.html", "sitemap.xml", ".deploy-freeze"]) {
    assert.equal(esRutaGenerada(r), true, r);
  }
  for (const r of ["worker.js", "api/status.js", "index.html", "scripts/boletin.js", ".github/workflows/deploy.yml", "dataset.js", "empresas.html.bak"]) {
    assert.equal(esRutaGenerada(r), false, r);
  }
});

test("commitDeCodigo salta los commits de datos y encuentra el último con código", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gate-"));
  const git = (args) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  git(["init", "-q", "-b", "main"]);
  git(["config", "user.email", "t@example.com"]);
  git(["config", "user.name", "t"]);
  const commit = (archivo, msg) => {
    fs.mkdirSync(path.dirname(path.join(dir, archivo)), { recursive: true });
    fs.writeFileSync(path.join(dir, archivo), `${msg}\n`);
    git(["add", archivo]);
    git(["commit", "-q", "-m", msg]);
    return git(["rev-parse", "HEAD"]).trim();
  };
  try {
    commit("worker.js", "c1");
    const codigo = commit("api/status.js", "c2");
    commit("data/noticias.json", "d1");
    commit("empresa/BVN/index.html", "d2");
    const ultimo = commit("dolar.html", "d3");
    assert.equal(commitDeCodigo(ultimo, git), codigo);
    const conCodigo = commit("scripts/x.js", "c3");
    commit(".deploy-freeze", "freeze");
    assert.equal(commitDeCodigo(git(["rev-parse", "HEAD"]).trim(), git), conCodigo);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("evaluarCi: manda la corrida más reciente", () => {
  assert.equal(evaluarCi([]).estado, "sin_ci");
  assert.equal(evaluarCi([{ status: "completed", conclusion: "success", created_at: "2026-12-22T10:00:00Z" }]).estado, "ok");
  assert.equal(evaluarCi([{ status: "completed", conclusion: "failure", created_at: "2026-12-22T10:00:00Z" }]).estado, "fallo");
  assert.equal(evaluarCi([{ status: "in_progress", conclusion: null, created_at: "2026-12-22T10:00:00Z" }]).estado, "esperar");
  assert.equal(evaluarCi([
    { status: "completed", conclusion: "failure", created_at: "2026-12-22T10:00:00Z" },
    { status: "completed", conclusion: "success", created_at: "2026-12-22T10:30:00Z" },
  ]).estado, "ok");
  assert.equal(evaluarCi([{ status: "completed", conclusion: "cancelled", created_at: "2026-12-22T10:00:00Z" }]).estado, "fallo");
});

test("esperarCi espera mientras el CI corre y devuelve el veredicto final", async () => {
  const respuestas = [
    [{ status: "queued", created_at: "a" }],
    [{ status: "in_progress", created_at: "a" }],
    [{ status: "completed", conclusion: "success", created_at: "a" }],
  ];
  let esperas = 0;
  const v = await esperarCi("a".repeat(40), { listarRuns: async () => respuestas.shift(), esperar: async () => { esperas++; } });
  assert.equal(v.estado, "ok");
  assert.equal(esperas, 2);
});

test("esperarCi: sin corrida tras dos intentos bloquea; CI eterno agota el tiempo", async () => {
  let llamadas = 0;
  const sin = await esperarCi("a".repeat(40), { listarRuns: async () => { llamadas++; return []; }, esperar: async () => {} });
  assert.equal(sin.estado, "sin_ci");
  assert.equal(llamadas, 3);
  const eterno = await esperarCi("a".repeat(40), { listarRuns: async () => [{ status: "in_progress", created_at: "a" }], esperar: async () => {}, maxIntentos: 4 });
  assert.equal(eterno.estado, "tiempo_agotado");
});

const version = (id, number, msg) => ({ id, number, annotations: msg ? { "workers/message": msg } : {} });

test("anotacion lee el SHA y el commit de código del mensaje de deploy.yml", () => {
  assert.deepEqual(anotacion(version("v", 1, "deploy 1ed8c35a0000 code 67033d900140")), { sha: "1ed8c35a0000", code: "67033d900140" });
  assert.equal(anotacion(version("v", 1, "vigia: PAGINA_CAIDA")), null);
  assert.equal(anotacion(version("v", 1)), null);
});

test("elegirDestino salta las versiones con el mismo código y vuelve a la última con código distinto", () => {
  const versiones = [
    version("v1", 1, "deploy aaaa00000001 code c0de00000001"),
    version("v2", 2, "deploy aaaa00000002 code c0de00000002"),
    version("v3", 3, "deploy aaaa00000003 code c0de00000002"),
    version("v4", 4, "deploy aaaa00000004 code c0de00000003"),
    version("v5", 5, "deploy aaaa00000005 code c0de00000003"),
    version("v6", 6, "deploy aaaa00000006 code c0de00000003"),
  ];
  assert.equal(elegirDestino({ versiones, actualId: "v6" }).destino, "v3");
  // Si la activa ya es una vuelta atrás (v3), el siguiente retroceso va a v1.
  assert.equal(elegirDestino({ versiones, actualId: "v3" }).destino, "v1");
  assert.equal(elegirDestino({ versiones, actualId: "v1" }).destino, null);
});

test("elegirDestino sin etiquetas devuelve null para usar la versión anterior de siempre", () => {
  const versiones = [version("v1", 1), version("v2", 2, "deploy aaaa00000002 code c0de00000002"), version("v3", 3)];
  assert.equal(elegirDestino({ versiones, actualId: "v3" }).destino, null);
  assert.equal(elegirDestino({ versiones, actualId: "otra" }).destino, null);
  // Versiones antiguas sin etiqueta no sirven de destino.
  assert.equal(elegirDestino({ versiones, actualId: "v2" }).destino, null);
});

test("buscarDestino usa el despliegue activo y pagina las versiones (API de Cloudflare simulada)", async () => {
  const pedidas = [];
  const items = Array.from({ length: 100 }, (_, i) => version(`p1-${i}`, 200 - i, `deploy aaaa${String(i).padStart(8, "0")} code c0de00000009`));
  const fetchImpl = async (url, opts) => {
    pedidas.push(url);
    assert.equal(opts.headers.Authorization, "Bearer token-de-prueba");
    if (url.includes("/deployments")) return Response.json({ success: true, result: { deployments: [{ versions: [{ version_id: "p1-0", percentage: 100 }] }] } });
    if (url.endsWith("&page=1")) return Response.json({ success: true, result: { items } });
    return Response.json({ success: true, result: { items: [version("viejo", 50, "deploy bbbb00000001 code c0de00000001")] } });
  };
  const r = await buscarDestino({ token: "token-de-prueba", cuenta: "cuenta", fetchImpl });
  assert.equal(r.destino, "viejo");
  assert.equal(pedidas.filter((u) => u.includes("/versions")).length, 2);
  assert.ok(pedidas.every((u) => u.startsWith("https://api.cloudflare.com/client/v4/accounts/cuenta/workers/scripts/perdata-cf/")));
});

test("deploy.yml: congelado, puerta de CI antes de wrangler y versión etiquetada con el SHA", () => {
  const y = leer(".github/workflows/deploy.yml");
  const iCongelado = y.indexOf("id: congelado");
  const iPuerta = y.indexOf("node scripts/deploy-gate.mjs");
  const iDeploy = y.indexOf("deploy --tag");
  assert.ok(iCongelado > 0 && iPuerta > iCongelado && iDeploy > iPuerta, "orden: congelado, puerta, deploy");
  assert.match(y, /-f \.deploy-freeze/);
  assert.match(y, /vars\.DEPLOY_FREEZE/);
  assert.match(y, /ignorar_congelado:\s*\n(?:.*\n)*?\s*type: boolean\s*\n\s*default: false/);
  assert.match(y, /actions: read/);
  assert.match(y, /--message "deploy \$\{SHA:0:12\} code \$\{CODE:0:12\}"/);
  assert.doesNotMatch(y, /npx wrangler deploy/, "wrangler fijado por versión");
  for (const paso of ["name: Instalar dependencias", "name: Exigir CI verde", "name: Desplegar el Worker", "name: Smoke test"]) {
    const bloque = y.slice(y.indexOf(paso));
    assert.match(bloque.slice(0, 200), /steps\.congelado\.outputs\.si == '0'/, paso);
  }
  assert.ok(anotacion(version("v", 1, "deploy 1234567890ab code abcdef123456")), "el mensaje es el que lee rollback-target.mjs");
});

test("rollback.yml: comparte grupo con deploy, elige destino etiquetado y congela tras volver", () => {
  const y = leer(".github/workflows/rollback.yml");
  assert.match(y, /concurrency:\s*\n\s*group:\s*deploy\s*\n\s*cancel-in-progress:\s*false/);
  assert.match(y, /contents: write/);
  assert.match(y, /node scripts\/rollback-target\.mjs/);
  assert.match(y, /rollback "\$DESTINO"/);
  assert.match(y, /congelar:\s*\n(?:.*\n)*?\s*default: true/);
  assert.match(y, /if: steps\.rollback\.outcome == 'success' && inputs\.congelar/);
  assert.match(y, /> \.deploy-freeze/);
  assert.match(y, /pull -q --rebase origin main/);
  assert.match(y, /inputs:\s*\n\s*motivo:/, "el vigía lo lanza con -f motivo=<código>");
  assert.doesNotMatch(y, /npx wrangler rollback/, "wrangler fijado por versión");
  assert.equal(fs.existsSync(path.join(ROOT, ".deploy-freeze")), false, "main no debe quedar congelado por accidente");
});
