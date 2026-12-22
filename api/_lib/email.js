/**
 * PerData - Transactional email via Resend's REST API (no SDK).
 * Needs RESEND_API_KEY and EMAIL_FROM (a sender on a domain verified in Resend).
 */

import { rateLimited } from "./session.js";

const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
const EMAIL_FROM = process.env.EMAIL_FROM || "";

export const EMAIL_ENABLED = !!(RESEND_API_KEY && EMAIL_FROM);

const HORA_MS = 60 * 60 * 1000;
// Topes por flujo (por hora). ANON_EMAIL_HOURLY_CAP_<FLUJO> los cambia sin tocar el código.
// El reenvío de activación (api/auth.js sendActivationLink) solo ocurre dentro del alta y ya gastó el cupo de "signup".
const TOPES_FLUJO = { boletin: 15, signup: 15, forgot: 10 };

// Sin flujo: solo el tope global (ANON_EMAIL_HOURLY_CAP). Con flujo: primero su tope propio, y solo si
// hay cupo el global, para que un flujo agotado no consuma el cupo de los demás.
export async function cupoCorreoAnonimo(flujo) {
  if (flujo) {
    const tope = Number(process.env[`ANON_EMAIL_HOURLY_CAP_${flujo.toUpperCase()}`]) || TOPES_FLUJO[flujo] || 10;
    if (await rateLimited(`correo-anonimo:${flujo}:hora`, tope, HORA_MS)) {
      console.error(`[email] tope horario del flujo ${flujo} alcanzado`);
      return false;
    }
  }
  const tope = Number(process.env.ANON_EMAIL_HOURLY_CAP) || 40;
  const sinCupo = await rateLimited("correo-anonimo:hora", tope, HORA_MS);
  if (sinCupo) console.error("[email] tope horario de correos anónimos alcanzado");
  return !sinCupo;
}

