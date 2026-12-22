import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { es256Signer } from "./helpers/es256.js";

const { verifySession, isOwnerEmail, securityHeaders } = await import("../api/_lib/session.js");
const sign = await es256Signer();

const b64url = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

test("verifySession rejects missing or expired exp and incorrect issuer or audience", async () => {
  const now = Math.floor(Date.now() / 1000);
  const common = { sub: "user-1", exp: now + 3600 };
  for (const claims of [
    { sub: "user-1" },
    { ...common, exp: now - 1 },
    { ...common, iss: "https://wrong.example/auth/v1", aud: "authenticated" },
    { ...common, iss: "https://hhutoitkkomfzkmakwts.supabase.co/auth/v1", aud: "wrong" },
  ]) {
    assert.equal(await verifySession(await sign(claims)), null);
  }
});

test("verifySession rejects HS256 tokens even when signed with a known secret", async () => {
  const now = Math.floor(Date.now() / 1000);
  const claims = { sub: "user-hs", exp: now + 3600 };
  // "perdata-local-dev-only-secret" is the HMAC fallback the old HS256 path accepted outside production.
  const content = `${b64url({ alg: "HS256", typ: "JWT" })}.${b64url(claims)}`;
  const signature = crypto.createHmac("sha256", "perdata-local-dev-only-secret").update(content).digest("base64url");
  assert.equal(await verifySession(`${content}.${signature}`), null);

  const accepted = await verifySession(await sign(claims));
  assert.equal(accepted?.sub, "user-hs");
});

test("isOwnerEmail is false for other addresses and empty input", async () => {
  assert.equal(await isOwnerEmail("otro@ejemplo.com"), false);
  assert.equal(await isOwnerEmail(""), false);
  assert.equal(await isOwnerEmail(undefined), false);
});

test("securityHeaders echoes only the production site and local origins in CORS", () => {
  const allowedOrigin = (origin) => {
    const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, getHeader(k) { return this.headers[k]; } };
    securityHeaders(res, "GET, OPTIONS", { headers: { origin } });
    return res.headers["Access-Control-Allow-Origin"] ?? null;
  };
  for (const origin of ["https://perdata.site", "https://www.perdata.site", "http://localhost:3000", "http://127.0.0.1:8080"]) {
    assert.equal(allowedOrigin(origin), origin);
  }
  for (const origin of ["https://evil.vercel.app", "https://otro.workers.dev", "https://perdata.site.evil.com", "http://perdata.site"]) {
    assert.equal(allowedOrigin(origin), null);
  }
});

