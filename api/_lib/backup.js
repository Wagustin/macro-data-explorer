const PREFIX = "backups/";
export const TABLES = [
  "users",
  "boletin_suscriptores",
  "seguimiento",
  "trial_tarjetas",
  "alertas_enviadas",
  "etiquetas_noticias",
  "boletin_envios",
  "sentimiento_diario",
  "forecast_history",
];
// Orden estable por clave primaria: PostgREST pagina con Range y sin order el
// resultado puede repetir o saltar filas entre páginas.
export const PRIMARY_KEYS = {
  users: ["id"],
  boletin_suscriptores: ["email"],
  seguimiento: ["user_id", "simbolo"],
  trial_tarjetas: ["fingerprint"],
  alertas_enviadas: ["user_id", "simbolo", "tipo", "nivel"],
  etiquetas_noticias: ["id"],
  boletin_envios: ["fecha", "email"],
  sentimiento_diario: ["fecha", "clave"],
  forecast_history: ["symbol", "horizon", "run_date"],
};
const MISSING_TABLE_RE = /relation .* does not exist|could not find the table|PGRST205/i;
const PAGE_SIZE = 1000;
const MAX_PAGES_PER_TABLE = 200;
const BACKUP_INFO = "perdata-backup-v2";
const MIN_BACKUP_KEY_LENGTH = 32;
const encoder = new TextEncoder();

function base64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

async function encryptionKey(secret, salt) {
  const material = await crypto.subtle.importKey("raw", encoder.encode(secret), "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt, info: encoder.encode(BACKUP_INFO) },
    material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
  );
}

export async function encryptBackup(value, secret) {
  if (typeof secret !== "string" || secret.length < MIN_BACKUP_KEY_LENGTH) throw new Error("BACKUP_KEY must be at least 32 characters");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await encryptionKey(secret, salt);
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoder.encode(JSON.stringify(value)));
  return JSON.stringify({ v: 2, salt: base64(salt), iv: base64(iv), datos: base64(new Uint8Array(encrypted)) });
}

// Devuelve null si la tabla no existe; si no, { rows, completa }. completa es false
// cuando se alcanza MAX_PAGES_PER_TABLE con la última página llena (puede haber más filas).
export async function fetchTable(env, table) {
  const base = (env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = env.SUPABASE_SERVICE_KEY;
  if (!base || !key) throw new Error("Supabase backup credentials are unavailable");
  const clave = PRIMARY_KEYS[table];
  const order = clave ? `&order=${clave.map((columna) => `${columna}.asc`).join(",")}` : "";
  const rows = [];
  for (let offset = 0, pageCount = 0; pageCount < MAX_PAGES_PER_TABLE; offset += PAGE_SIZE, pageCount++) {
    const url = `${base}/rest/v1/${table}?select=*${order}`;
    const response = await fetch(url, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Range: `${offset}-${offset + PAGE_SIZE - 1}`, Prefer: "count=none" },
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      if (offset === 0 && (response.status === 404 || MISSING_TABLE_RE.test(detail))) return null;
      throw new Error(`Supabase ${table}: HTTP ${response.status}`);
    }
    const page = await response.json();
    if (!Array.isArray(page)) throw new Error(`Supabase ${table}: invalid response`);
    rows.push(...page);
    if (page.length < PAGE_SIZE) return { rows, completa: true };
  }
  return { rows, completa: false };
}

async function listAll(bucket, prefix, opciones = {}) {
  const objects = [];
  let cursor;
  do {
    const page = await bucket.list({ prefix, ...opciones, ...(cursor ? { cursor } : {}) });
    objects.push(...(page.objects || []));
    cursor = page.truncated ? page.cursor : null;
  } while (cursor);
  return objects;
}

