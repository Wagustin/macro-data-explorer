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
];
// forecast_history crece ~4.000 filas al día: no cabe en una invocación. Se copia aparte,
// un archivo por run_date bajo backups/historial/, que no caduca.
export const HISTORY_TABLE = "forecast_history";
const HISTORY_PREFIX = `${PREFIX}historial/`;
const MAX_HISTORY_LAG_DAYS = 4;
// Plan Free: 50 subrequests externos por invocación. Se deja margen.
export const SUBREQUEST_BUDGET = 45;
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
// 60.000 filas: 3 veces lo que ocupa hoy la copia (6,8 MB el 22-dic-2026) sin acercarse al límite de memoria y CPU del Worker.
export const MAX_PAGES_PER_TABLE = 60;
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
export async function fetchTable(env, table, presupuesto = { restantes: Infinity }, filtro = "") {
  const base = (env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = env.SUPABASE_SERVICE_KEY;
  if (!base || !key) throw new Error("Supabase backup credentials are unavailable");
  const clave = PRIMARY_KEYS[table];
  const order = clave ? `&order=${clave.map((columna) => `${columna}.asc`).join(",")}` : "";
  const rows = [];
  for (let offset = 0, pageCount = 0; pageCount < MAX_PAGES_PER_TABLE; offset += PAGE_SIZE, pageCount++) {
    if (presupuesto.restantes <= 0) return { rows, completa: false };
    presupuesto.restantes--;
    const url = `${base}/rest/v1/${table}?select=*${filtro}${order}`;
    const response = await fetch(url, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Range: `${offset}-${offset + PAGE_SIZE - 1}`, Prefer: "count=none" },
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      if (offset === 0 && (response.status === 404 || MISSING_TABLE_RE.test(detail))) return null;
      throw new Error(`Supabase ${table}: HTTP ${response.status} ${detail.slice(0, 200)}`);
    }
    const page = await response.json();
    if (!Array.isArray(page)) throw new Error(`Supabase ${table}: invalid response`);
    rows.push(...page);
    if (page.length < PAGE_SIZE) return { rows, completa: true };
  }
  return { rows, completa: false };
}

// Campos de auth.users que se copian. Nunca se guarda encrypted_password ni otros hashes.
const AUTH_USER_FIELDS = [
  "id", "email", "phone", "created_at", "updated_at", "last_sign_in_at", "email_confirmed_at",
  "confirmed_at", "banned_until", "role", "aud", "app_metadata", "user_metadata",
];
const AUTH_IDENTITY_FIELDS = ["provider", "identity_id", "user_id", "created_at"];
const AUTH_USERS_PER_PAGE = 1000;

function soloCamposAuth(usuario) {
  const limpio = {};
  for (const campo of AUTH_USER_FIELDS) if (campo in usuario) limpio[campo] = usuario[campo];
  if (Array.isArray(usuario.identities)) {
    limpio.identities = usuario.identities.map((identidad) =>
      Object.fromEntries(AUTH_IDENTITY_FIELDS.filter((campo) => campo in identidad).map((campo) => [campo, identidad[campo]])));
  }
  return limpio;
}

