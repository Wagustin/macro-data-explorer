import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import diarioHandler, { formatPreguntaObjetivo, formatFechaObjetivo } from "../api/diario.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const datosVivosPath = path.join(rootDir, "data", "daily-forecasts.json");
const fixturePath = path.join(rootDir, "test", "fixtures", "daily-forecasts.fixture.json");
const fixture = JSON.parse(fs.readFileSync(fixturePath, "utf8"));

// El handler lee data/daily-forecasts.json con fs. Redirigimos esa lectura al fixture
// sintetico para que el test no dependa de los datos que los bots reescriben a diario,
// y bloqueamos la red (SUNAT y el feed de GitHub) para que no haya llamadas reales.
function usarFixtureDiario(t) {
  const esDatosVivos = (p) => typeof p === "string" && path.resolve(p) === datosVivosPath;
  const existsOriginal = fs.existsSync;
  const readOriginal = fs.readFileSync;
  t.mock.method(fs, "existsSync", (p, ...rest) =>
    esDatosVivos(p) ? true : existsOriginal(p, ...rest)
  );
  t.mock.method(fs, "readFileSync", (p, ...rest) =>
    esDatosVivos(p) ? readOriginal(fixturePath, ...rest) : readOriginal(p, ...rest)
  );
  t.mock.method(globalThis, "fetch", async () => {
    throw new Error("red no permitida en tests");
  });
}

function createMockReqRes({ url = "/api/diario?symbol=PEN", method = "GET", headers = {} } = {}) {
  const req = {
    url,
    method,
    headers,
    query: {}
  };
  try {
    const u = new URL(url, "http://localhost");
    req.query = Object.fromEntries(u.searchParams.entries());
  } catch {}

  const headersSent = {};
  let statusCode = 200;
  let body = null;

  const res = {
    statusCode,
    setHeader(k, v) {
      headersSent[k.toLowerCase()] = v;
    },
    getHeader(k) {
      return headersSent[k.toLowerCase()];
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      body = data;
      this.ended = true;
      return this;
    },
    end(data) {
      if (data && !body) {
        try {
          body = JSON.parse(data);
        } catch {
          body = data;
        }
      }
      this.ended = true;
      return this;
    },
    get body() {
      return body;
    },
    get headersSent() {
      return headersSent;
    }
  };

  return { req, res };
}

test("GET /api/diario?symbol=PEN devuelve datos vigentes para el dólar", async (t) => {
  usarFixtureDiario(t);
  t.mock.timers.enable({ apis: ["Date"], now: new Date(`${fixture.referencia_lima.hoy}T15:00:00Z`) });
  try {
    const { req, res } = createMockReqRes({ url: "/api/diario?symbol=PEN" });
    await diarioHandler(req, res);

    assert.equal(res.statusCode, 200);
    assert.ok(res.body, "Debe tener un cuerpo de respuesta");
    assert.equal(res.body.vigente, true);
    assert.equal(res.body.symbol, "PEN");
    assert.ok(typeof res.body.ultimo_cierre === "number");
    assert.ok(res.body.manana, "Debe incluir bloque manana");
    assert.ok(res.body.manana.p10 > 0);
    assert.ok(res.body.manana.p50 > 0);
    assert.ok(res.body.manana.p90 > 0);
    assert.ok(res.body.semana, "Debe incluir bloque semana");
    assert.ok(res.body.semana.p10 > 0);
    assert.ok(res.body.semana.p90 > 0);
    assert.ok(res.body.pregunta, "Debe incluir pregunta sincronizada");
    // Comprueba que la respuesta sale del fixture y no de data/ en vivo
    assert.equal(res.body.ultimo_cierre, fixture.simbolos.PEN.ultimo_cierre, "El cierre debe venir del fixture");
    assert.equal(res.body.manana.fecha_objetivo, fixture.simbolos.PEN.manana.fecha_objetivo, "La fecha de mañana debe venir del fixture");
  } finally {
    t.mock.timers.reset();
  }
});

test("formatPreguntaObjetivo genera preguntas según cercanía temporal", () => {
  assert.equal(formatPreguntaObjetivo("2026-11-04", "2026-11-04"), "¿A cuánto cerrará el dólar hoy?");
  assert.equal(formatPreguntaObjetivo("2026-11-05", "2026-11-04"), "¿A cuánto estará el dólar mañana?");
  assert.equal(formatPreguntaObjetivo("2026-11-09", "2026-11-06"), "¿A cuánto cerrará el dólar el lunes 9 nov?");
});

test("GET /api/diario con símbolo desconocido responde vigente: false", async (t) => {
  usarFixtureDiario(t);
  const { req, res } = createMockReqRes({ url: "/api/diario?symbol=NONEXISTENT" });
  await diarioHandler(req, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.vigente, false);
});

test("GET /api/diario maneja OPTIONS y CORS correctamente", async () => {
  const { req, res } = createMockReqRes({
    url: "/api/diario?symbol=PEN",
    method: "OPTIONS",
    headers: { origin: "https://perdata.site" }
  });
  await diarioHandler(req, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.headersSent["access-control-allow-origin"], "https://perdata.site");
});
