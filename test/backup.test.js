import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { SUBREQUEST_BUDGET, PRIMARY_KEYS, TABLES, backupStatus, decryptBackup, encryptBackup, runBackup, verificarCopia } from "../api/_lib/backup.js";

const TEST_BACKUP_KEY = "test-backup-key-with-at-least-32-characters";
const RESTORE_SCRIPT = fileURLToPath(new URL("../scripts/restore-backup.mjs", import.meta.url));
const EXPECTED_WORKER_TABLES = [
  "users",
  "boletin_suscriptores",
  "seguimiento",
  "trial_tarjetas",
  "alertas_enviadas",
  "etiquetas_noticias",
  "boletin_envios",
  "sentimiento_diario",
];

test("backup encryption round-trips with the configured backup key", async () => {
  const value = { fecha: "2026-10-28", tablas: { users: [{ id: 1 }] } };
  const encrypted = await encryptBackup(value, TEST_BACKUP_KEY);
  assert.deepEqual(await decryptBackup(encrypted, TEST_BACKUP_KEY), value);
  assert.equal(encrypted.includes("users@example.com"), false);
  await assert.rejects(decryptBackup(encrypted, "wrong-secret"));
  await assert.rejects(encryptBackup(value, "too-short"), /BACKUP_KEY/);
});

test("runBackup does not access R2 or Supabase without a valid backup key", async () => {
  let accesses = 0;
  const bucket = {
    async head() { accesses++; },
    async put() { accesses++; },
  };
  const originalError = console.error;
  console.error = () => {};
  try {
    await runBackup({ BACKUPS: bucket, BACKUP_KEY: "short" });
    await runBackup({ BACKUPS: bucket });
    assert.equal(accesses, 0);
    assert.deepEqual(await backupStatus({ BACKUPS: bucket }), { error: "falta_BACKUP_KEY" });
    assert.deepEqual(await backupStatus({ BACKUPS: bucket, BACKUP_KEY: "short" }), { error: "falta_BACKUP_KEY" });
  } finally {
    console.error = originalError;
  }
});

