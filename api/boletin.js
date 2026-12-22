/**
 * PerData - Newsletter sign-up with double opt-in.
 *   POST /api/boletin  {email, origen?}         -> stores a pending subscriber and emails a confirm link
 *   GET/HEAD /api/boletin?accion=confirmar&t=TOKEN -> redirects to /boletin?accion=confirmar&t=TOKEN (no DB change)
 *   GET/HEAD /api/boletin?accion=baja&t=TOKEN      -> redirects to /boletin?accion=baja&t=TOKEN (no DB change)
 *   POST     /api/boletin?accion=confirmar&t=TOKEN -> activates subscriber -> {ok}
 *   POST     /api/boletin?accion=baja&t=TOKEN      -> one-click / confirmed unsubscribe (List-Unsubscribe-Post) -> {ok}
 *   GET  /api/boletin?accion=preferencias&t=TOKEN          -> {email (masked), estado, empresas}
 *   POST /api/boletin?accion=preferencias&t=TOKEN {empresas} -> saves up to 15 tickers from data/empresas.json
 * The answer to POST never says whether an address was already subscribed.
 */
import crypto from "crypto";
import EMPRESAS from "../data/empresas.json" with { type: "json" };
import { applyCors, handleRateLimit } from "./_lib/ratelimit.js";
import { sendEmail, EMAIL_ENABLED, cupoCorreoAnonimo } from "./_lib/email.js";
import { rateLimited, rateIp } from "./_lib/session.js";
import { turnstileOk } from "./_lib/turnstile.js";

const TABLE = "boletin_suscriptores";
const SITE = process.env.APP_URL || "https://perdata.site";
const MAX_EMPRESAS = 15;
let validTickers = null;
function tickers() {
  if (!validTickers) {
    validTickers = new Set(EMPRESAS.emisores.flatMap((e) => e.valores.map((v) => v.nemonico)));
  }
  return validTickers;
}
const mask = (email) => email.replace(/^(.)(.*)(@.*)$/, (m, a, b, c) => a + "•".repeat(Math.min(6, b.length)) + c);

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;

// Turnstile en el alta (TURNSTILE_BOLETIN). Sin definir o "0": no hace nada y no llama a Cloudflare.
// "log": verifica el token si viene y solo anota con console.warn; nunca rechaza. "1": exige un token válido.
// Pendiente para activar "log" o "1": boletin.html todavía no carga el widget (hacerlo como en auth.js,
// con la misma clave de sitio y appearance "interaction-only") ni envía turnstileToken en el POST.
async function turnstileBoletin(body, req) {
  const modo = process.env.TURNSTILE_BOLETIN;
  if (modo !== "log" && modo !== "1") return true;
  const token = String(body.turnstileToken || body["cf-turnstile-response"] || "");
  if (!token) {
    if (modo === "1") return false;
    console.warn("[turnstile] alta del boletín sin token");
    return true;
  }
  const ok = await turnstileOk(token, rateIp(req), "boletin");
  if (!ok) {
    if (modo === "1") return false;
    console.warn("[turnstile] alta del boletín con token inválido");
  }
  return true;
}

// At most 1 confirmation email per address every 10 minutes and 3 per day (in memory, as in api/auth.js)
export async function puedeEnviarConfirmacion(email) {
  if (await rateLimited(`boletin-confirm-10m:${email}`, 1, 10 * 60 * 1000)) return false;
  return !(await rateLimited(`boletin-confirm-dia:${email}`, 3, 24 * 60 * 60 * 1000));
}

