import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

process.env.SUPABASE_URL = "https://test.supabase.co";
process.env.SUPABASE_SERVICE_KEY = "service-key-test";

const handler = (await import("../api/boletin.js")).default;

const originalFetch = globalThis.fetch;
const TOKEN = "a".repeat(48);
const UNKNOWN = "b".repeat(48);
const sbCalls = [];

globalThis.fetch = async (url, init = {}) => {
  const u = new URL(String(url));
  const method = init.method || "GET";
  const body = init.body ? JSON.parse(init.body) : null;
  sbCalls.push({ method, url: u.pathname + u.search, body });
  if (method === "PATCH") {
    if (u.searchParams.get("token") === `eq.${UNKNOWN}`) {
      return new Response(JSON.stringify([]), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    return new Response(JSON.stringify([{ token: TOKEN, ...body }]), { status: 200, headers: { "Content-Type": "application/json" } });
  }
  return new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } });
};

let ipSeq = 0;
function makeRes() {
  return {
    headers: {},
    setHeader(n, v) { this.headers[n] = v; },
    getHeader(n) { return this.headers[n]; },
    end(b) { this.body = b; }
  };
}

async function call(method, query, { headers = {}, rawChunks } = {}) {
  const res = makeRes();
  const req = {
    method,
    url: `/api/boletin?${query}`,
    headers: { host: "perdata.site", "cf-connecting-ip": `10.8.0.${++ipSeq}`, ...headers },
    async *[Symbol.asyncIterator]() {
      if (rawChunks) yield Buffer.from(rawChunks);
    }
  };
  await handler(req, res);
  return { status: res.statusCode, headers: res.headers, body: res.body ? JSON.parse(res.body) : null };
}

test("GET y HEAD con accion=baja o accion=confirmar redirigen sin hacer PATCH", async () => {
  sbCalls.length = 0;
  for (const method of ["GET", "HEAD"]) {
    for (const accion of ["baja", "confirmar"]) {
      const r = await call(method, `accion=${accion}&t=${TOKEN}`);
      assert.equal(r.status, 303);
      assert.equal(r.headers.Location, `/boletin?accion=${accion}&t=${TOKEN}`);
      assert.equal(r.headers["Cache-Control"], "no-store");
    }
  }
  assert.equal(sbCalls.filter((c) => c.method === "PATCH").length, 0);
});

test("POST accion=baja one-click (form-urlencoded) hace PATCH con estado baja", async () => {
  sbCalls.length = 0;
  const r = await call("POST", `accion=baja&t=${TOKEN}`, {
    headers: { "content-type": "application/x-www-form-urlencoded" },
    rawChunks: "List-Unsubscribe=One-Click"
  });
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { ok: true });
  const patches = sbCalls.filter((c) => c.method === "PATCH");
  assert.equal(patches.length, 1);
  assert.equal(patches[0].body.estado, "baja");
});

test("POST accion=confirmar hace PATCH con estado activo y token desconocido da 404", async () => {
  sbCalls.length = 0;
  const ok = await call("POST", `accion=confirmar&t=${TOKEN}`);
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.body, { ok: true });
  const patches = sbCalls.filter((c) => c.method === "PATCH");
  assert.equal(patches.length, 1);
  assert.equal(patches[0].body.estado, "activo");

  const missing = await call("POST", `accion=confirmar&t=${UNKNOWN}`);
  assert.equal(missing.status, 404);
  assert.deepEqual(missing.body, { ok: false });

  const invalid = await call("POST", "accion=confirmar&t=invalido");
  assert.equal(invalid.status, 400);
  assert.deepEqual(invalid.body, { ok: false });
});

test("scripts/boletin.js conserva List-Unsubscribe-Post y el enlace accion=baja&t=", () => {
  const src = fs.readFileSync("scripts/boletin.js", "utf-8");
  assert.ok(src.includes('"List-Unsubscribe-Post": "List-Unsubscribe=One-Click"'));
  assert.ok(src.includes("accion=baja&t="));
});

test("boletin.html pide confirmación con botón y POST para confirmar o darse de baja", () => {
  const html = fs.readFileSync("boletin.html", "utf-8");
  assert.ok(html.includes("Confirmar suscripción"));
  assert.ok(html.includes("Darme de baja"));
  assert.ok(html.includes("/api/boletin?accion="));
});

test.after(() => {
  globalThis.fetch = originalFetch;
});
