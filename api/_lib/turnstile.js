// Cloudflare Turnstile: comprueba el token que manda el formulario.
// Sin TURNSTILE_SECRET_KEY no hace nada. Con TURNSTILE_ENFORCE="1" exige token siempre;
// con TURNSTILE_ENFORCE="signup" solo lo exige cuando accion === "signup".
// Con cualquier otro valor, un token ausente se acepta y se anota (solo se rechaza un token inválido).
export async function turnstileOk(token, ip, accion = "") {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) {
    const enforce = process.env.TURNSTILE_ENFORCE;
    if (enforce === "1" || (enforce === "signup" && accion === "signup")) return false;
    console.warn("[turnstile] petición sin token", accion);
    return true;
  }
  try {
    const body = new URLSearchParams({ secret, response: String(token).slice(0, 2048) });
    if (ip) body.set("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const d = await r.json();
    return d.success === true;
  } catch (e) {
    // Si la verificación de Cloudflare no responde, no bloqueamos a la gente
    console.error("[turnstile]", e.message);
    return true;
  }
}
