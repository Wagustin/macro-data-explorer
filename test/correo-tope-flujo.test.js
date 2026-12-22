import test, { mock } from "node:test";
import assert from "node:assert/strict";

// Topes de correo anónimo por flujo. El almacén es el de memoria de session.js (sin PERDATA_DB).
delete globalThis.PERDATA_DB;
const { cupoCorreoAnonimo } = await import("../api/_lib/email.js");

const CLAVES = ["ANON_EMAIL_HOURLY_CAP", "ANON_EMAIL_HOURLY_CAP_FORGOT", "ANON_EMAIL_HOURLY_CAP_BOLETIN", "ANON_EMAIL_HOURLY_CAP_SIGNUP", "ANON_EMAIL_HOURLY_CAP_ACTIVAR"];
const originalEnv = Object.fromEntries(CLAVES.map((k) => [k, process.env[k]]));
const originalError = console.error;
const logs = [];

// Reloj único y creciente: cada fase avanza 61 min para que los contadores de la anterior caduquen.
mock.timers.enable({ apis: ["Date"], now: new Date("2026-06-01T12:00:00Z") });
function nuevaHora() {
  mock.timers.tick(61 * 60 * 1000);
}

test.beforeEach(() => {
  logs.length = 0;
  console.error = (...args) => logs.push(args.join(" "));
  for (const k of CLAVES) delete process.env[k];
});

test.afterEach(() => {
  console.error = originalError;
  for (const k of CLAVES) {
    if (originalEnv[k] === undefined) delete process.env[k];
    else process.env[k] = originalEnv[k];
  }
});

test("agotar el tope de forgot no impide boletin", async () => {
  process.env.ANON_EMAIL_HOURLY_CAP = "100";
  process.env.ANON_EMAIL_HOURLY_CAP_FORGOT = "2";
  assert.equal(await cupoCorreoAnonimo("forgot"), true);
  assert.equal(await cupoCorreoAnonimo("forgot"), true);
  assert.equal(await cupoCorreoAnonimo("forgot"), false, "el tercero supera el tope de forgot");
  assert.equal(await cupoCorreoAnonimo("boletin"), true, "boletin tiene su propio cupo");
  assert.ok(logs.some((l) => l.includes("flujo forgot")), "el log nombra el tope alcanzado");
  assert.ok(!logs.some((l) => l.includes("@")), "el log no incluye correos");
});

test("un flujo agotado no consume el cupo global", async () => {
  nuevaHora();
  process.env.ANON_EMAIL_HOURLY_CAP = "2";
  process.env.ANON_EMAIL_HOURLY_CAP_FORGOT = "1";
  assert.equal(await cupoCorreoAnonimo("forgot"), true);
  assert.equal(await cupoCorreoAnonimo("forgot"), false);
  assert.equal(await cupoCorreoAnonimo("boletin"), true, "el segundo cupo global sigue libre");
  assert.equal(await cupoCorreoAnonimo("boletin"), false, "ahora sí se agota el global");
});

test("agotar el global bloquea a todos los flujos y a la llamada sin flujo", async () => {
  nuevaHora();
  process.env.ANON_EMAIL_HOURLY_CAP = "2";
  assert.equal(await cupoCorreoAnonimo("signup"), true);
  assert.equal(await cupoCorreoAnonimo(), true);
  assert.equal(await cupoCorreoAnonimo("activar"), false);
  assert.equal(await cupoCorreoAnonimo("forgot"), false);
  assert.equal(await cupoCorreoAnonimo(), false);
  assert.ok(logs.some((l) => l.includes("correos anónimos")), "el log nombra el tope global");
});

test("sin variables, los topes por defecto son boletin 15, signup 15, forgot 10, activar 10", async () => {
  nuevaHora();
  for (let i = 0; i < 10; i++) assert.equal(await cupoCorreoAnonimo("forgot"), true);
  assert.equal(await cupoCorreoAnonimo("forgot"), false, "la undécima de forgot se bloquea");
  for (let i = 0; i < 10; i++) assert.equal(await cupoCorreoAnonimo("activar"), true);
  assert.equal(await cupoCorreoAnonimo("activar"), false);
  for (let i = 0; i < 15; i++) assert.equal(await cupoCorreoAnonimo("boletin"), true);
  assert.equal(await cupoCorreoAnonimo("boletin"), false);
});
