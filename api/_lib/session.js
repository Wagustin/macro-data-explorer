/**
 * PerData - Sessions, passwords and request helpers (Web Crypto API for Edge / Cloudflare Workers).
 * Verifies Supabase Auth tokens (ES256 ECDSA P-256) and legacy tokens (HS256) via crypto.subtle (< 0.3 ms CPU).
 */

import crypto from "crypto";
import { findUserById, findUserByEmail, IS_PRODUCTION } from "./users.js";

const TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60;
const PBKDF2_ITERATIONS = 210000;
const SUPABASE_URL = (process.env.SUPABASE_URL || "https://hhutoitkkomfzkmakwts.supabase.co").replace(/\/+$/, "");
const SUPABASE_ISSUER = `${SUPABASE_URL}/auth/v1`;

// Supabase project public JWK for ES256 JWT signature verification
const SUPABASE_JWK = {
  alg: "ES256",
  crv: "P-256",
  ext: true,
  key_ops: ["verify"],
  kid: "2b7699aa-f0d3-4058-959c-fedf36340489",
  kty: "EC",
  use: "sig",
  x: "MUmcsQd9flWVh-U_7GGqpTCAqRTLl1x8RqnLATIIjx8",
  y: "0OCHs6mV11zvG-42Oc4BEHlxj-UBKaIoCHWocrbKtvc"
};

const JWKS_CACHE_TTL_MS = 60 * 60 * 1000;
const JWKS_FORCED_REFRESH_MIN_MS = 5 * 60 * 1000;
let _ecdsaKey = null;
let _jwksCache = { keys: new Map(), fetchedAt: 0 };
let _lastForcedJwksRefreshAt = 0;
let _forcedJwksRefreshPromise = null;

export function resetJwksCacheForTests() {
  _jwksCache = { keys: new Map(), fetchedAt: 0 };
  _lastForcedJwksRefreshAt = 0;
  _forcedJwksRefreshPromise = null;
}

async function getStaticEcdsaVerifyKey() {
  if (_ecdsaKey) return _ecdsaKey;
  try {
    _ecdsaKey = await crypto.subtle.importKey(
      "jwk",
      SUPABASE_JWK,
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"]
    );
    return _ecdsaKey;
  } catch (err) {
    console.warn("[session] Failed to import static ECDSA key:", err.message);
    return null;
  }
}

async function refreshJwksCache() {
  try {
    const res = await fetch(`${SUPABASE_ISSUER}/.well-known/jwks.json`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return;
    const body = await res.json();
    const list = Array.isArray(body?.keys) ? body.keys : [];
    const nextKeys = new Map();
    for (const jwk of list) {
      if (!jwk || jwk.kty !== "EC" || jwk.crv !== "P-256") continue;
      try {
        const key = await crypto.subtle.importKey(
          "jwk",
          jwk,
          { name: "ECDSA", namedCurve: "P-256" },
          false,
          ["verify"]
        );
        nextKeys.set(jwk.kid || "__default__", key);
      } catch {
        // Ignore unparseable JWK entries while importing remaining keys.
      }
    }
    _jwksCache = { keys: nextKeys, fetchedAt: Date.now() };
  } catch (err) {
    console.warn("[session] Failed to refresh JWKS:", err.message);
  }
}

async function getJwksVerifyKeys(kid) {
  const expired = !_jwksCache.fetchedAt || (Date.now() - _jwksCache.fetchedAt) >= JWKS_CACHE_TTL_MS;
  if (expired) {
    await refreshJwksCache();
  } else if (kid && !_jwksCache.keys.has(kid)) {
    // Unknown kid (key rotation): at most one forced refresh every 5 min, shared by concurrent requests
    if (!_forcedJwksRefreshPromise && Date.now() - _lastForcedJwksRefreshAt >= JWKS_FORCED_REFRESH_MIN_MS) {
      _lastForcedJwksRefreshAt = Date.now();
      _forcedJwksRefreshPromise = refreshJwksCache().finally(() => {
        _forcedJwksRefreshPromise = null;
      });
    }
    if (_forcedJwksRefreshPromise) await _forcedJwksRefreshPromise;
  }
  if (kid) {
    const k = _jwksCache.keys.get(kid);
    return k ? [k] : [];
  }
  return [..._jwksCache.keys.values()];
}

// Fallback HMAC secret for local dev or HS256 tokens
function resolveSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.SUPABASE_SERVICE_KEY) {
    return crypto.createHmac("sha256", process.env.SUPABASE_SERVICE_KEY).update("perdata-session-v2").digest("hex");
  }
  if (IS_PRODUCTION) return null;
  return "perdata-local-dev-only-secret";
}
const JWT_SECRET = resolveSecret();

