import test from "node:test";
import assert from "node:assert/strict";
import { leerCrudo } from "../scripts/watchdog.js";

const cola = (...respuestas) => {
  let n = 0;
  const f = async () => {
    const r = respuestas[Math.min(n++, respuestas.length - 1)];
    if (r instanceof Error) throw r;
    return new Response("{}", { status: r });
  };
  f.llamadas = () => n;
  return f;
};

test("leerCrudo: un 503 o un error de red pasajero se reintenta", async () => {
  const f = cola(503, new Error("fetch failed"), 200);
  assert.equal((await leerCrudo("u", { fetchImpl: f, espera: 0 })).status, 200);
  assert.equal(f.llamadas(), 3);
});

test("leerCrudo: un fallo que persiste llega al chequeo tras 3 intentos", async () => {
  const f = cola(503);
  assert.equal((await leerCrudo("u", { fetchImpl: f, espera: 0 })).status, 503);
  assert.equal(f.llamadas(), 3);
  await assert.rejects(leerCrudo("u", { fetchImpl: cola(new Error("sin red")), espera: 0 }), /sin red/);
});

test("leerCrudo: un 404 no se reintenta", async () => {
  const f = cola(404);
  assert.equal((await leerCrudo("u", { fetchImpl: f, espera: 0 })).status, 404);
  assert.equal(f.llamadas(), 1);
});
