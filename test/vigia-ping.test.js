import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { cargarConfig, latidoVigia, pasada, secretosDe } from "../scripts/vigia.mjs";

const AHORA = new Date("2026-11-20T15:00:00Z"); // viernes 10:00 Lima
const PING = "https://hc-ping.example.invalid/11111111-2222-3333-4444-555555555555";

// Entorno mínimo para una pasada en seco: sin runs, sin incidentes, todas las fuentes responden OK.
function ioFalso({ pings = [], fetchPing = null } = {}) {
  const ok = () => new Response("ok", { status: 200 });
  return {
    gh: async () => "[]",
    fetch: async (url, opts) => {
      if (url.startsWith(PING)) {
        pings.push(url);
        if (fetchPing) return fetchPing(url, opts);
        return ok();
      }
      if (url.endsWith("/api/status")) return new Response(JSON.stringify({ backup: { fecha: "2026-11-20" } }), { status: 200 });
      if (url.includes("/api/billing")) return new Response(JSON.stringify({ paymentsEnabled: false }), { status: 200 });
      if (url.includes("smv-hechos.json")) return new Response(JSON.stringify({ actualizado: "2026-11-20T14:00:00Z" }), { status: 200 });
      return ok();
    },
    tailscale: async () => true,
    tcp: async () => true,
    esperar: async () => {},
  };
}

function conMemoria(fn, contenido = null) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vigia-ping-"));
  const memoriaFile = path.join(dir, "mem.json");
  if (contenido) fs.writeFileSync(memoriaFile, JSON.stringify(contenido));
  return Promise.resolve(fn(memoriaFile)).finally(() => fs.rmSync(dir, { recursive: true, force: true }));
}

test("pasada OK con VIGIA_PING_URL hace exactamente un GET a la URL, sin /fail", async () => {
  await conMemoria(async (memoriaFile) => {
    const pings = [];
    const texto = await pasada(AHORA, { seco: true, cfg: { pingUrl: PING }, memoriaFile, io: ioFalso({ pings }) });
    assert.deepEqual(pings, [PING]);
    assert.doesNotMatch(texto, /latido externo/);
  });
});

test("sin VIGIA_PING_URL no se hace ninguna petición de latido", async () => {
  await conMemoria(async (memoriaFile) => {
    const pings = [];
    await pasada(AHORA, { seco: true, cfg: {}, memoriaFile, io: ioFalso({ pings }) });
    assert.deepEqual(pings, []);
  });
});

test("una pasada con VIGIA_ROTO avisa en /fail y no en la URL normal", async () => {
  // Dos fallos seguidos de Telegram en la memoria previa disparan el autodiagnóstico VIGIA_ROTO
  await conMemoria(async (memoriaFile) => {
    const pings = [];
    const texto = await pasada(AHORA, { seco: true, cfg: { pingUrl: PING }, memoriaFile, io: ioFalso({ pings }) });
    assert.match(texto, /VIGIA_ROTO/);
    assert.deepEqual(pings, [`${PING}/fail`]);
  }, { telegramFallos: 2 });
});

test("si la pasada lanza, hace GET a /fail y el error sigue propagándose", async () => {
  await conMemoria(async (memoriaFile) => {
    const pings = [];
    // Un directorio inexistente hace fallar guardarMemoria: la pasada termina con excepción
    const rota = path.join(path.dirname(memoriaFile), "no-existe", "mem.json");
    await assert.rejects(pasada(AHORA, { seco: true, cfg: { pingUrl: PING }, memoriaFile: rota, io: ioFalso({ pings }) }));
    assert.deepEqual(pings, [`${PING}/fail`]);
  });
});

test("un ping que lanza no rompe la pasada: se anota en la cabecera", async () => {
  await conMemoria(async (memoriaFile) => {
    const io = ioFalso({ fetchPing: async () => { throw new Error(`fallo de red hacia ${PING}`); } });
    const texto = await pasada(AHORA, { seco: true, cfg: { pingUrl: PING }, memoriaFile, io });
    assert.match(texto, /latido externo \(/);
    assert.doesNotMatch(texto, /11111111-2222-3333-4444-555555555555/, "la URL no debe aparecer");
  });
});

test("un ping que responde error HTTP tampoco rompe la pasada", async () => {
  await conMemoria(async (memoriaFile) => {
    const io = ioFalso({ fetchPing: async () => new Response("no", { status: 500 }) });
    const texto = await pasada(AHORA, { seco: true, cfg: { pingUrl: PING }, memoriaFile, io });
    assert.match(texto, /latido externo \(HTTP 500\)/);
  });
});

test("latidoVigia nunca lanza y redacta la URL del error", async () => {
  const motivo = await latidoVigia(PING, {
    fetchImpl: async () => { throw new Error(`no conecta con ${PING}/fail`); },
  });
  assert.equal(typeof motivo, "string");
  assert.doesNotMatch(motivo, /hc-ping/);
  assert.equal(await latidoVigia(PING, { fetchImpl: async () => new Response("ok", { status: 200 }) }), null);
});

test("latidoVigia usa un tiempo máximo de 10 s", async () => {
  let signal = null;
  await latidoVigia(PING, { fetchImpl: async (url, opts) => { signal = opts.signal; return new Response("ok", { status: 200 }); } });
  assert.ok(signal, "sin AbortSignal");
  assert.equal(signal.aborted, false);
});

test("la URL del latido es secreta: cargarConfig la lee y secretosDe la incluye", () => {
  const cfg = cargarConfig({ env: { VIGIA_PING_URL: PING }, leer: () => "", home: "/nonexistent-home-vigia-test" });
  assert.equal(cfg.pingUrl, PING);
  assert.ok(secretosDe(cfg).includes(PING));
});