let _hmacKey = null;
async function getHmacVerifyKey(secret) {
  if (_hmacKey) return _hmacKey;
  try {
    const keyData = new TextEncoder().encode(secret);
    _hmacKey = await crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "HMAC", hash: { name: "SHA-256" } },
      false,
      ["verify", "sign"]
    );
    return _hmacKey;
  } catch (err) {
    return null;
  }
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, PBKDF2_ITERATIONS, 64, "sha512").toString("hex");
  return { salt, hash, iterations: PBKDF2_ITERATIONS };
}

export function verifyPassword(password, user) {
  if (!user || !user.salt || !user.hash) return false;
  try {
    const test = crypto.pbkdf2Sync(password, user.salt, user.iterations || 100000, 64, "sha512");
    const stored = Buffer.from(user.hash, "hex");
    return test.length === stored.length && crypto.timingSafeEqual(test, stored);
  } catch (e) {
    return false;
  }
}

export function signSession(user) {
  if (!JWT_SECRET) throw new Error("JWT_SECRET no configurado.");
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({ sub: user.id, email: user.email, iat: now, exp: now + TOKEN_TTL_SECONDS })).toString("base64url");
  const sig = crypto.createHmac("sha256", JWT_SECRET).update(`${header}.${payload}`).digest("base64url");
  return `${header}.${payload}.${sig}`;
}

/**
 * Fast synchronous claims decoding (without cryptographic verification).
 * Used for non-authoritative checks like rate limiting.
 */
export function decodeJwtClaims(token) {
  if (typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf-8"));
    if (!claims.sub || typeof claims.exp !== "number" || !Number.isFinite(claims.exp) || claims.exp <= Math.floor(Date.now() / 1000)) return null;
    return claims;
  } catch (e) {
    return null;
  }
}

/**
 * Verifies JWT signature using Web Crypto API.
 * Supports Supabase Auth ES256 (P-256 ECDSA) and legacy HS256 HMAC.
 * Execution CPU time: < 0.3 ms.
 */
export async function verifySession(token) {
  if (typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf-8"));
    const claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf-8"));

    // Check expiration
    const now = Math.floor(Date.now() / 1000);
    if (!claims.sub || typeof claims.exp !== "number" || !Number.isFinite(claims.exp) || claims.exp <= now) {
      return null;
    }

    const hasIssuer = Object.hasOwn(claims, "iss");
    const hasAudience = Object.hasOwn(claims, "aud");
    if (hasIssuer !== hasAudience) return null;
    const isSupabaseToken = hasIssuer || header.alg === "ES256" || Boolean(claims.role || claims.aal);
    if (isSupabaseToken) {
      const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
      if (claims.iss !== SUPABASE_ISSUER || !audiences.includes("authenticated")) return null;
    }

    const data = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const sig = Buffer.from(parts[2], "base64url");

    // 1. Supabase Auth ES256 (ECDSA P-256 + SHA-256)
    if (header.alg === "ES256") {
      if (!isSupabaseToken || claims.iss !== SUPABASE_ISSUER) return null;
      if (!header.kid || header.kid === SUPABASE_JWK.kid) {
        const staticKey = await getStaticEcdsaVerifyKey();
        if (staticKey) {
          const validStatic = await crypto.subtle.verify(
            { name: "ECDSA", hash: { name: "SHA-256" } },
            staticKey,
            sig,
            data
          );
          if (validStatic) return claims;
        }
      }
      const jwksKeys = await getJwksVerifyKeys(header.kid);
      for (const key of jwksKeys) {
        const valid = await crypto.subtle.verify(
          { name: "ECDSA", hash: { name: "SHA-256" } },
          key,
          sig,
          data
        );
        if (valid) return claims;
      }
      return null;
    }

    // 2. Legacy HS256 (HMAC-SHA256)
    if (header.alg === "HS256" && JWT_SECRET) {
      const key = await getHmacVerifyKey(JWT_SECRET);
      if (key) {
        const valid = await crypto.subtle.verify("HMAC", key, sig, data);
        if (valid) return claims;
      }
      // Node fallback for tests
      const expected = crypto.createHmac("sha256", JWT_SECRET).update(`${parts[0]}.${parts[1]}`).digest();
      if (sig.length === expected.length && crypto.timingSafeEqual(sig, expected)) {
        return claims;
      }
    }

    return null;
  } catch (e) {
    return null;
  }
}