// Devuelve null si la API admin de auth no está autorizada; si no, { rows, completa }.
async function fetchAuthUsers(env, presupuesto) {
  const base = (env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = env.SUPABASE_SERVICE_KEY;
  const rows = [];
  for (let page = 1, pageCount = 0; pageCount < MAX_PAGES_PER_TABLE; page++, pageCount++) {
    if (presupuesto.restantes <= 0) return { rows, completa: false };
    presupuesto.restantes--;
    const response = await fetch(`${base}/auth/v1/admin/users?page=${page}&per_page=${AUTH_USERS_PER_PAGE}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(20000),
    });
    if ([401, 403, 404].includes(response.status)) {
      console.error(`Backup auth_users omitido: HTTP ${response.status}`);
      return null;
    }
    if (!response.ok) throw new Error(`Supabase auth_users: HTTP ${response.status}`);
    const json = await response.json();
    const users = Array.isArray(json) ? json : json?.users;
    if (!Array.isArray(users)) throw new Error("Supabase auth_users: invalid response");
    rows.push(...users.map(soloCamposAuth));
    if (users.length < AUTH_USERS_PER_PAGE) return { rows, completa: true };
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

const motivo = (error) => `${error?.name || "Error"}: ${error?.message || String(error)}`;

async function copiarDia(env, bucket, date, presupuesto) {
  const key = `${PREFIX}${date}.json.enc`;
  // Una copia incompleta se rehace en la siguiente pasada del mismo día.
  const previa = await bucket.head(key);
  if (previa && !previa.customMetadata?.incompletas) return;
  const tablas = {};
  const incompletas = [];
  // Interruptor: BACKUP_AUTH_USERS=0 desactiva la copia de auth.users (activa por defecto).
  if (env.BACKUP_AUTH_USERS !== "0") {
    try {
      const auth = await fetchAuthUsers(env, presupuesto);
      if (auth !== null) tablas.auth_users = auth.rows;
      if (auth === null || !auth.completa) incompletas.push("auth_users");
    } catch (error) {
      console.error(`Backup auth_users fallo: ${motivo(error)}`);
      incompletas.push("auth_users");
    }
  }
  for (const table of TABLES) {
    try {
      const resultado = await fetchTable(env, table, presupuesto);
      if (resultado === null) continue;
      tablas[table] = resultado.rows;
      if (!resultado.completa) incompletas.push(table);
    } catch (error) {
      console.error(`Backup ${table} fallo: ${motivo(error)}`);
      incompletas.push(table);
    }
  }
  // Sin ninguna tabla no se escribe nada: no tapar la falta de copia con un archivo vacío.
  if (incompletas.length && !Object.keys(tablas).length) return;
  const db = env?.DB || env?.PERDATA_DB;
  if (db && typeof db.prepare === "function") {
    try {
      const res = await db.prepare("SELECT * FROM interes_funciones").all();
      tablas.d1_interes_funciones = Array.isArray(res?.results) ? res.results : [];
    } catch (error) {
      if (!/no such table/i.test(String(error?.message || error || ""))) {
        console.error(`D1 interes_funciones backup failed: ${motivo(error)}`);
      }
    }
  }
  const payload = incompletas.length ? { fecha: date, tablas, incompletas } : { fecha: date, tablas };
  if (incompletas.length) console.error(`Backup incompleto: ${incompletas.join(",")}`);
  await bucket.put(key, await encryptBackup(payload, env.BACKUP_KEY), {
    httpMetadata: { contentType: "application/json" },
    ...(incompletas.length ? { customMetadata: { incompletas: incompletas.join(",") } } : {}),
  });
}

// Copia los días cerrados de forecast_history que falten, hasta agotar el presupuesto.
// Lo que no quepa queda para la siguiente invocación.
async function copiarHistorial(env, bucket, hoy, presupuesto) {
  if (presupuesto.restantes <= 0) return;
  presupuesto.restantes--;
  const base = (env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = env.SUPABASE_SERVICE_KEY;
  const response = await fetch(`${base}/rest/v1/${HISTORY_TABLE}?select=run_date&order=run_date.asc&limit=1`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`Supabase ${HISTORY_TABLE}: HTTP ${response.status}`);
  const primera = (await response.json())?.[0]?.run_date;
  if (!primera) return;
  const hechas = new Set((await listAll(bucket, HISTORY_PREFIX)).map((object) => object.key));
  for (let ms = Date.parse(`${primera}T00:00:00Z`); ms < Date.parse(`${hoy}T00:00:00Z`); ms += 86400000) {
    const date = new Date(ms).toISOString().slice(0, 10);
    const objeto = `${HISTORY_PREFIX}${date}.json.enc`;
    if (hechas.has(objeto)) continue;
    const resultado = await fetchTable(env, HISTORY_TABLE, presupuesto, `&run_date=eq.${date}`);
    if (!resultado?.completa) return;
    const payload = { fecha: date, tablas: { [HISTORY_TABLE]: resultado.rows } };
    await bucket.put(objeto, await encryptBackup(payload, env.BACKUP_KEY), { httpMetadata: { contentType: "application/json" } });
  }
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
    const presupuesto = { restantes: SUBREQUEST_BUDGET };
    await copiarDia(env, bucket, date, presupuesto);

    const cutoff = now.getTime() - 14 * 86400000;
    const expired = (await listAll(bucket, PREFIX)).filter((object) => {
      const match = object.key.match(/^backups\/(\d{4}-\d{2}-\d{2})\.json\.enc$/);
      return match && Date.parse(`${match[1]}T00:00:00Z`) < cutoff;
    }).map((object) => object.key);
    if (expired.length) await bucket.delete(expired);

    await copiarHistorial(env, bucket, date, presupuesto);
  } catch (error) {
    console.error(`Backup failed: ${motivo(error)}`, error?.stack || "");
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
    const historial = objects.map((object) => object.key.match(/^backups\/historial\/(\d{4}-\d{2}-\d{2})\.json\.enc$/)?.[1])
      .filter(Boolean).sort().at(-1);
    if (historial) {
      estado.historialHasta = historial;
      if (nowMs - Date.parse(`${historial}T00:00:00Z`) > MAX_HISTORY_LAG_DAYS * 86400000) {
        estado.incompletas = [...(estado.incompletas || []), HISTORY_TABLE];
      }
    }
    return estado;
  } catch {
    return { error: "backup_unavailable" };
  }
}

// Comprueba una copia ya descifrada sin escribir en ninguna base de datos.
export function verificarCopia(backup) {
  const errores = [];
  if (typeof backup?.fecha !== "string" || !backup.fecha) errores.push("falta fecha");
  const tablas = backup?.tablas;
  const resumen = {};
  if (!tablas || typeof tablas !== "object" || Array.isArray(tablas)) {
    errores.push("falta tablas");
  } else {
    const claves = { ...PRIMARY_KEYS, auth_users: ["id"] };
    for (const [nombre, filas] of Object.entries(tablas)) {
      if (!Array.isArray(filas)) {
        errores.push(`${nombre} no es un array`);
        continue;
      }
      const clave = claves[nombre];
      let duplicados = 0;
      if (clave) {
        const vistas = new Set();
        for (const fila of filas) {
          const firma = JSON.stringify(clave.map((columna) => fila?.[columna]));
          if (vistas.has(firma)) duplicados++;
          else vistas.add(firma);
        }
      }
      resumen[nombre] = { filas: filas.length, duplicados };
      if (duplicados) errores.push(`${duplicados} filas duplicadas en ${nombre}`);
    }
  }
  const incompletas = Array.isArray(backup?.incompletas) ? backup.incompletas : [];
  return {
    ok: errores.length === 0 && incompletas.length === 0,
    fecha: typeof backup?.fecha === "string" ? backup.fecha : null,
    tablas: resumen,
    incompletas,
    errores,
  };
}

export async function decryptBackup(envelope, secret) {
  const parsed = typeof envelope === "string" ? JSON.parse(envelope) : envelope;
  if (parsed?.v !== 2 || typeof secret !== "string" || secret.length < MIN_BACKUP_KEY_LENGTH) throw new Error("Invalid backup envelope or missing/short BACKUP_KEY");
  const fromBase64 = (value) => Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
  const key = await encryptionKey(secret, fromBase64(parsed.salt));
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(parsed.iv) }, key, fromBase64(parsed.datos));
  return JSON.parse(new TextDecoder().decode(plain));
}
