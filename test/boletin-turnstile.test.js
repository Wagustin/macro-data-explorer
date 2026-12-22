import test from "node:test";
import assert from "node:assert/strict";

// Turnstile opcional en el alta del boletín. Supabase y Cloudflare van por fetch mockeado; sin RESEND_API_KEY no sale ningún correo.
process.env.SUPABASE_URL = "https://test.supabase.co";
process.env.SUPABASE_SERVICE_KEY = "service-key-test";
delete process.env.RESEND_API_KEY;
delete process.env.EMAIL_FROM;

const handler = (await import("../api/boletin.js")).default;
const { EMAIL_ENABLED } = await import("../api/_lib/email.js");

const ORIGINAL = {
  fetch: globalThis.fetch,
  warn: console.warn,
  turnstileBoletin: process.env.TURNSTILE_BOLETIN,
  turnstileSecret: process.env.TURNSTILE_SECRET_KEY,
};
const TOKEN_VALIDO = "token-valido-de-prueba";

let llamadas = [];
let avisos = [];

globalThis.fetch = async (url, init = {}) => {
  const u = new URL(String(url));
  llamadas.push({ host: u.hostname, method: init.method || "GET" });
  if (u.hostname === "challenges.cloudflare.com") {
    const params = new URLSearchParams(init.body);
    return new Response(JSON.stringify({ success: params.get("response") === TOKEN_VALIDO }), { status: 200 });
  }
  if (u.hostname === "test.supabase.co") {
    return (init.method || "GET") === "GET" ? new Response("[]", { status: 200 }) : new Response("", { status: 201 });
  }
  return new Response(JSON.stringify({ msg: `no mockeado ${u.hostname}` }), { status: 500 });
};
console.warn = (...args) => avisos.push(args.join(" "));

let contadorIp = 0;
async function alta(body = {}) {
  contadorIp += 1;
  const res = { headers: {}, setHeader(n, v) { this.headers[n] = v; }, getHeader(n) { return this.headers[n]; }, end(b) { this.body = b; } };
  await handler({ method: "POST", url: "/api/boletin", headers: { "cf-connecting-ip": `198.51.100.${contadorIp}` }, body: { email: `alta-${contadorIp}@ejemplo.pe`, ...body } }, res);
  return { status: res.statusCode, data: JSON.parse(res.body) };
}

const llamadasA = (host) => llamadas.filter((l) => l.host === host).length;

function preparar(modo) {
  llamadas = [];
  avisos = [];
  if (modo === undefined) delete process.env.TURNSTILE_BOLETIN;
  else process.env.TURNSTILE_BOLETIN = modo;
  process.env.TURNSTILE_SECRET_KEY = "secreto-de-prueba";
}

test.after(() => {
  globalThis.fetch = ORIGINAL.fetch;
  console.warn = ORIGINAL.warn;
  if (ORIGINAL.turnstileBoletin === undefined) delete process.env.TURNSTILE_BOLETIN;
  else process.env.TURNSTILE_BOLETIN = ORIGINAL.turnstileBoletin;
  if (ORIGINAL.turnstileSecret === undefined) delete process.env.TURNSTILE_SECRET_KEY;
  else process.env.TURNSTILE_SECRET_KEY = ORIGINAL.turnstileSecret;
});

test("sin correo de Resend la prueba no envía nada", () => {
  assert.equal(EMAIL_ENABLED, false);
});

test("modo apagado (sin variable o \"0\"): no llama a Cloudflare aunque el token sea inválido", async () => {
  for (const modo of [undefined, "0"]) {
    preparar(modo);
    const r = await alta({ turnstileToken: "token-malo" });
    assert.equal(r.status, 200, `modo ${modo}`);
    assert.equal(llamadasA("challenges.cloudflare.com"), 0, `modo ${modo}`);
    assert.equal(avisos.length, 0, `modo ${modo}`);
  }
});

test("\"1\" sin token: 400 con el mensaje de robot y sin tocar Supabase", async () => {
  preparar("1");
  const r = await alta();
  assert.equal(r.status, 400);
  assert.deepEqual(r.data, { ok: false, error: "No pudimos verificar que no eres un robot. Recarga la página e inténtalo de nuevo." });
  assert.equal(llamadasA("test.supabase.co"), 0);
  assert.equal(llamadasA("challenges.cloudflare.com"), 0);
});

test("\"1\" con token inválido: 400 y sin tocar Supabase", async () => {
  preparar("1");
  const r = await alta({ turnstileToken: "token-malo" });
  assert.equal(r.status, 400);
  assert.equal(r.data.ok, false);
  assert.equal(llamadasA("test.supabase.co"), 0);
});

test("\"1\" con token válido: sigue y guarda la suscripción", async () => {
  preparar("1");
  const r = await alta({ turnstileToken: TOKEN_VALIDO });
  assert.equal(r.status, 200);
  assert.equal(r.data.ok, true);
  assert.ok(llamadas.some((l) => l.host === "test.supabase.co" && l.method === "POST"), "se guarda la fila");
});

test("\"1\" acepta el nombre cf-turnstile-response", async () => {
  preparar("1");
  const r = await alta({ "cf-turnstile-response": TOKEN_VALIDO });
  assert.equal(r.status, 200);
});

test("\"log\" sin token: sigue, guarda y solo registra el aviso", async () => {
  preparar("log");
  const r = await alta();
  assert.equal(r.status, 200);
  assert.ok(llamadas.some((l) => l.host === "test.supabase.co" && l.method === "POST"));
  assert.equal(llamadasA("challenges.cloudflare.com"), 0, "sin token no se llama a Cloudflare");
  assert.ok(avisos.some((a) => a.includes("sin token")));
});

test("\"log\" con token inválido: verifica, nunca rechaza y avisa", async () => {
  preparar("log");
  const r = await alta({ turnstileToken: "token-malo" });
  assert.equal(r.status, 200);
  assert.equal(llamadasA("challenges.cloudflare.com"), 1);
  assert.ok(llamadas.some((l) => l.host === "test.supabase.co" && l.method === "POST"));
  assert.ok(avisos.some((a) => a.includes("inválido")));
});