export function extractToken(req) {
  const header = req.headers?.authorization || "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  return match ? match[1].trim() : null;
}

// SHA-256 (hex) of the owner account email, lowercase. The address itself stays out of the public repo.
const OWNER_EMAIL_SHA256 = "ccf3b3f632ab9cff2f6a1a05316165ad9c5771f2dd55692459f85a2694c681c1";

/** True when the email belongs to the owner account (permanent Pro). */
export async function isOwnerEmail(email) {
  const normalized = String(email ?? "").trim().toLowerCase();
  if (!normalized) return false;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalized));
  const hex = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
  return hex === OWNER_EMAIL_SHA256;
}

// In-memory cache for user plan lookups (TTL 5 minutes)
const userProfileCache = new Map();
const USER_CACHE_TTL_MS = 5 * 60 * 1000;
// No profile found (or the lookup failed: findUserById swallows store errors): the revocation date is
// unknown, so this answer is only reused briefly and the next request asks the store again.
const USER_CACHE_MISS_TTL_MS = 30 * 1000;

/** Test-only hook: clears the cached user profiles. */
export function _clearUserCache() { userProfileCache.clear(); }

/** Drops one user's cached profile, e.g. right after a password change. */
export function forgetCachedUser(id) { userProfileCache.delete(id); }

/** A token issued before the last password change is revoked (1 s clock tolerance). */
function isRevoked(claims, passwordChangedAt) {
  return !!passwordChangedAt && claims.iat * 1000 < Date.parse(passwordChangedAt) - 1000;
}

/**
 * Resolves the signed-in user from the Authorization header using Web Crypto.
 * Ensures the owner account is permanently Pro.
 */
export async function getAuthUser(req) {
  const token = extractToken(req);
  if (!token) return null;

  const claims = await verifySession(token);
  if (!claims) return null;

  const email = String(claims.email || "").toLowerCase();
  const isOwner = await isOwnerEmail(email);
  // user_metadata is writable by the user, so it never grants a plan; public.users is the source of truth.
  let plan = isOwner ? "pro" : (claims.app_metadata?.plan === "pro" ? "pro" : "free");
  let name = claims.user_metadata?.name || (email ? email.split("@")[0] : "Usuario");

  // Check cache or store
  const cached = userProfileCache.get(claims.sub);
  if (cached && Date.now() - cached.cachedAt < cached.ttl) {
    return isRevoked(claims, cached.passwordChangedAt) ? null : cached.user;
  }

  let passwordChangedAt = null;
  let ttl = USER_CACHE_MISS_TTL_MS;
  try {
    const dbUser = (await findUserById(claims.sub)) || (email ? await findUserByEmail(email) : null);
    if (dbUser) {
      if (isRevoked(claims, dbUser.password_changed_at)) {
        return null;
      }
      passwordChangedAt = dbUser.password_changed_at || null;
      ttl = USER_CACHE_TTL_MS;
      if (dbUser.plan) plan = isOwner ? "pro" : dbUser.plan;
      if (dbUser.name) name = dbUser.name;
    }
  } catch (e) {
    // If database lookup times out, continue with verified JWT claims
  }

  const user = {
    id: claims.sub,
    email,
    name,
    plan,
    role: isOwner ? "pro" : (claims.role || "user")
  };

  userProfileCache.set(claims.sub, { user, cachedAt: Date.now(), passwordChangedAt, ttl });
  return user;
}

/** For data endpoints: an auth error degrades to anonymous access instead of failing the request. */
export async function getAuthUserOrNull(req) {
  try {
    return await getAuthUser(req);
  } catch (e) {
    console.warn("[session] user lookup failed:", e.message);
    return null;
  }
}

