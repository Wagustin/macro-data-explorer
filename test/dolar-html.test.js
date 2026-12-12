import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { cargarPronosticoMensual } from "../scripts/build-dolar-html.js";

test("cargarPronosticoMensual usa respaldo local pen-x.json cuando falla el fetch a perdata.site", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dolar-html-"));
  const forecastPath = path.join(dir, "pen-x.json");
  const fixture = {
    symbol: "PEN=X",
    horizonMonths: 1,
    horizonDate: "2027-01-31",
    quantiles: { p10: 3.41, p25: 3.44, p50: 3.47, p75: 3.5, p90: 3.53 },
    calibration: { coverage80: 80.0, n: 827 },
  };
  fs.writeFileSync(forecastPath, JSON.stringify(fixture), "utf8");

  const origWarn = console.warn;
  console.warn = () => {};
  try {
    const res = await cargarPronosticoMensual({
      fetchImpl: async () => {
        throw new Error("network down");
      },
      forecastPath,
    });
    assert.deepEqual(res.quantiles, fixture.quantiles);
    assert.equal(res.horizonDate, "2027-01-31");
    assert.deepEqual(res.calibration, fixture.calibration);
  } finally {
    console.warn = origWarn;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("cargarPronosticoMensual devuelve null si fallan red y archivo local", async () => {
  const origWarn = console.warn;
  console.warn = () => {};
  try {
    const res = await cargarPronosticoMensual({
      fetchImpl: async () => new Response("err", { status: 503 }),
      forecastPath: path.join(os.tmpdir(), "no-existe-pen-x-12345.json"),
    });
    assert.equal(res, null);
  } finally {
    console.warn = origWarn;
  }
});
