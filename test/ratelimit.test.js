import { test } from "node:test";
import assert from "node:assert/strict";
import { isAllowedOrigin, handleRateLimit } from "../api/_lib/ratelimit.js";
import { rateIp } from "../api/_lib/session.js";

test("isAllowedOrigin acepta perdata.site, www y localhost", () => {
  for (const origin of ["https://perdata.site", "https://www.perdata.site", "http://localhost:3000", "http://127.0.0.1:8080"]) {
    assert.equal(isAllowedOrigin(origin), true, origin);
  }
});

test("isAllowedOrigin rechaza dominios de Vercel y otros", () => {
  for (const origin of ["https://algo.vercel.app", "https://perdata.site.evil.com", "http://perdata.site", null, ""]) {
    assert.equal(isAllowedOrigin(origin), false, String(origin));
  }
});

test("rateIp agrupa IPv6 por /64 y conserva IPv4", () => {
  const req = (ip) => ({ headers: { "cf-connecting-ip": ip } });
  assert.equal(rateIp(req("2001:db8:abcd:12:1::5")), rateIp(req("2001:db8:abcd:12:ffff::1")));
  assert.notEqual(rateIp(req("2001:db8:abcd:12:1::5")), rateIp(req("2001:db8:abcd:13::1")));
  assert.equal(rateIp(req("::ffff:203.0.113.4")), "203.0.113.4");
  assert.equal(rateIp(req("203.0.113.4")), "203.0.113.4");
});

test("handleRateLimit: Bearer opaco de 30 caracteres queda en 120/min y un JWT legible sube a 300/min", () => {
  const mkRes = () => ({
    headers: {},
    setHeader(n, v) { this.headers[n] = v; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  });
  const call = (ip, auth) => {
    const res = mkRes();
    const limited = handleRateLimit({ headers: { "cf-connecting-ip": ip, authorization: auth } }, res);
    return { limited, status: res.statusCode };
  };

  const fakeBearer = "Bearer " + "x".repeat(30);
  for (let i = 1; i <= 120; i++) assert.equal(call("198.51.100.201", fakeBearer).limited, false);
  const hit121 = call("198.51.100.201", fakeBearer);
  assert.equal(hit121.limited, true);
  assert.equal(hit121.status, 429);

  const enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const jwt = `${enc({ alg: "HS256" })}.${enc({ sub: "user-1", exp: Math.floor(Date.now() / 1000) + 3600 })}.sig`;
  const jwtAuth = `Bearer ${jwt}`;
  for (let i = 1; i <= 300; i++) assert.equal(call("198.51.100.202", jwtAuth).limited, false);
  const hit301 = call("198.51.100.202", jwtAuth);
  assert.equal(hit301.limited, true);
  assert.equal(hit301.status, 429);
});