test("runBackup stores encrypted data once per UTC day", async () => {
  const objects = new Map();
  let uploads = 0;
  const bucket = {
    async head(key) { return objects.has(key) ? { key } : null; },
    async put(key, value) { uploads++; objects.set(key, { key, value, size: value.length }); },
    async list({ prefix }) { return { objects: [...objects.values()].filter((object) => object.key.startsWith(prefix)), truncated: false }; },
    async delete(keys) { for (const key of Array.isArray(keys) ? keys : [keys]) objects.delete(key); },
  };
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url) => {
    const table = new URL(url).pathname.split("/").at(-1);
    calls.push(table);
    return new Response(JSON.stringify([{ table }]), { status: 200 });
  };
  try {
    const env = { BACKUPS: bucket, SUPABASE_URL: "https://db.example", SUPABASE_SERVICE_KEY: "service-key", BACKUP_KEY: TEST_BACKUP_KEY, BACKUP_AUTH_USERS: "0" };
    const now = new Date("2026-10-28T12:00:00Z");
    await runBackup(env, now);
    await runBackup(env, now);
    assert.equal(uploads, 1);
    assert.deepEqual(calls, [...EXPECTED_WORKER_TABLES, "forecast_history", "forecast_history"]);
    const stored = [...objects.values()][0].value;
    assert.equal(stored.includes("boletin_suscriptores"), false);
    assert.equal(stored.includes("trial_tarjetas"), false);
    assert.deepEqual(await decryptBackup(stored, env.BACKUP_KEY), {
      fecha: "2026-10-28",
      tablas: Object.fromEntries(EXPECTED_WORKER_TABLES.map((table) => [table, [{ table }]])),
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("runBackup tolerates missing tables and marks failing tables as incomplete", async () => {
  const objects = new Map();
  const bucket = {
    async head(key) { return objects.has(key) ? { key } : null; },
    async put(key, value) { objects.set(key, { key, value, size: value.length }); },
    async list() { return { objects: [], truncated: false }; },
    async delete() {},
  };
  const originalFetch = globalThis.fetch;
  const originalError = console.error;
  console.error = () => {};
  try {
    globalThis.fetch = async (url) => {
      const table = new URL(url).pathname.split("/").at(-1);
      if (table === "trial_tarjetas") return new Response(JSON.stringify({ code: "PGRST205" }), { status: 404 });
      if (table === "etiquetas_noticias") return new Response('relation "public.etiquetas_noticias" does not exist', { status: 400 });
      return new Response(JSON.stringify([{ table }]), { status: 200 });
    };
    const env = { BACKUPS: bucket, SUPABASE_URL: "https://db.example", SUPABASE_SERVICE_KEY: "service-key", BACKUP_KEY: TEST_BACKUP_KEY, BACKUP_AUTH_USERS: "0" };
    await runBackup(env, new Date("2026-10-29T12:00:00Z"));
    assert.equal(objects.size, 1);
    const decrypted = await decryptBackup([...objects.values()][0].value, env.BACKUP_KEY);
    assert.deepEqual(Object.keys(decrypted.tablas), [
      "users",
      "boletin_suscriptores",
      "seguimiento",
      "alertas_enviadas",
      "boletin_envios",
      "sentimiento_diario",
    ]);

    objects.clear();
    globalThis.fetch = async (url) => {
      const table = new URL(url).pathname.split("/").at(-1);
      if (table === "seguimiento") return new Response("boom", { status: 500 });
      return new Response(JSON.stringify([{ table }]), { status: 200 });
    };
    await runBackup(env, new Date("2026-10-30T12:00:00Z"));
    const parcial = await decryptBackup([...objects.values()][0].value, env.BACKUP_KEY);
    assert.deepEqual(parcial.incompletas, ["seguimiento"]);
    assert.ok(parcial.tablas.users);
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalError;
  }
});

test("scripts/backup.sh backs up user tables and tolerates missing tables", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "backup-sh-"));
  const binDir = path.join(dir, "bin");
  const outEnc = path.join(dir, "uploaded.tar.gz.enc");
  fs.mkdirSync(binDir);

  fs.writeFileSync(path.join(binDir, "curl"), `#!/usr/bin/env bash
out=""
url=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --output|-o) out="$2"; shift 2 ;;
    --write-out|-w|-H) shift 2 ;;
    --silent|--show-error|--fail) shift ;;
    *) url="$1"; shift ;;
  esac
done
table="\${url##*/rest/v1/}"
table="\${table%%\\?*}"
if [[ "$table" == "trial_tarjetas" ]]; then
  printf '{"code":"PGRST205"}' > "$out"
  printf '404'
  exit 0
fi
if [[ "$table" == "forecast_history" ]]; then
  printf 'relation "public.forecast_history" does not exist' > "$out"
  printf '400'
  exit 0
fi
if [[ "$table" == "\${FAIL_TABLE:-}" ]]; then
  printf 'server error' > "$out"
  printf '500'
  exit 0
fi
printf '[{"table":"%s"}]\n' "$table" > "$out"
printf '200'
`, { mode: 0o755 });

  fs.writeFileSync(path.join(binDir, "aws"), `#!/usr/bin/env bash
if [[ "$1" == "s3" && "$2" == "cp" ]]; then
  cp "$3" "$TEST_OUT_ENC"
  exit 0
fi
exit 0
`, { mode: 0o755 });

  try {
    const env = {
      ...process.env,
      PATH: `${binDir}:${process.env.PATH}`,
      SUPABASE_URL: "https://db.example",
      SUPABASE_SERVICE_KEY: "service-key",
      BACKUP_KEY: TEST_BACKUP_KEY,
      R2_ACCESS_KEY_ID: "id",
      R2_SECRET_ACCESS_KEY: "secret",
      R2_ENDPOINT: "https://r2.example",
      TEST_OUT_ENC: outEnc,
    };
    const ok = spawnSync("bash", ["scripts/backup.sh"], { env, encoding: "utf8" });
    assert.equal(ok.status, 0, ok.stderr);
    const tarGz = path.join(dir, "backup.tar.gz");
    execFileSync("openssl", ["enc", "-d", "-aes-256-cbc", "-pbkdf2", "-in", outEnc, "-out", tarGz, "-pass", "env:BACKUP_KEY"], { env });
    const files = execFileSync("tar", ["-tzf", tarGz], { encoding: "utf8" }).trim().split("\n").sort();
    assert.deepEqual(files, [
      "alertas_enviadas.json",
      "boletin_suscriptores.json",
      "cotizaciones_smv.json",
      "etiquetas_noticias.json",
      "forecasts.json",
      "seguimiento.json",
      "sentimiento_diario.json",
      "users.json",
    ]);

    const fail = spawnSync("bash", ["scripts/backup.sh"], { env: { ...env, FAIL_TABLE: "seguimiento" }, encoding: "utf8" });
    assert.notEqual(fail.status, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("runBackup incluye d1_interes_funciones cuando env.DB está disponible y tolera tabla ausente en D1", async () => {
  const objects = new Map();
  const bucket = {
    async head(key) { return objects.has(key) ? { key } : null; },
    async put(key, value) { objects.set(key, { key, value, size: value.length }); },
    async list() { return { objects: [], truncated: false }; },
    async delete() {},
  };
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const table = new URL(url).pathname.split("/").at(-1);
    return new Response(JSON.stringify([{ table }]), { status: 200 });
  };
  try {
    const dbOk = {
      prepare(sql) {
        assert.match(sql, /interes_funciones/);
        return {
          async all() {
            return { results: [{ email: "ana@example.com", funcion: "alertas", creado: "2026-10-28T00:00:00Z" }] };
          },
        };
      },
    };
    const env = {
      BACKUPS: bucket,
      DB: dbOk,
      SUPABASE_URL: "https://db.example",
      SUPABASE_SERVICE_KEY: "service-key",
      BACKUP_KEY: TEST_BACKUP_KEY,
    };
    await runBackup(env, new Date("2026-10-28T12:00:00Z"));
    assert.equal(objects.size, 1);
    const decrypted = await decryptBackup([...objects.values()][0].value, TEST_BACKUP_KEY);
    assert.deepEqual(decrypted.tablas.d1_interes_funciones, [
      { email: "ana@example.com", funcion: "alertas", creado: "2026-10-28T00:00:00Z" },
    ]);

    objects.clear();
    const dbMissing = {
      prepare() {
        return {
          async all() {
            throw new Error("no such table: interes_funciones");
          },
        };
      },
    };
    await runBackup({ ...env, DB: dbMissing }, new Date("2026-10-29T12:00:00Z"));
    assert.equal(objects.size, 1);
    const decryptedMissing = await decryptBackup([...objects.values()][0].value, TEST_BACKUP_KEY);
    assert.equal("d1_interes_funciones" in decryptedMissing.tablas, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("backupStatus usa latest.uploaded para calcular edadHoras con precisión", async () => {
  const bucket = {
    async list() {
      return {
        objects: [
          {
            key: "backups/2026-10-28.json.enc",
            size: 1234,
            uploaded: "2026-10-28T18:30:00Z",
          },
        ],
        truncated: false,
      };
    },
  };
  const now = new Date("2026-10-29T00:00:00Z");
  const status = await backupStatus({ BACKUPS: bucket, BACKUP_KEY: TEST_BACKUP_KEY }, now);
  assert.deepEqual(status, { fecha: "2026-10-28", bytes: 1234, edadHoras: 5.5 });
});

test("cada tabla de la copia tiene orden por clave primaria en la URL de PostgREST", async () => {
  for (const table of TABLES) assert.ok(PRIMARY_KEYS[table], `falta PRIMARY_KEYS.${table}`);
  const urls = new Map();
  const bucket = {
    async head() { return null; },
    async put() {},
    async list() { return { objects: [], truncated: false }; },
    async delete() {},
  };
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const table = new URL(url).pathname.split("/").at(-1);
    urls.set(table, url);
    return new Response("[]", { status: 200 });
  };
  try {
    await runBackup({ BACKUPS: bucket, SUPABASE_URL: "https://db.example", SUPABASE_SERVICE_KEY: "service-key", BACKUP_KEY: TEST_BACKUP_KEY, BACKUP_AUTH_USERS: "0" }, new Date("2026-11-01T12:00:00Z"));
  } finally {
    globalThis.fetch = originalFetch;
  }
  assert.equal(new URL(urls.get("seguimiento")).searchParams.get("order"), "user_id.asc,simbolo.asc");
  assert.equal(new URL(urls.get("users")).searchParams.get("order"), "id.asc");
  for (const table of TABLES) {
    const expected = PRIMARY_KEYS[table].map((column) => `${column}.asc`).join(",");
    assert.equal(new URL(urls.get(table)).searchParams.get("order"), expected, table);
  }
});

function cubeta() {
  const objects = new Map();
  return {
    objects,
    async head(key) { return objects.get(key) || null; },
    async put(key, value, options) { objects.set(key, { key, value, size: value.length, uploaded: new Date("2026-11-02T00:05:00Z"), customMetadata: options?.customMetadata }); },
    async list({ prefix }) { return { objects: [...objects.values()].filter((object) => object.key.startsWith(prefix)), truncated: false }; },
    async delete() {},
  };
}

test("una tabla que no cabe en el presupuesto de subrequests queda incompleta y la copia se rehace", async () => {
  const bucket = cubeta();
  const originalFetch = globalThis.fetch;
  const originalError = console.error;
  console.error = () => {};
  let llamadas = 0;
  let enorme = true;
  globalThis.fetch = async (url) => {
    llamadas++;
    const table = new URL(url).pathname.split("/").at(-1);
    const rows = table === "etiquetas_noticias" && enorme ? Array.from({ length: 1000 }, (_, i) => ({ id: i })) : [];
    return new Response(JSON.stringify(rows), { status: 200 });
  };
  try {
    const env = { BACKUPS: bucket, SUPABASE_URL: "https://db.example", SUPABASE_SERVICE_KEY: "service-key", BACKUP_KEY: TEST_BACKUP_KEY, BACKUP_AUTH_USERS: "0" };
    await runBackup(env, new Date("2026-11-02T12:00:00Z"));
    assert.equal(llamadas, SUBREQUEST_BUDGET);
    assert.ok(SUBREQUEST_BUDGET < 50);
    const estado = await backupStatus(env, new Date("2026-11-02T13:00:00Z"));
    assert.ok(estado.incompletas.includes("etiquetas_noticias"));

    enorme = false;
    await runBackup(env, new Date("2026-11-02T12:30:00Z"));
    assert.equal((await backupStatus(env, new Date("2026-11-02T13:00:00Z"))).incompletas, undefined);
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalError;
  }
});

test("forecast_history se copia un archivo por día cerrado y sigue donde quedó", async () => {
  const bucket = cubeta();
  const originalFetch = globalThis.fetch;
  const pedidas = [];
  globalThis.fetch = async (url) => {
    const parsed = new URL(url);
    if (!parsed.pathname.endsWith("/forecast_history")) return new Response("[]", { status: 200 });
    if (parsed.searchParams.get("select") === "run_date") return new Response(JSON.stringify([{ run_date: "2026-10-01" }]), { status: 200 });
    pedidas.push(parsed.searchParams.get("run_date"));
    assert.equal(parsed.searchParams.get("order"), "symbol.asc,horizon.asc,run_date.asc");
    return new Response(JSON.stringify([{ symbol: "X" }]), { status: 200 });
  };
  try {
    const env = { BACKUPS: bucket, SUPABASE_URL: "https://db.example", SUPABASE_SERVICE_KEY: "service-key", BACKUP_KEY: TEST_BACKUP_KEY, BACKUP_AUTH_USERS: "0" };
    const now = new Date("2026-11-02T12:00:00Z");
    await runBackup(env, now);
    assert.ok(pedidas.length < 45);
    await runBackup(env, now);
    assert.equal(new Set(pedidas).size, pedidas.length);
    assert.equal(pedidas.length, 32);
    assert.equal(pedidas.at(-1), "eq.2026-11-01");
    const dia = await decryptBackup(bucket.objects.get("backups/historial/2026-10-01.json.enc").value, TEST_BACKUP_KEY);
    assert.equal(verificarCopia(dia).ok, true);
    assert.equal((await backupStatus(env, now)).historialHasta, "2026-11-01");
    assert.deepEqual((await backupStatus(env, new Date("2026-11-09T12:00:00Z"))).incompletas, ["forecast_history"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("auth.users se copia paginada y solo con campos permitidos", async () => {
  const objects = new Map();
  const bucket = {
    async head(key) { return objects.has(key) ? { key } : null; },
    async put(key, value, options) { objects.set(key, { key, value, customMetadata: options?.customMetadata }); },
    async list() { return { objects: [], truncated: false }; },
    async delete() {},
  };
  const todos = Array.from({ length: 1500 }, (_, i) => ({
    id: `u${i}`,
    email: `usuario${i}@example.com`,
    encrypted_password: "$2a$10$hash-que-no-debe-salir",
    raw_user_meta_data: { secreto: true },
    app_metadata: { provider: "email" },
    user_metadata: { nombre: "Ana" },
    identities: [{ provider: "email", identity_id: `i${i}`, user_id: `u${i}`, created_at: "2026-01-01", identity_data: { password_hash: "x" } }],
  }));
  const urlsAuth = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    const parsed = new URL(url);
    if (parsed.pathname === "/auth/v1/admin/users") {
      urlsAuth.push(url);
      assert.equal(options.headers.apikey, "service-key");
      assert.equal(options.headers.Authorization, "Bearer service-key");
      const page = Number(parsed.searchParams.get("page"));
      const perPage = Number(parsed.searchParams.get("per_page"));
      return new Response(JSON.stringify({ users: todos.slice((page - 1) * perPage, page * perPage) }), { status: 200 });
    }
    return new Response("[]", { status: 200 });
  };
  try {
    const env = { BACKUPS: bucket, SUPABASE_URL: "https://db.example", SUPABASE_SERVICE_KEY: "service-key", BACKUP_KEY: TEST_BACKUP_KEY };
    await runBackup(env, new Date("2026-11-03T12:00:00Z"));
    assert.deepEqual(urlsAuth, [
      "https://db.example/auth/v1/admin/users?page=1&per_page=1000",
      "https://db.example/auth/v1/admin/users?page=2&per_page=1000",
    ]);
    const decrypted = await decryptBackup(objects.get("backups/2026-11-03.json.enc").value, TEST_BACKUP_KEY);
    assert.equal(decrypted.tablas.auth_users.length, 1500);
    assert.equal(decrypted.incompletas, undefined);
    assert.deepEqual(decrypted.tablas.auth_users[0], {
      id: "u0",
      email: "usuario0@example.com",
      app_metadata: { provider: "email" },
      user_metadata: { nombre: "Ana" },
      identities: [{ provider: "email", identity_id: "i0", user_id: "u0", created_at: "2026-01-01" }],
    });
    assert.equal(JSON.stringify(decrypted).includes("encrypted_password"), false);
    assert.equal(JSON.stringify(decrypted).includes("raw_user_meta_data"), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("auth.users sin permiso (403) no rompe la copia y queda marcada como incompleta", async () => {
  const objects = new Map();
  const bucket = {
    async head(key) { return objects.has(key) ? { key } : null; },
    async put(key, value, options) { objects.set(key, { key, value, customMetadata: options?.customMetadata }); },
    async list() { return { objects: [], truncated: false }; },
    async delete() {},
  };
  const originalFetch = globalThis.fetch;
  const originalError = console.error;
  const errores = [];
  console.error = (...args) => errores.push(args.join(" "));
  globalThis.fetch = async (url) => {
    if (new URL(url).pathname === "/auth/v1/admin/users") return new Response("forbidden", { status: 403 });
    return new Response(JSON.stringify([{ table: "x" }]), { status: 200 });
  };
  try {
    const env = { BACKUPS: bucket, SUPABASE_URL: "https://db.example", SUPABASE_SERVICE_KEY: "service-key", BACKUP_KEY: TEST_BACKUP_KEY };
    await runBackup(env, new Date("2026-11-04T12:00:00Z"));
    const stored = objects.get("backups/2026-11-04.json.enc");
    assert.ok(stored, "la copia debe guardarse igualmente");
    assert.deepEqual(stored.customMetadata, { incompletas: "auth_users" });
    const decrypted = await decryptBackup(stored.value, TEST_BACKUP_KEY);
    assert.equal("auth_users" in decrypted.tablas, false);
    assert.deepEqual(decrypted.incompletas, ["auth_users"]);
    assert.ok(errores.some((linea) => linea.includes("auth_users")));
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalError;
  }
});

test("BACKUP_AUTH_USERS=0 desactiva la copia de auth.users", async () => {
  const objects = new Map();
  const bucket = {
    async head(key) { return objects.has(key) ? { key } : null; },
    async put(key, value) { objects.set(key, { key, value }); },
    async list() { return { objects: [], truncated: false }; },
    async delete() {},
  };
  const originalFetch = globalThis.fetch;
  const pedidos = [];
  globalThis.fetch = async (url) => {
    pedidos.push(new URL(url).pathname);
    return new Response("[]", { status: 200 });
  };
  try {
    const env = { BACKUPS: bucket, SUPABASE_URL: "https://db.example", SUPABASE_SERVICE_KEY: "service-key", BACKUP_KEY: TEST_BACKUP_KEY, BACKUP_AUTH_USERS: "0" };
    await runBackup(env, new Date("2026-11-05T12:00:00Z"));
    assert.equal(pedidos.some((pathname) => pathname.startsWith("/auth/")), false);
    const decrypted = await decryptBackup(objects.get("backups/2026-11-05.json.enc").value, TEST_BACKUP_KEY);
    assert.equal("auth_users" in decrypted.tablas, false);
    assert.equal(decrypted.incompletas, undefined);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("verificarCopia acepta una copia correcta y señala duplicados e incompletas", () => {
  const limpia = verificarCopia({
    fecha: "2026-11-06",
    tablas: { users: [{ id: 1 }, { id: 2 }], forecast_history: [{ symbol: "A", horizon: 1, run_date: "r1" }] },
  });
  assert.equal(limpia.ok, true);
  assert.deepEqual(limpia.tablas, {
    users: { filas: 2, duplicados: 0 },
    forecast_history: { filas: 1, duplicados: 0 },
  });
  assert.deepEqual(limpia.errores, []);

  const duplicada = verificarCopia({ fecha: "2026-11-06", tablas: { users: [{ id: 1 }, { id: 1 }] } });
  assert.equal(duplicada.ok, false);
  assert.deepEqual(duplicada.tablas.users, { filas: 2, duplicados: 1 });

  const incompleta = verificarCopia({ fecha: "2026-11-06", tablas: { users: [] }, incompletas: ["forecast_history"] });
  assert.equal(incompleta.ok, false);
  assert.deepEqual(incompleta.incompletas, ["forecast_history"]);

  const sinFecha = verificarCopia({ tablas: { users: {} } });
  assert.equal(sinFecha.ok, false);
  assert.ok(sinFecha.errores.includes("falta fecha"));
  assert.ok(sinFecha.errores.includes("users no es un array"));
});

test("auth_users se verifica por id", () => {
  const duplicada = verificarCopia({ fecha: "2026-11-06", tablas: { auth_users: [{ id: "a" }, { id: "a", email: "x" }] } });
  assert.equal(duplicada.ok, false);
  assert.deepEqual(duplicada.tablas.auth_users, { filas: 2, duplicados: 1 });
});

function fetchSimulacro({ forecast, usuarios, pedidos }) {
  return async (url, options) => {
    const parsed = new URL(url);
    pedidos.push(url);
    if (parsed.pathname === "/auth/v1/admin/users") {
      const page = Number(parsed.searchParams.get("page"));
      const perPage = Number(parsed.searchParams.get("per_page"));
      return new Response(JSON.stringify({ users: usuarios.slice((page - 1) * perPage, page * perPage) }), { status: 200 });
    }
    if (parsed.pathname === "/rest/v1/forecast_history") {
      if (parsed.searchParams.get("select") === "run_date") return new Response(JSON.stringify([{ run_date: "2026-11-06" }]), { status: 200 });
      const [desde, hasta] = options.headers.Range.split("-").map(Number);
      return new Response(JSON.stringify(forecast.slice(desde, hasta + 1)), { status: 200 });
    }
    return new Response("[]", { status: 200 });
  };
}

function bucketEnMemoria(objects) {
  return {
    async head(key) { return objects.has(key) ? { key } : null; },
    async put(key, value) { objects.set(key, { key, value }); },
    async list() { return { objects: [], truncated: false }; },
    async delete() {},
  };
}

function ejecutarVerificacion(archivo) {
  return spawnSync(process.execPath, [RESTORE_SCRIPT, "--verificar", archivo], {
    env: { ...process.env, BACKUP_KEY: TEST_BACKUP_KEY },
    encoding: "utf8",
  });
}

test("simulacro: copia sintética paginada y restore --verificar", async () => {
  const forecast = Array.from({ length: 2500 }, (_, i) => ({ symbol: `S${i}`, horizon: 1, run_date: "2026-01-01" }));
  const usuarios = Array.from({ length: 1500 }, (_, i) => ({
    id: `u${i}`,
    email: `usuario${i}@example.com`,
    encrypted_password: "hash-que-no-debe-salir",
    identities: [{ provider: "email", identity_id: `i${i}`, user_id: `u${i}`, created_at: "2026-01-01" }],
  }));
  const objects = new Map();
  const pedidos = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = fetchSimulacro({ forecast, usuarios, pedidos });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "simulacro-"));
  try {
    const env = { BACKUPS: bucketEnMemoria(objects), SUPABASE_URL: "https://db.example", SUPABASE_SERVICE_KEY: "service-key", BACKUP_KEY: TEST_BACKUP_KEY };
    await runBackup(env, new Date("2026-11-07T12:00:00Z"));

    const urlForecast = pedidos.find((url) => url.includes("run_date=eq."));
    assert.equal(new URL(urlForecast).searchParams.get("order"), "symbol.asc,horizon.asc,run_date.asc");
    assert.equal(pedidos.filter((url) => url.includes("run_date=eq.2026-11-06")).length, 3);

    const stored = objects.get("backups/historial/2026-11-06.json.enc").value;
    const diaria = objects.get("backups/2026-11-07.json.enc").value;
    const decrypted = await decryptBackup(diaria, TEST_BACKUP_KEY);
    assert.equal(decrypted.tablas.auth_users.length, 1500);
    for (const usuario of decrypted.tablas.auth_users) {
      assert.deepEqual(Object.keys(usuario).filter((campo) => !["id", "email", "identities"].includes(campo)), []);
    }
    assert.equal(JSON.stringify(decrypted).includes("hash-que-no-debe-salir"), false);

    const archivo = path.join(dir, "copia.json.enc");
    fs.writeFileSync(archivo, stored);
    const ok = ejecutarVerificacion(archivo);
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(ok.stdout, /forecast_history: 2500 filas, 0 duplicados/);
    assert.match(ok.stdout, /Verificación correcta/);
    fs.writeFileSync(archivo, diaria);
    assert.match(ejecutarVerificacion(archivo).stdout, /auth_users: 1500 filas, 0 duplicados/);

    const conDuplicado = [...forecast, forecast[10]];
    globalThis.fetch = fetchSimulacro({ forecast: conDuplicado, usuarios, pedidos: [] });
    objects.clear();
    await runBackup(env, new Date("2026-11-08T12:00:00Z"));
    const archivoDuplicado = path.join(dir, "duplicado.json.enc");
    fs.writeFileSync(archivoDuplicado, objects.get("backups/historial/2026-11-06.json.enc").value);
    const fallo = ejecutarVerificacion(archivoDuplicado);
    assert.equal(fallo.status, 1);
    assert.match(fallo.stdout, /forecast_history: 2501 filas, 1 duplicados/);
    assert.match(fallo.stderr, /duplicadas en forecast_history/);
  } finally {
    globalThis.fetch = originalFetch;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
