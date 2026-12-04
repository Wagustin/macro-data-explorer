import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const MIGRATION_PATH = "supabase/migrations/0018_auth_sync_sin_reasignar.sql";

test("migración 0018 existe y evita reasignar perfiles o exponer correos", () => {
  assert.equal(fs.existsSync(MIGRATION_PATH), true);
  const sql = fs.readFileSync(MIGRATION_PATH, "utf-8");
  const lower = sql.toLowerCase();

  assert.equal(lower.includes("id = excluded.id"), false);
  assert.equal(lower.includes("or email ="), false);
  assert.equal(sql.includes("@"), false);
  assert.equal(lower.includes("on conflict do nothing"), true);

  const sessionSrc = fs.readFileSync("api/_lib/session.js", "utf-8");
  const hash = sessionSrc.match(/OWNER_EMAIL_SHA256\s*=\s*"([a-f0-9]{64})"/)?.[1];
  assert.ok(hash, "OWNER_EMAIL_SHA256 no encontrado en api/_lib/session.js");
  assert.equal(sql.includes(hash), true);
});
