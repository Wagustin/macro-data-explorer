import test from "node:test";
import assert from "node:assert/strict";

// Sign-in limits: a stranger's bad passwords must not lock the owner out. Supabase is faked.
process.env.SUPABASE_URL = "https://test.supabase.co";
process.env.SUPABASE_SERVICE_KEY = "service-key-test";

const handler = (await import("../api/auth.js")).default;

globalThis.fetch = async (url) => {
  const u = new URL(String(url));
  if (u.pathname === "/auth/v1/token") {
    return new Response(JSON.stringify({ error_code: "invalid_credentials", msg: "Invalid login credentials" }), { status: 400 });
  }
  return new Response("[]", { status: 200 });
};

async function signin(email, ip) {
  const res = { headers: {}, setHeader(n, v) { this.headers[n] = v; }, getHeader(n) { return this.headers[n]; }, end(b) { this.body = b; } };
  await handler({ method: "POST", url: "/api/auth", headers: { "cf-connecting-ip": ip }, body: { action: "signin", email, password: "clave-equivocada" } }, res);
  return res.statusCode;
}

test("bad passwords from one IP don't block the owner signing in from another IP", async () => {
  const email = "duena@ejemplo.com";
  const fromAttacker = [];
  for (let i = 0; i < 12; i++) fromAttacker.push(await signin(email, "203.0.113.9"));
  assert.ok(fromAttacker.slice(0, 8).every(s => s === 401));
  assert.equal(fromAttacker.at(-1), 429);
  assert.equal(await signin(email, "198.51.100.20"), 401);
});

test("a guessing run spread over many IPs still hits the per-address cap", async () => {
  const email = "objetivo@ejemplo.com";
  const statuses = [];
  for (let i = 0; i < 45; i++) statuses.push(await signin(email, `10.9.${i}.1`));
  assert.ok(statuses.slice(0, 40).every(s => s === 401));
  assert.equal(statuses.at(-1), 429);
});

test("9 failed attempts from distinct addresses in the same /64 hit 429 on the 9th", async () => {
  const email = "ipv6-misma-red@ejemplo.com";
  const statuses = [];
  for (let i = 1; i <= 9; i++) {
    statuses.push(await signin(email, `2001:db8:abcd:42:${i}::1`));
  }
  assert.ok(statuses.slice(0, 8).every(s => s === 401));
  assert.equal(statuses[8], 429);
});