function db(path, init = {}) {
  const base = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_KEY || "";
  return fetch(`${base}/rest/v1/${TABLE}${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=representation", ...(init.headers || {}) },
    signal: AbortSignal.timeout(6000),
  });
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function redirect(res, estado) {
  res.statusCode = 303;
  res.setHeader("Location", `/boletin?estado=${estado}`);
  res.setHeader("Cache-Control", "no-store");
  res.end();
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); } catch (e) { return {}; }
}

function confirmEmail(link) {
  const ink = "#1B1916", paper = "#F5F1E8", soft = "#5E584E";
  return {
    subject: "Confirma tu suscripción al boletín de PerData",
    text: `Hola:\n\nPara recibir el boletín diario de PerData (lunes a sábado, 06:00 en Lima), confirma tu correo con este enlace:\n\n${link}\n\nEl correo gratis trae el dólar para el próximo día hábil con su rango probable, tres noticias que importan y una lectura de qué podría mover el dólar. Los planes de pago abren pronto; te avisaremos por correo cuando estén disponibles.\n\nSi no te suscribiste, ignora este mensaje y no recibirás nada.\n\nEquipo de PerData`,
    html: `<div style="background:${paper};padding:28px 16px"><div style="max-width:480px;margin:0 auto;font-family:Helvetica,Arial,sans-serif;color:${ink}">
  <p style="font-family:Georgia,serif;font-style:italic;font-weight:600;font-size:26px;margin:0 0 20px">PerData</p>
  <p style="font-family:Georgia,serif;font-size:18px;line-height:1.5;margin:0 0 16px">Confirma tu correo para recibir el boletín diario, de lunes a sábado a las 06:00 (hora de Lima).</p>
  <p style="margin:0 0 24px"><a href="${link}" style="display:inline-block;background:${ink};color:${paper};text-decoration:none;font-weight:600;padding:13px 24px">Confirmar suscripción</a></p>
  <p style="margin:0 0 16px;font-size:15px;line-height:1.55">El correo gratis trae el dólar para el próximo día hábil con su rango probable, tres noticias que importan y una lectura de qué podría mover el dólar.</p>
  <p style="margin:0 0 16px;font-size:15px;line-height:1.55">Los planes de pago abren pronto; te avisaremos por correo cuando estén disponibles.</p>
  <p style="margin:0;color:${soft};font-size:13px;line-height:1.5">Si no te suscribiste, ignora este mensaje y no recibirás nada.<br>Equipo de PerData</p>
</div></div>`,
  };
}

export default async function handler(req, res) {
  applyCors(req, res, "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (handleRateLimit(req, res)) return;
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) return send(res, 503, { error: "Servicio no disponible" });

  const url = new URL(req.url, SITE);
  const accion = url.searchParams.get("accion");
  const token = url.searchParams.get("t") || "";

  if (accion === "preferencias") {
    if (!/^[a-f0-9]{48}$/.test(token)) return send(res, 400, { error: "Enlace no válido." });
    if (req.method === "GET") {
      const r = await db(`?token=eq.${token}&select=email,estado,empresas`);
      const row = r.ok ? (await r.json())[0] : null;
      if (!row) return send(res, 404, { error: "Enlace no válido o vencido." });
      return send(res, 200, { email: mask(row.email), estado: row.estado, empresas: row.empresas || [] });
    }
    if (req.method !== "POST") return send(res, 405, { error: "Método no permitido" });
    const body = await readBody(req);
    const list = [...new Set((Array.isArray(body.empresas) ? body.empresas : []).map((x) => String(x).toUpperCase()))]
      .filter((x) => tickers().has(x));
    if (list.length > MAX_EMPRESAS) return send(res, 400, { error: `Puedes seguir hasta ${MAX_EMPRESAS} empresas.` });
    const r = await db(`?token=eq.${token}`, { method: "PATCH", body: JSON.stringify({ empresas: list }) });
    const rows = r.ok ? await r.json() : [];
    if (!rows.length) return send(res, 404, { error: "Enlace no válido o vencido." });
    return send(res, 200, { ok: true, empresas: list });
  }

  if (accion === "confirmar" || accion === "baja") {
    if (!/^[a-f0-9]{48}$/.test(token)) {
      return req.method === "POST" ? send(res, 400, { ok: false }) : redirect(res, "invalido");
    }
    if (req.method === "GET" || req.method === "HEAD") {
      res.statusCode = 303;
      res.setHeader("Location", `/boletin?accion=${accion}&t=${token}`);
      res.setHeader("Cache-Control", "no-store");
      return res.end();
    }
    if (req.method !== "POST") return send(res, 405, { error: "Método no permitido" });
    const patch = accion === "confirmar"
      ? { estado: "activo", confirmado: new Date().toISOString(), baja: null }
      : { estado: "baja", baja: new Date().toISOString() };
    const r = await db(`?token=eq.${token}`, { method: "PATCH", body: JSON.stringify(patch) });
    const rows = r.ok ? await r.json() : [];
    return send(res, rows.length ? 200 : 404, { ok: rows.length > 0 });
  }

  if (req.method !== "POST") return send(res, 405, { error: "Método no permitido" });
  const body = await readBody(req);
  const email = String(body.email || "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return send(res, 400, { error: "Escribe un correo válido." });
  if (!(await turnstileBoletin(body, req))) {
    return send(res, 400, { ok: false, error: "No pudimos verificar que no eres un robot. Recarga la página e inténtalo de nuevo." });
  }
  const generic = { ok: true, mensaje: "Te enviamos un correo para confirmar. Revisa tu bandeja de entrada (y la de spam)." };

  const found = await db(`?email=eq.${encodeURIComponent(email)}&select=estado,token`);
  const existing = found.ok ? (await found.json())[0] : null;
  if (existing?.estado === "activo") return send(res, 200, generic);
  // Per IP too: the per-address limit alone lets one client mail thousands of different strangers
  if (await rateLimited(`boletin-ip:${rateIp(req)}`, 10, 60 * 60 * 1000)) {
    return send(res, 429, { error: "Demasiadas solicitudes. Inténtalo más tarde." });
  }
  // Over the limit: same answer, and the link already sent stays valid
  if (!(await puedeEnviarConfirmacion(email))) return send(res, 200, generic);
  if (EMAIL_ENABLED && !(await cupoCorreoAnonimo("boletin"))) {
    return send(res, 503, { error: "Ahora no podemos enviar correos de confirmación. Inténtalo en una hora." });
  }

  const newToken = crypto.randomBytes(24).toString("hex");
  const row = { email, estado: "pendiente", token: newToken, origen: String(body.origen || "").slice(0, 60) || null, baja: null };
  const saved = await db("?on_conflict=email", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(row) });
  if (!saved.ok) return send(res, 500, { error: "No pudimos guardar tu correo. Inténtalo más tarde." });

  if (EMAIL_ENABLED) {
    try {
      const m = confirmEmail(`${SITE}/api/boletin?accion=confirmar&t=${newToken}`);
      await sendEmail({ to: email, ...m });
    } catch (e) {
      return send(res, 502, { error: "No pudimos enviar el correo de confirmación. Inténtalo más tarde." });
    }
  }
  return send(res, 200, generic);
}
