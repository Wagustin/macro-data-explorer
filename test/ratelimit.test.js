import { test } from "node:test";
import assert from "node:assert/strict";
import { isAllowedOrigin } from "../api/_lib/ratelimit.js";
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
