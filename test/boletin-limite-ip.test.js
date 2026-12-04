import test from "node:test";
import assert from "node:assert/strict";

// One client can't use the newsletter form to mail many different addresses. Supabase and Resend are faked.
process.env.SUPABASE_URL = "https://test.supabase.co";
process.env.SUPABASE_SERVICE_KEY = "service-key-test";
process.env.RESEND_API_KEY = "re_test_key";
process.env.EMAIL_FROM = "PerData <no-reply@perdata.site>";

const handler = (await import("../api/boletin.js")).default;
const sent = [];
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(String(url));
  if (u.hostname === "api.resend.com") { sent.push(JSON.parse(init.body).to[0]); return new Response('{"id":"e"}'); }
  return new Response((init.method || "GET") === "GET" ? "[]" : "", { status: 200 });
};

async function subscribe(email, ip) {
  const res = { headers: {}, setHeader(n, v) { this.headers[n] = v; }, getHeader(n) { return this.headers[n]; }, end(b) { this.body = b; } };
  await handler({ method: "POST", url: "/api/boletin", headers: { "cf-connecting-ip": ip }, body: { email } }, res);
  return res.statusCode;
}

test("una IP no puede mandar confirmaciones a decenas de direcciones distintas", async () => {
  const statuses = [];
  for (let i = 0; i < 15; i++) statuses.push(await subscribe(`ajeno-${i}@ejemplo.pe`, "203.0.113.50"));
  assert.ok(statuses.slice(0, 10).every(s => s === 200));
  assert.equal(statuses.at(-1), 429);
  assert.equal(sent.length, 10);
  // Otra IP sigue pudiendo suscribirse
  assert.equal(await subscribe("lectora@ejemplo.pe", "198.51.100.7"), 200);
  assert.equal(sent.at(-1), "lectora@ejemplo.pe");
});