export function sendJson(res, status, data) {
  res.statusCode = status;
  // A 204 can't carry a body: the Worker's Response constructor throws and the preflight became a 500
  if (status === 204) return res.end();
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

export function securityHeaders(res, methods = "GET, POST, OPTIONS", req = null) {
  if (req) {
    const origin = req.headers?.origin;
    const allowed = [
      /^https:\/\/(www\.)?perdata\.site$/i,
      /^https?:\/\/(localhost|127\.0\.0\.1)(:[0-9]+)?$/i
    ];
    if (origin && allowed.some(pat => pat.test(origin))) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      const v = res.getHeader?.("Vary");
      res.setHeader("Vary", v ? `${v}, Origin` : "Origin");
    }
  }
  res.setHeader("Access-Control-Allow-Methods", methods);
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
}

/** Raw request body as a string; works with server.js (req.rawBody) and Vercel/Cloudflare. */
export async function readRawBody(req) {
  if (typeof req.rawBody === "string") return req.rawBody;
  let data = "";
  for await (const chunk of req) data += chunk;
  req.rawBody = data;
  return data;
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch (e) { return {}; }
  }
  try { return JSON.parse(await readRawBody(req)); } catch (e) { return {}; }
}

// Attempt counters live in D1 (globalThis.PERDATA_DB, set by worker.js) so every
// Cloudflare server shares them. Without D1, or if a D1 step fails, the in-memory Map is used.
const attempts = new Map();
let rateTableReady = null;
let rateFallbackLogged = false;
const RATE_TABLE_SQL = "CREATE TABLE IF NOT EXISTS rate_limits (k TEXT PRIMARY KEY, start INTEGER NOT NULL, count INTEGER NOT NULL)";
const RATE_COUNT_SQL = `INSERT INTO rate_limits (k, start, count) VALUES (?1, ?2, 1)
  ON CONFLICT(k) DO UPDATE SET
    count = CASE WHEN ?2 - start > ?3 THEN 1 ELSE count + 1 END,
    start = CASE WHEN ?2 - start > ?3 THEN ?2 ELSE start END
  RETURNING count`;

function rateLimitedInMemory(key, limit, windowMs) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now - entry.start > windowMs) {
    attempts.set(key, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}

async function rateLimitedInD1(db, key, limit, windowMs) {
  const now = Date.now();
  if (!rateTableReady) rateTableReady = db.prepare(RATE_TABLE_SQL).run();
  await rateTableReady;
  const data = new TextEncoder().encode(key);
  const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", data))]
    .map((b) => b.toString(16).padStart(2, "0")).join("");
  // Cheap cleanup: about 1 call in 100 removes rows untouched for 2 days
  if (Math.random() < 0.01) {
    Promise.resolve()
      .then(() => db.prepare("DELETE FROM rate_limits WHERE start < ?").bind(now - 2 * 24 * 60 * 60 * 1000).run())
      .catch(() => {});
  }
  const row = await db.prepare(RATE_COUNT_SQL).bind(hash, now, windowMs).first();
  if (!row || typeof row.count !== "number") throw new Error("rate_limits: sin contador");
  return row.count > limit;
}

export async function rateLimited(key, limit = 10, windowMs = 15 * 60 * 1000) {
  const db = globalThis.PERDATA_DB;
  if (db) {
    try {
      return await rateLimitedInD1(db, key, limit, windowMs);
    } catch (err) {
      rateTableReady = null;
      if (!rateFallbackLogged) {
        rateFallbackLogged = true;
        console.error("rateLimited: D1 no disponible, uso memoria local:", err);
      }
    }
  }
  return rateLimitedInMemory(key, limit, windowMs);
}

export function clientIp(req) {
  const cfIp = req.headers?.["cf-connecting-ip"];
  if (typeof cfIp === "string" && cfIp.trim()) return cfIp.trim();
  const fwd = req.headers?.["x-forwarded-for"];
  return (typeof fwd === "string" && fwd.split(",")[0].trim()) || req.socket?.remoteAddress || "unknown";
}

/** Normalizes client IP for rate limiting: groups IPv6 by /64 and unwraps ::ffff: IPv4-mapped addresses. */
export function rateIp(req) {
  const raw = clientIp(req);
  if (!raw.includes(":")) return raw;
  const ip = raw.split("%")[0].toLowerCase();
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return mapped[1];
  const halves = ip.split("::");
  if (halves.length > 2) return raw;
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const missing = 8 - head.length - tail.length;
  if (missing < 0 || (halves.length === 1 && missing !== 0)) return raw;
  const expanded = [...head, ...Array(missing).fill("0"), ...tail];
  if (!expanded.every((g) => /^[0-9a-f]{1,4}$/.test(g))) return raw;
  return `${expanded.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(":")}::/64`;
}
