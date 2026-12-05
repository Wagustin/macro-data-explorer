import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { formatShareholdersDate, shareholdersSourceHtml } from "../scripts/build-empresas-html.js";

test("build-empresas-html: formatea la fecha de actualización de accionistas y la omite si falta", () => {
  assert.equal(formatShareholdersDate("2026-10-15T18:30:00.000Z"), "15 de octubre de 2026");
  assert.equal(formatShareholdersDate("2026-03-04"), "4 de marzo de 2026");
  assert.equal(formatShareholdersDate(""), "");
  assert.equal(formatShareholdersDate(null), "");
  assert.equal(formatShareholdersDate("no-es-fecha"), "");

  assert.equal(
    shareholdersSourceHtml("2026-10-15T18:30:00.000Z"),
    'Fuente: Superintendencia del Mercado de Valores (SMV), Datos Abiertos bajo licencia ODC-BY · datos al <span class="mono tnum">15 de octubre de 2026</span>.',
  );
  for (const vacia of [undefined, null, "", "invalida"]) {
    const html = shareholdersSourceHtml(vacia);
    assert.equal(html, "Fuente: Superintendencia del Mercado de Valores (SMV), Datos Abiertos bajo licencia ODC-BY.");
    assert.ok(!html.includes("datos al"));
  }
});

async function ejecutarFichaEmpresa(accionistasPayload) {
  const html = fs.readFileSync(new URL("../empresa.html", import.meta.url), "utf8");
  assert.match(html, /\.shareholders-source\s+\.mono\s*\{[^}]*font-variant-numeric:\s*tabular-nums/);
  const match = html.match(/<!-- Page Logic -->\s*<script>([\s\S]*?)<\/script>\s*<!-- Auth -->/);
  assert.ok(match, "se encontró el bloque Page Logic en empresa.html");

  const elements = new Map();
  const makeEl = () => {
    const classes = new Set(["hidden"]);
    return {
      innerHTML: "",
      textContent: "",
      style: {},
      classList: {
        add: (...c) => c.forEach((x) => classes.add(x)),
        remove: (...c) => c.forEach((x) => classes.delete(x)),
        toggle: (c, force) => (force === undefined
          ? (classes.has(c) ? (classes.delete(c), false) : (classes.add(c), true))
          : (force ? classes.add(c) : classes.delete(c), Boolean(force))),
        contains: (c) => classes.has(c),
      },
      setAttribute: () => {},
    };
  };
  const getEl = (id) => {
    if (!elements.has(id)) elements.set(id, makeEl());
    return elements.get(id);
  };

  const fetchMock = async (url) => {
    if (url === "/data/empresas.json") {
      return {
        ok: true,
        json: async () => ({
          emisores: [{
            codigoBVL: "999",
            razonSocial: "EMPRESA PRUEBA S.A.A.",
            sector: "INDUSTRIALES",
            negociadaUltimos12m: true,
            fechaUltimaNegociacion: "2026-10-10",
            valores: [{ nemonico: "TESTC1", moneda: "S/", fechaUltimaNegociacion: "2026-10-10" }],
          }],
        }),
      };
    }
    if (url === "/data/empresas-estado.json") {
      return {
        ok: true,
        json: async () => ({
          emisores: { "999": { estado: "poca_liquidez", nemonico: "TESTC1", ultima_fecha: "2026-10-10", ultimo_cierre: 12.5, moneda: "S/" } },
        }),
      };
    }
    if (url === "/data/smv-accionistas.json") {
      return { ok: true, json: async () => accionistasPayload };
    }
    if (url === "/data/empresas-ruc.json") {
      return { ok: true, json: async () => ({ 999: "20123456789" }) };
    }
    if (String(url).includes("smv-hechos.json")) {
      return { ok: true, json: async () => ({ hechos: {} }) };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  };

  const context = {
    window: { location: { pathname: "/empresa/TESTC1", search: "" } },
    document: {
      title: "",
      getElementById: getEl,
      querySelector: () => null,
      querySelectorAll: () => [],
    },
    fetch: fetchMock,
    URLSearchParams,
    Intl,
    Date,
    Number,
    String,
    Array,
    Object,
    Set,
    Promise,
    encodeURIComponent,
    decodeURIComponent,
    console: { warn: () => {}, error: () => {} },
  };
  vm.runInNewContext(match[1], context);
  await new Promise((resolve) => setImmediate(resolve));
  await new Promise((resolve) => setImmediate(resolve));
  return elements.get("shareholdersSource");
}

test("empresa.html: muestra «datos al <fecha>» en #shareholdersSource con mono/tabular-nums y nada si falta la fecha", async () => {
  const baseEmisores = {
    20123456789: {
      accionistas: [{ nombre: "ACCIONISTA UNO S.A.", nacionalidad: "PERU", desde: "2025-01-10", pct: 45.5 }],
    },
  };

  const conFecha = await ejecutarFichaEmpresa({
    actualizado: "2026-10-15T18:30:00.000Z",
    emisores: baseEmisores,
  });
  assert.match(conFecha.innerHTML, /datos al <span class="mono tnum">15 de octubre de 2026<\/span>$/);

  const sinFecha = await ejecutarFichaEmpresa({ emisores: baseEmisores });
  assert.ok(!sinFecha.innerHTML.includes("datos al"));
  assert.ok(!/undefined|null|Invalid Date/.test(sinFecha.innerHTML));

  const fechaInvalida = await ejecutarFichaEmpresa({ actualizado: "no-es-fecha", emisores: baseEmisores });
  assert.ok(!fechaInvalida.innerHTML.includes("datos al"));
  assert.ok(!/Invalid Date/.test(fechaInvalida.innerHTML));
});
