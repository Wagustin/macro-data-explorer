import test from "node:test";
import assert from "node:assert/strict";
import { URL_SMV } from "../scripts/fetch-smv-open.js";
import { checkAccionistasSmv, procesarWatchdog } from "../scripts/watchdog.js";

const NOW = Date.parse("2026-12-01T12:00:00Z");

test("checkAccionistasSmv: datos al día no consultan URL_SMV", async () => {
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(url);
    return new Response(JSON.stringify({ actualizado: new Date(NOW - 3 * 864e5).toISOString() }), { status: 200 });
  };
  const res = await checkAccionistasSmv({ fetchImpl, now: NOW });
  assert.equal(res, "actualizado hace 72 h");
  assert.equal(urls.length, 1);
});

test("checkAccionistasSmv: fichero viejo y fuente HTTP no 2xx devuelve AVISO con fecha", async () => {
  const fecha = "2026-11-25T22:31:36.307Z";
  for (const status of [404, 503]) {
    const urls = [];
    const fetchImpl = async (url) => {
      urls.push(url);
      if (url.startsWith("https://raw.githubusercontent.com/")) {
        return new Response(JSON.stringify({ actualizado: fecha }), { status: 200 });
      }
      assert.equal(url, URL_SMV);
      return new Response("Not Found", { status });
    };
    const res = await checkAccionistasSmv({ fetchImpl, now: NOW });
    assert.deepEqual(res, { aviso: true, info: `fuente externa caída (HTTP ${status}); datos del ${fecha}` });
    assert.equal(urls.length, 2);
  }
});

test("checkAccionistasSmv: fichero viejo y error de red o timeout devuelve AVISO con fecha", async () => {
  const fecha = "2026-11-25T22:31:36.307Z";
  for (const [err, esperado] of [
    [new TypeError("fetch failed"), "error de red"],
    [Object.assign(new Error("timed out"), { name: "TimeoutError" }), "timeout"],
  ]) {
    const fetchImpl = async (url) => {
      if (url.startsWith("https://raw.githubusercontent.com/")) {
        return new Response(JSON.stringify({ actualizado: fecha }), { status: 200 });
      }
      throw err;
    };
    const res = await checkAccionistasSmv({ fetchImpl, now: NOW });
    assert.deepEqual(res, { aviso: true, info: `fuente externa caída (${esperado}); datos del ${fecha}` });
  }
});

test("checkAccionistasSmv: fichero viejo y fuente 2xx falla como proceso propio", async () => {
  const fecha = "2026-11-25T22:31:36.307Z";
  const fetchImpl = async (url) => {
    if (url.startsWith("https://raw.githubusercontent.com/")) {
      return new Response(JSON.stringify({ actualizado: fecha }), { status: 200 });
    }
    return new Response("{}", { status: 200 });
  };
  await assert.rejects(
    () => checkAccionistasSmv({ fetchImpl, now: NOW }),
    new RegExp(`actualizado hace 6 días \\(${fecha}\\)`),
  );
});

test("procesarWatchdog: AVISO no falla, cierra incidencia abierta y no bloquea avisos de fallos nuevos", async () => {
  const logs = [];
  const ghCalls = [];
  const emails = [];
  const ghOpen = async (method, p) => {
    ghCalls.push([method, p]);
    // La API de GitHub siempre devuelve `title`; la incidencia #42 es un fallo real («Incidencia: …»).
    if (method === "GET" && p.startsWith("/issues?state=open")) return [{ number: 42, title: "Incidencia: Cotizaciones de Lima (SMV)", html_url: "https://github.com/o/r/issues/42" }];
    if (method === "GET") return [];
    return {};
  };
  const resAviso = await procesarWatchdog({
    checksList: [
      ["Portada", async () => "100 ms"],
      ["Accionistas (SMV)", async () => ({ aviso: true, info: "fuente externa caída (HTTP 404); datos del 2026-11-25T22:31:36.307Z" })],
    ],
    dry: false,
    token: "tok",
    repo: "o/r",
    ghImpl: ghOpen,
    emailImpl: async (s, t) => emails.push({ s, t }),
    log: (m) => logs.push(m),
  });
  assert.equal(resAviso.exitCode, 0);
  assert.equal(resAviso.failed.length, 0);
  assert.match(resAviso.report, /^OK     Portada: 100 ms\nAVISO  Accionistas \(SMV\): fuente externa caída \(HTTP 404\); datos del 2026-11-25T22:31:36\.307Z$/);
  // Nuevo contrato (aviso diario de fuente externa): con un AVISO activo no se cierra la incidencia
  // de fallo a la primera; se lee su historial y se deja el aviso diario como comentario (sin correo).
  // El cierre con «Recuperado» ocurre cuando deja de haber avisos (ver test de recuperación).
  assert.ok(ghCalls.some(([m, p]) => m === "GET" && p.startsWith("/issues/42/comments")));
  assert.ok(ghCalls.some(([m, p]) => m === "POST" && p === "/issues/42/comments"));
  assert.ok(!ghCalls.some(([m, p]) => m === "PATCH" && p === "/issues/42"));
  assert.equal(emails.length, 0);

  // Con la incidencia previa cerrada, un fallo nuevo abre incidencia y envía correo sin marcar AVISO como fallo.
  const ghNewCalls = [];
  const newEmails = [];
  const resNuevo = await procesarWatchdog({
    checksList: [
      ["Portada", async () => { throw new Error("HTTP 500"); }],
      ["Accionistas (SMV)", async () => ({ aviso: true, info: "fuente externa caída (HTTP 404); datos del 2026-11-25T22:31:36.307Z" })],
    ],
    dry: false,
    token: "tok",
    repo: "o/r",
    ghImpl: async (method, p) => {
      ghNewCalls.push([method, p]);
      if (method === "GET") return [];
      return { html_url: "https://github.com/o/r/issues/43" };
    },
    emailImpl: async (s, t) => newEmails.push({ s, t }),
    log: () => {},
  });
  assert.equal(resNuevo.exitCode, 1);
  assert.equal(resNuevo.failed.map((f) => f.name).join(","), "Portada");
  assert.deepEqual(ghNewCalls, [
    ["GET", "/issues?state=open&labels=watchdog&per_page=1"],
    ["POST", "/issues"],
  ]);
  assert.equal(newEmails[0].s, "PerData: Incidencia: Portada");
});
