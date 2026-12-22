import test, { mock } from "node:test";
import assert from "node:assert/strict";

// /api/status: memo de 45 s en el módulo y caché del borde en el Worker. Todas las fuentes externas van por fetch mockeado.
const { default: handler, obtenerEstado, _resetStatusCache } = await import("../api/status.js");
const worker = (await import("../worker.js")).default;

const originalFetch = globalThis.fetch;
const originalCaches = globalThis.caches;
let llamadasFetch = 0;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
}

function response() {
  return {
    statusCode: 200,
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    getHeader(name) { return this.headers[name]; },
    status(code) { this.statusCode = code; return this; },
    end(body) { this.body = body; },
  };
}

function fetchContado() {
  globalThis.fetch = async () => {
    llamadasFetch += 1;
    return json({});
  };
}

async function llamarHandler() {
  const res = response();
  await handler({ method: "GET", url: "/api/status", headers: { host: "perdata.site", "cf-connecting-ip": "203.0.113.7" } }, res);
  return JSON.parse(res.body);
}

test.beforeEach(() => {
  _resetStatusCache();
  llamadasFetch = 0;
  fetchContado();
});

test.afterEach(() => {
  mock.timers.reset();
  globalThis.fetch = originalFetch;
  if (originalCaches === undefined) delete globalThis.caches;
  else globalThis.caches = originalCaches;
});

test("dos peticiones seguidas hacen una sola ronda de subpeticiones", async () => {
  const primera = await llamarHandler();
  const rondaUnica = llamadasFetch;
  assert.ok(rondaUnica > 0, "la primera petición sí consulta las fuentes");
  const segunda = await llamarHandler();
  assert.equal(llamadasFetch, rondaUnica);
  assert.equal(segunda.now, primera.now);
});

test("pasados 46 s desde el cálculo se vuelve a consultar", async () => {
  mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-22T10:00:00Z") });
  await llamarHandler();
  const rondaUnica = llamadasFetch;
  mock.timers.tick(44000);
  await llamarHandler();
  assert.equal(llamadasFetch, rondaUnica, "a los 44 s todavía sirve la memo");
  mock.timers.tick(2000);
  await llamarHandler();
  assert.equal(llamadasFetch, rondaUnica * 2, "a los 46 s recalcula");
});

test("peticiones concurrentes comparten el mismo cálculo", async () => {
  await Promise.all([llamarHandler(), llamarHandler(), llamarHandler()]);
  const rondaUnica = llamadasFetch;
  _resetStatusCache();
  llamadasFetch = 0;
  await llamarHandler();
  assert.equal(rondaUnica, llamadasFetch, "tres concurrentes cuestan lo mismo que una");
});

test("un cálculo fallido no queda cacheado", async () => {
  let intentos = 0;
  const calcular = async () => {
    intentos += 1;
    if (intentos === 1) throw new Error("fallo transitorio");
    return { ok: true };
  };
  await assert.rejects(obtenerEstado(0, calcular), /fallo transitorio/);
  assert.deepEqual(await obtenerEstado(1, calcular), { ok: true });
  assert.equal(intentos, 2, "el segundo intento vuelve a calcular");
});

// Caché del borde: un Map en memoria hace de caches.default.
function cacheEnMemoria() {
  const almacen = new Map();
  return {
    almacen,
    default: {
      async match(req) { const r = almacen.get(req.url); return r ? r.clone() : undefined; },
      async put(req, res) { almacen.set(req.url, res); },
    },
  };
}

test("worker: la segunda petición a /api/status sale de la caché del borde sin llamar al handler", async () => {
  const cache = cacheEnMemoria();
  globalThis.caches = cache;
  _resetStatusCache();
  const pendientes = [];
  const ctx = { waitUntil: (p) => pendientes.push(p) };

  const primera = await worker.fetch(new Request("https://perdata.site/api/status?x=1"), {}, ctx);
  await Promise.all(pendientes);
  assert.equal(primera.status, 200);
  assert.equal(primera.headers.get("X-Status-Cache"), "miss");
  assert.equal(primera.headers.get("Cache-Control"), "no-store");
  const rondaUnica = llamadasFetch;
  assert.ok(rondaUnica > 0);
  assert.equal(cache.almacen.size, 1, "se guarda una copia con la clave fija");

  // Otra query string, mismo sitio en caché; el handler no debe ejecutarse.
  _resetStatusCache();
  const segunda = await worker.fetch(new Request("https://perdata.site/api/status?otra=2"), {}, ctx);
  assert.equal(segunda.headers.get("X-Status-Cache"), "hit");
  assert.equal(segunda.headers.get("Cache-Control"), "no-store");
  assert.equal(llamadasFetch, rondaUnica, "el hit no vuelve a consultar las fuentes");
  assert.ok(JSON.parse(await segunda.text()).ok);
});

test("worker: sin objeto caches (Node) responde igual, sin cabecera de caché", async () => {
  delete globalThis.caches;
  _resetStatusCache();
  const r = await worker.fetch(new Request("https://perdata.site/api/status"), {}, {});
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("X-Status-Cache"), null);
  assert.equal(r.headers.get("Cache-Control"), "no-store");
});