export async function sendEmail({ to, subject, html, text }) {
  if (!EMAIL_ENABLED) throw new Error("Email provider not configured");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: EMAIL_FROM, to: [to], subject, html, text }),
    signal: AbortSignal.timeout(10000)
  });
  if (!res.ok) {
    throw new Error(`Resend HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  return res.json();
}

export function passwordResetEmail(link) {
  return {
    subject: "Restablece tu contraseña de PerData",
    text: `Hola:\n\nRecibimos una solicitud para restablecer tu contraseña. Abre este enlace (vence en 1 hora):\n\n${link}\n\nSi no fuiste tú, ignora este correo; tu contraseña no cambiará.\n\nPerData`,
    html: `<div style="background:#F5F1E8;padding:28px 16px"><div style="max-width:480px;margin:0 auto;font-family:Helvetica,Arial,sans-serif;color:#1B1916">
  <p style="font-family:Georgia,serif;font-style:italic;font-weight:600;font-size:26px;margin:0 0 20px">PerData</p>
  <p style="margin:0 0 12px;font-size:16px">Hola:</p>
  <p style="margin:0 0 20px;font-size:16px;line-height:1.5">Recibimos una solicitud para restablecer tu contraseña. El enlace vence en 1 hora.</p>
  <p style="margin:0 0 24px"><a href="${link}" style="display:inline-block;background:#1B1916;color:#F5F1E8;text-decoration:none;font-weight:600;padding:13px 24px">Elegir nueva contraseña</a></p>
  <p style="margin:0;color:#5E584E;font-size:13px;line-height:1.5">Si no fuiste tú, ignora este correo; tu contraseña no cambiará.<br>Equipo de PerData</p>
</div></div>`
  };
}

// Link that activates a new account. `link` already carries the token. No name in greeting (may come from a third party).
export function confirmEmailEmail(link) {
  return {
    subject: "Confirma tu correo de PerData",
    text: `Hola:\n\nPara activar tu cuenta de PerData, confirma que este correo es tuyo. El enlace vence en 1 hora:\n\n${link}\n\nSi no creaste esta cuenta, ignora este correo.\n\nPerData`,
    html: `<div style="background:#F5F1E8;padding:28px 16px"><div style="max-width:480px;margin:0 auto;font-family:Helvetica,Arial,sans-serif;color:#1B1916">
  <p style="font-family:Georgia,serif;font-style:italic;font-weight:600;font-size:26px;margin:0 0 20px">PerData</p>
  <p style="margin:0 0 12px;font-size:16px">Hola:</p>
  <p style="margin:0 0 20px;font-size:16px;line-height:1.5">Para activar tu cuenta de PerData, confirma que este correo es tuyo. El enlace vence en 1 hora.</p>
  <p style="margin:0 0 24px"><a href="${link}" style="display:inline-block;background:#1B1916;color:#F5F1E8;text-decoration:none;font-weight:600;padding:13px 24px">Confirmar mi correo</a></p>
  <p style="margin:0;color:#5E584E;font-size:13px;line-height:1.5">Si no creaste esta cuenta, ignora este correo.<br>Equipo de PerData</p>
</div></div>`
  };
}

// Sent when someone signs up again with an address still waiting for confirmation: the owner of the
// address chooses the password with this link. No name in the greeting (it may come from a third party).
export function activateAccountEmail(link) {
  return {
    subject: "Activa tu cuenta de PerData",
    text: `Hola:\n\nPara activar tu cuenta de PerData, elige tu contraseña con este enlace (vence en 1 hora):\n\n${link}\n\nSi no creaste esta cuenta, ignora este correo.\n\nPerData`,
    html: `<div style="background:#F5F1E8;padding:28px 16px"><div style="max-width:480px;margin:0 auto;font-family:Helvetica,Arial,sans-serif;color:#1B1916">
  <p style="font-family:Georgia,serif;font-style:italic;font-weight:600;font-size:26px;margin:0 0 20px">PerData</p>
  <p style="margin:0 0 12px;font-size:16px">Hola:</p>
  <p style="margin:0 0 20px;font-size:16px;line-height:1.5">Para activar tu cuenta de PerData, elige tu contraseña. El enlace vence en 1 hora.</p>
  <p style="margin:0 0 24px"><a href="${link}" style="display:inline-block;background:#1B1916;color:#F5F1E8;text-decoration:none;font-weight:600;padding:13px 24px">Elegir mi contraseña</a></p>
  <p style="margin:0;color:#5E584E;font-size:13px;line-height:1.5">Si no creaste esta cuenta, ignora este correo.<br>Equipo de PerData</p>
</div></div>`
  };
}

// Advance notice before the 7-day Boletín trial ends. The caller fills the
// end date; the charge is the Boletín price for the interval bought.
export function trialEndingEmail(name, endDate, interval) {
  const greeting = name ? `Hola, ${name}:` : "Hola:";
  const amount = interval === "year" ? "US$ 15 al año" : "US$ 1.99 al mes";
  return {
    subject: "Tu prueba del plan Boletín termina pronto",
    text: `${greeting}\n\nTu prueba gratuita del plan Boletín termina el ${endDate}.\n\nSi no cancelas antes, se cobrará ${amount} hasta que canceles.\n\nCancela antes desde https://perdata.site/cuenta si no lo quieres.\n\nEl equipo de PerData`,
    html: `<div style="background:#F5F1E8;padding:28px 16px"><div style="max-width:480px;margin:0 auto;font-family:Helvetica,Arial,sans-serif;color:#1B1916">
  <p style="font-family:Georgia,serif;font-style:italic;font-weight:600;font-size:26px;margin:0 0 20px">PerData</p>
  <p style="margin:0 0 12px;font-size:16px">${greeting.replace(/</g, "&lt;")}</p>
  <p style="margin:0 0 20px;font-size:16px;line-height:1.5">Tu prueba gratuita del plan Boletín termina el <strong>${endDate}</strong>.</p>
  <p style="margin:0 0 24px;font-size:16px;line-height:1.5">Si no cancelas antes, se cobrará <strong>${amount}</strong> hasta que canceles.</p>
  <p style="margin:0 0 24px"><a href="https://perdata.site/cuenta" style="display:inline-block;background:#1B1916;color:#F5F1E8;text-decoration:none;font-weight:600;padding:13px 24px">Cancelar desde Mi cuenta</a></p>
  <p style="margin:0;color:#5E584E;font-size:13px;line-height:1.5">El equipo de PerData</p>
</div></div>`
  };
}
