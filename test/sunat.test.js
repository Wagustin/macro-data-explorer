import test from "node:test";
import assert from "node:assert/strict";
import { parseTxt, elegirSunat, getSunat, _resetSunatCache } from "../api/_lib/sunat.js";

test("parseTxt lee la línea oficial y rechaza otra cosa", () => {
  assert.deepEqual(parseTxt("03/12/2099|3.471|3.477|\n"), ["2099-12-03", 3.471, 3.477]);
  assert.equal(parseTxt("<html>error</html>"), null);
  assert.equal(parseTxt(null), null);
});

test("elegirSunat toma el más reciente y nunca uno futuro, viejo o incoherente", () => {
  const puntos = [["2099-12-01", 3.46, 3.47], ["2099-12-02", 3.468, 3.476], ["2099-12-04", 3.5, 3.51], ["2099-12-03", 3.5, 3.4]];
  assert.deepEqual(elegirSunat(puntos, "2099-12-03"), { fecha: "2099-12-02", compra: 3.468, venta: 3.476 });
  assert.equal(elegirSunat([["2099-11-20", 3.4, 3.41]], "2099-12-03"), null);
});

test("getSunat usa el TXT del día y, si cae, la copia del repositorio", async (t) => {
  const pedidas = [];
  t.mock.method(globalThis, "fetch", async (url) => {
    pedidas.push(url);
    return new Response("03/12/2099|3.471|3.477|");
  });
  _resetSunatCache();
  assert.deepEqual(await getSunat("2099-12-03"), { fecha: "2099-12-03", compra: 3.471, venta: 3.477 });
  assert.equal(pedidas.length, 1);

  globalThis.fetch.mock.mockImplementation(async (url) =>
    url.endsWith(".txt")
      ? new Response("no", { status: 503 })
      : new Response(JSON.stringify({ serie: [["2099-12-02", 3.468, 3.476]] })));
  _resetSunatCache();
  assert.equal((await getSunat("2099-12-03")).fecha, "2099-12-02");

  globalThis.fetch.mock.mockImplementation(async () => { throw new Error("sin red"); });
  _resetSunatCache();
  assert.equal(await getSunat("2099-12-03"), null);
  _resetSunatCache();
});
