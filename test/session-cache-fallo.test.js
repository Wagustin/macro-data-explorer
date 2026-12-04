import test, { mock } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// When the profile store gives nothing back, the session is not trusted from cache for 5 minutes:
// a password change made meanwhile must take effect within seconds once the store answers again.
process.env.JWT_SECRET = "session-cache-fallo-secret";
process.env.PERDATA_LOCAL_USERS = path.join(os.tmpdir(), `perdata-cache-fallo-${process.pid}.json`);
const { getAuthUser, _clearUserCache } = await import("../api/_lib/session.js");

function token(claims) {
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const content = `${enc({ alg: "HS256", typ: "JWT" })}.${enc(claims)}`;
  return `${content}.${crypto.createHmac("sha256", process.env.JWT_SECRET).update(content).digest("base64url")}`;
}
const req = (jwt) => ({ headers: { authorization: `Bearer ${jwt}` } });

test("sin perfil, la caché dura segundos y luego se aplica la revocación", async () => {
  mock.timers.enable({ apis: ["Date"], now: new Date("2026-02-10T12:00:00Z") });
  try {
    _clearUserCache();
    fs.writeFileSync(process.env.PERDATA_LOCAL_USERS, "[]");
    const now = Math.floor(Date.now() / 1000);
    const jwt = token({ sub: "user-cf", email: "luz@example.com", iat: now - 60, exp: now + 3600 });
    assert.equal((await getAuthUser(req(jwt)))?.id, "user-cf");

    // The store answers again and shows a password change after the token was issued
    fs.writeFileSync(process.env.PERDATA_LOCAL_USERS, JSON.stringify([{ id: "user-cf", email: "luz@example.com", plan: "free", password_changed_at: new Date((now - 30) * 1000).toISOString() }]));
    mock.timers.tick(31 * 1000);
    assert.equal(await getAuthUser(req(jwt)), null);
  } finally {
    mock.timers.reset();
    fs.rmSync(process.env.PERDATA_LOCAL_USERS, { force: true });
  }
});

test("con perfil, la caché de 5 minutos se mantiene", async () => {
  mock.timers.enable({ apis: ["Date"], now: new Date("2026-02-10T12:00:00Z") });
  try {
    _clearUserCache();
    fs.writeFileSync(process.env.PERDATA_LOCAL_USERS, JSON.stringify([{ id: "user-ok", email: "sol@example.com", plan: "free" }]));
    const now = Math.floor(Date.now() / 1000);
    const jwt = token({ sub: "user-ok", email: "sol@example.com", iat: now - 60, exp: now + 3600 });
    assert.equal((await getAuthUser(req(jwt)))?.id, "user-ok");
    fs.writeFileSync(process.env.PERDATA_LOCAL_USERS, "[]");
    mock.timers.tick(60 * 1000);
    assert.equal((await getAuthUser(req(jwt)))?.id, "user-ok");
  } finally {
    mock.timers.reset();
    fs.rmSync(process.env.PERDATA_LOCAL_USERS, { force: true });
  }
});