export async function runBackup(env, now = new Date()) {
  try {
    if (typeof env?.BACKUP_KEY !== "string" || env.BACKUP_KEY.length < MIN_BACKUP_KEY_LENGTH) {
      console.error("Backup skipped: BACKUP_KEY is missing or too short");
      return;
    }
    const bucket = env?.BACKUPS;
    if (!bucket) throw new Error("R2 backup binding is unavailable");
    const date = now.toISOString().slice(0, 10);
    const key = `${PREFIX}${date}.json.enc`;
    if (await bucket.head(key)) return;
    const tablas = {};
    const incompletas = [];
    for (const table of TABLES) {
      const resultado = await fetchTable(env, table);
      if (resultado === null) continue;
      tablas[table] = resultado.rows;
      if (!resultado.completa) incompletas.push(table);
    }
    const db = env?.DB || env?.PERDATA_DB;
    if (db && typeof db.prepare === "function") {
      try {
        const res = await db.prepare("SELECT * FROM interes_funciones").all();
        tablas.d1_interes_funciones = Array.isArray(res?.results) ? res.results : [];
      } catch (error) {
        if (!/no such table/i.test(String(error?.message || error || ""))) {
          console.error("D1 interes_funciones backup failed:", error);
        }
      }
    }
    const payload = incompletas.length ? { fecha: date, tablas, incompletas } : { fecha: date, tablas };
    if (incompletas.length) console.error(`Backup incompleto (tope de paginas alcanzado): ${incompletas.join(",")}`);
    const encrypted = await encryptBackup(payload, env.BACKUP_KEY);
    await bucket.put(key, encrypted, {
      httpMetadata: { contentType: "application/json" },
      ...(incompletas.length ? { customMetadata: { incompletas: incompletas.join(",") } } : {}),
    });

    const cutoff = now.getTime() - 14 * 86400000;
    const expired = (await listAll(bucket, PREFIX)).filter((object) => {
      const match = object.key.match(/^backups\/(\d{4}-\d{2}-\d{2})\.json\.enc$/);
      return match && Date.parse(`${match[1]}T00:00:00Z`) < cutoff;
    }).map((object) => object.key);
    if (expired.length) await bucket.delete(expired);
  } catch (error) {
    console.error("Backup failed:", error);
  }
}

export async function backupStatus(env, now = new Date()) {
  try {
    if (typeof env?.BACKUP_KEY !== "string" || env.BACKUP_KEY.length < MIN_BACKUP_KEY_LENGTH) return { error: "falta_BACKUP_KEY" };
    const bucket = env?.BACKUPS || globalThis.PERDATA_BACKUPS;
    if (!bucket) return { error: "r2_unavailable" };
    const objects = await listAll(bucket, PREFIX, { include: ["customMetadata"] });
    const latest = objects.filter((object) => /^backups\/\d{4}-\d{2}-\d{2}\.json\.enc$/.test(object.key))
      .sort((a, b) => b.key.localeCompare(a.key))[0];
    if (!latest) return { error: "backup_missing" };
    const fecha = latest.key.slice(PREFIX.length, PREFIX.length + 10);
    const uploadedMs = latest.uploaded instanceof Date
      ? latest.uploaded.getTime()
      : latest.uploaded
        ? Date.parse(latest.uploaded)
        : NaN;
    const refMs = Number.isFinite(uploadedMs) ? uploadedMs : Date.parse(`${fecha}T00:00:00Z`);
    const nowMs = now instanceof Date ? now.getTime() : Number(now);
    const estado = { fecha, bytes: latest.size, edadHoras: Math.max(0, Math.round((nowMs - refMs) / 36000) / 100) };
    const incompletas = latest.customMetadata?.incompletas;
    if (incompletas) estado.incompletas = incompletas.split(",").filter(Boolean);
    return estado;
  } catch {
    return { error: "backup_unavailable" };
  }
}

export async function decryptBackup(envelope, secret) {
  const parsed = typeof envelope === "string" ? JSON.parse(envelope) : envelope;
  if (parsed?.v !== 2 || typeof secret !== "string" || secret.length < MIN_BACKUP_KEY_LENGTH) throw new Error("Invalid backup envelope or missing/short BACKUP_KEY");
  const fromBase64 = (value) => Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
  const key = await encryptionKey(secret, fromBase64(parsed.salt));
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(parsed.iv) }, key, fromBase64(parsed.datos));
  return JSON.parse(new TextDecoder().decode(plain));
}
