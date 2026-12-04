import test, { mock } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

process.env.SUPABASE_URL = "https://test.supabase.co";
process.env.SUPABASE_SERVICE_KEY = "service-key-test";
process.env.RESEND_API_KEY = "re_test_key";
process.env.EMAIL_FROM = "PerData <no-reply@perdata.site>";
process.env.APP_URL = "https://perdata.site";
process.env.ANON_EMAIL_HOURLY_CAP = "3";

const authHandler = (await import("../api/auth.js")).default;
const boletinHandler = (await import("../api/boletin.js")).default;
const { sendEmail, trialEndingEmail } = await import("../api/_lib/email.js");

const originalFetch = globalThis.fetch;
const sent = [];
const generateLinkCalls = [];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
}

globalThis.fetch = async (url, init = {}) => {
  const u = new URL(String(url));
  const body = init.body ? JSON.parse(init.body) : {};
  if (u.hostname === "api.resend.com") {
    sent.push(body);
    return json({ id: `email_${sent.length}` });
  }
  if (u.pathname === "/auth/v1/admin/generate_link") {
    generateLinkCalls.push(body);
    const id = crypto.randomUUID();
    const hashed = crypto.randomBytes(24).toString("base64url");
    return json({ id, email: body.email, created_at: new Date().toISOString(), email_confirmed_at: null, hashed_token: hashed });
  }
  if (u.pathname === "/rest/v1/users") return json([]);
  if (u.pathname === "/rest/v1/boletin_suscriptores") {
    return json((init.method || "GET") === "GET" ? [] : [body]);
  }
  return json({ msg: `unmocked ${u.pathname}` }, 404);
};

function makeRes() {
  return {
    headers: {},
    setHeader(n, v) { this.headers[n] = v; },
    getHeader(n) { return this.headers[n]; },
    end(b) { this.body = b; }
  };
}

async function callAuth(body, ip) {
  const res = makeRes();
  await authHandler({ method: "POST", url: "/api/auth", headers: { host: "perdata.site", "cf-connecting-ip": ip }, body }, res);
  return { status: res.statusCode, data: JSON.parse(res.body) };
}

async function callBoletin(body, ip) {
  const res = makeRes();
  await boletinHandler({ method: "POST", url: "/api/boletin", headers: { host: "perdata.site", "cf-connecting-ip": ip }, body }, res);
  return { status: res.statusCode, data: JSON.parse(res.body) };
}

test("tope horario de correos anónimos: bloquea tras 3, no afecta Stripe, y se recupera a los 61 min", async () => {
  mock.timers.enable({ apis: ["Date"], now: new Date("2026-06-01T12:00:00Z") });
  const originalError = console.error;
  console.error = () => {};
  try {
    for (let i = 1; i <= 3; i++) {
      const r = await callAuth(
        { action: "signup", email: `alta-${i}@ejemplo.pe`, password: "clave-segura-1", name: `User ${i}` },
        `198.51.100.${i}`
      );
      assert.equal(r.status, 200);
    }
    assert.equal(sent.length, 3);

    // Cuarta alta: 503 y ningún correo
    const cuarta = await callAuth(
      { action: "signup", email: "alta-4@ejemplo.pe", password: "clave-segura-1", name: "User 4" },
      "198.51.100.4"
    );
    assert.equal(cuarta.status, 503);
    assert.equal(cuarta.data.error, "Ahora no podemos enviar correos de confirmación. Inténtalo en una hora.");
    assert.equal(sent.length, 3);

    // forgot después: 200 genérico pero no genera enlace ni envía
    const glBefore = generateLinkCalls.length;
    const forgotRes = await callAuth({ action: "forgot", email: "recupera@ejemplo.pe" }, "198.51.100.5");
    assert.equal(forgotRes.status, 200);
    assert.equal(generateLinkCalls.length, glBefore);
    assert.equal(sent.length, 3);

    // Boletín anónimo tampoco envía mientras el tope está lleno
    const bolRes = await callBoletin({ email: "boletin-tope@ejemplo.pe" }, "198.51.100.6");
    assert.equal(bolRes.status, 503);
    assert.equal(bolRes.data.error, "Ahora no podemos enviar correos de confirmación. Inténtalo en una hora.");
    assert.equal(sent.length, 3);

    // Aviso de Stripe vía sendEmail no consume ni queda bloqueado por cupoCorreoAnonimo
    await sendEmail({ to: "cliente@ejemplo.pe", ...trialEndingEmail("Ana", "10 de junio", "month") });
    assert.equal(sent.length, 4);

    // Avanzar 61 minutos: se recupera el cupo y la siguiente alta envía
    mock.timers.tick(61 * 60 * 1000);
    const quinta = await callAuth(
      { action: "signup", email: "alta-5@ejemplo.pe", password: "clave-segura-1", name: "User 5" },
      "198.51.100.7"
    );
    assert.equal(quinta.status, 200);
    assert.equal(sent.length, 5);
  } finally {
    console.error = originalError;
    mock.timers.reset();
    globalThis.fetch = originalFetch;
  }
});
