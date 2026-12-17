import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

const { verifySession, resetJwksCacheForTests } = await import("../api/_lib/session.js");

const SUPABASE_ISSUER = "https://hhutoitkkomfzkmakwts.supabase.co/auth/v1";
const FIXED_NOW_SEC = 1800000000;

async function signEs256Jwt({ kid, claims, privateKey }) {
  const headerB64 = Buffer.from(JSON.stringify({ alg: "ES256", typ: "JWT", kid })).toString("base64url");
  const claimsB64 = Buffer.from(JSON.stringify(claims)).toString("base64url");
  const signingInput = `${headerB64}.${claimsB64}`;
  const sigBuf = await crypto.webcrypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    privateKey,
    new TextEncoder().encode(signingInput),
  );
  const sigB64 = Buffer.from(sigBuf).toString("base64url");
  return `${signingInput}.${sigB64}`;
}

test("verifySession refresca JWKS cuando el kid cambia y cachea la clave en memoria", async () => {
  resetJwksCacheForTests();
  const keyPair = await crypto.webcrypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign", "verify"],
  );
  const pubJwk = await crypto.webcrypto.subtle.exportKey("jwk", keyPair.publicKey);
  const rotatedKid = "rotated-kid-2027-01";
  const jwksPayload = {
    keys: [{ ...pubJwk, kid: rotatedKid, alg: "ES256", use: "sig" }],
  };

  const token = await signEs256Jwt({
    kid: rotatedKid,
    privateKey: keyPair.privateKey,
    claims: {
      sub: "user-rotated-1",
      iss: SUPABASE_ISSUER,
      aud: "authenticated",
      exp: FIXED_NOW_SEC + 3600,
    },
  });

  const originalFetch = globalThis.fetch;
  const originalDateNow = Date.now;
  let jwksFetchCount = 0;
  let sawSignal = false;

  Date.now = () => FIXED_NOW_SEC * 1000;
  globalThis.fetch = async (url, init = {}) => {
    if (String(url).endsWith("/auth/v1/.well-known/jwks.json")) {
      jwksFetchCount++;
      sawSignal = Boolean(init.signal);
      return new Response(JSON.stringify(jwksPayload), { status: 200 });
    }
    throw new Error(`Unexpected fetch: ${url}`);
  };

  try {
    const first = await verifySession(token);
    assert.ok(first, "debe validar JWT firmado con el kid rotado");
    assert.equal(first.sub, "user-rotated-1");
    assert.equal(jwksFetchCount, 1);
    assert.equal(sawSignal, true);

    // Segunda verificación dentro de la ventana de caché de 1 hora: no vuelve a consultar JWKS.
    const second = await verifySession(token);
    assert.equal(second?.sub, "user-rotated-1");
    assert.equal(jwksFetchCount, 1);
  } finally {
    globalThis.fetch = originalFetch;
    Date.now = originalDateNow;
    resetJwksCacheForTests();
  }
});

test("verifySession limita y comparte refrescos forzados por kids desconocidos", async () => {
  resetJwksCacheForTests();
  const originalFetch = globalThis.fetch;
  const originalDateNow = Date.now;
  let now = FIXED_NOW_SEC * 1000;
  let jwksPayload;
  let jwksFetchCount = 0;
  Date.now = () => now;
  globalThis.fetch = async (url) => {
    if (!String(url).endsWith("/auth/v1/.well-known/jwks.json")) throw new Error(`Unexpected fetch: ${url}`);
    jwksFetchCount++;
    return new Response(JSON.stringify(jwksPayload), { status: 200 });
  };

  async function makeSigningKey(kid) {
    const pair = await crypto.webcrypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign", "verify"],
    );
    const jwk = await crypto.webcrypto.subtle.exportKey("jwk", pair.publicKey);
    return {
      pair,
      jwk: { ...jwk, kid, alg: "ES256", use: "sig" },
    };
  }
  async function tokenFor(kid, privateKey) {
    return signEs256Jwt({
      kid,
      privateKey,
      claims: { sub: `user-${kid}`, iss: SUPABASE_ISSUER, aud: "authenticated", exp: FIXED_NOW_SEC + 3600 },
    });
  }

  try {
    const a = await makeSigningKey("kid-a");
    const b = await makeSigningKey("kid-b");
    const c = await makeSigningKey("kid-c");
    const d = await makeSigningKey("kid-d");
    jwksPayload = { keys: [a.jwk] };
    assert.equal((await verifySession(await tokenFor("kid-a", a.pair.privateKey)))?.sub, "user-kid-a");
    assert.equal(jwksFetchCount, 1);

    jwksPayload = { keys: [a.jwk, b.jwk] };
    assert.equal((await verifySession(await tokenFor("kid-b", b.pair.privateKey)))?.sub, "user-kid-b");
    assert.equal(jwksFetchCount, 2);

    assert.equal(await verifySession(await tokenFor("kid-c", c.pair.privateKey)), null);
    assert.equal(jwksFetchCount, 2);

    now += 5 * 60 * 1000;
    assert.equal(await verifySession(await tokenFor("kid-c", c.pair.privateKey)), null);
    assert.equal(jwksFetchCount, 3);

    now += 5 * 60 * 1000;
    jwksPayload = { keys: [a.jwk, b.jwk, d.jwk] };
    const [first, second] = await Promise.all([
      verifySession(await tokenFor("kid-d", d.pair.privateKey)),
      verifySession(await tokenFor("kid-d", d.pair.privateKey)),
    ]);
    assert.equal(first?.sub, "user-kid-d");
    assert.equal(second?.sub, "user-kid-d");
    assert.equal(jwksFetchCount, 4);
  } finally {
    globalThis.fetch = originalFetch;
    Date.now = originalDateNow;
    resetJwksCacheForTests();
  }
});
