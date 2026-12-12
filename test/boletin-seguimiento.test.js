import test from "node:test";
import assert from "node:assert/strict";

import {
  normalizarNemoSeguimiento,
  buscarEmisorYValor,
  seleccionarEmpresasEnvio,
  cargarPlanesPagos,
  cargarSuscriptores,
  leerYaEnviados,
} from "../scripts/lib/boletin-envio.js";

const EMISORES_FIXTURE = [
  {
    codigoBVL: "21200",
    razonSocial: "ALICORP S.A.A.",
    valores: [
      { nemonico: "ALICORC1", moneda: "S/", simbolo_proyeccion: "ALICORC1.LM" },
    ],
  },
  {
    codigoBVL: "21700",
    razonSocial: "COMPAÑÍA DE MINAS BUENAVENTURA S.A.A.",
    valores: [
      { nemonico: "BUENAVI1", moneda: "S/", simbolo_proyeccion: "BUENAVI1.LM" },
      { nemonico: "BVN", moneda: "US$", simbolo_proyeccion: "BVN" },
    ],
  },
];

test("normalizarNemoSeguimiento y buscarEmisorYValor resuelven .LM sin mezclar BVN con BUENAVI1.LM", () => {
  assert.equal(normalizarNemoSeguimiento("alicorc1.lm"), "ALICORC1");
  assert.equal(normalizarNemoSeguimiento("BVN"), "BVN");

  const alicorp = buscarEmisorYValor(EMISORES_FIXTURE, "ALICORC1.LM");
  assert.ok(alicorp);
  assert.equal(alicorp.emisor.codigoBVL, "21200");
  assert.equal(alicorp.valor.nemonico, "ALICORC1");
  assert.equal(alicorp.valor.simbolo_proyeccion, "ALICORC1.LM");
  assert.equal(alicorp.nemoLimpio, "ALICORC1");

  const bvn = buscarEmisorYValor(EMISORES_FIXTURE, "BVN");
  assert.ok(bvn);
  assert.equal(bvn.valor.nemonico, "BVN");
  assert.equal(bvn.valor.moneda, "US$");
  assert.equal(bvn.valor.simbolo_proyeccion, "BVN");
  assert.equal(bvn.nemoLimpio, "BVN");

  const buenavi = buscarEmisorYValor(EMISORES_FIXTURE, "BUENAVI1.LM");
  assert.ok(buenavi);
  assert.equal(buenavi.valor.nemonico, "BUENAVI1");
  assert.equal(buenavi.valor.moneda, "S/");
  assert.equal(buenavi.valor.simbolo_proyeccion, "BUENAVI1.LM");
});

test("seleccionarEmpresasEnvio aplica límite por suscriptor y no expulsa tickers con >15 globales", () => {
  const empresasA = Array.from({ length: 18 }, (_, i) => `A${i}.LM`);
  const empresasB = ["ALICORC1.LM", "BVN"];
  const list = [
    { email: "a@ejemplo.pe", plan: "boletin", empresas: empresasA },
    { email: "b@ejemplo.pe", plan: "boletin", empresas: empresasB },
    { email: "c@ejemplo.pe", plan: "gratis", empresas: ["SOLOGRATIS.LM"] },
  ];

  const wanted = seleccionarEmpresasEnvio(list);
  assert.equal(list[0].empresas.length, 15);
  assert.equal(wanted.length, 17);
  assert.ok(wanted.includes("ALICORC1.LM"));
  assert.ok(wanted.includes("BVN"));
  assert.equal(wanted.includes("SOLOGRATIS.LM"), false);
});

test("cargarSuscriptores y leerYaEnviados paginan con Range más allá de 1000 filas", async () => {
  const rangesSuscriptores = [];
  const rangesEnviados = [];

  const fetchMock = async (url, init = {}) => {
    const u = String(url);
    const range = init.headers?.Range || "";
    if (u.includes("/rest/v1/boletin_suscriptores")) {
      rangesSuscriptores.push(range);
      if (range === "0-999") {
        const page0 = Array.from({ length: 1000 }, (_, i) => ({
          email: `u${i}@ejemplo.pe`,
          estado: "activo",
        }));
        return new Response(JSON.stringify(page0), { status: 200 });
      }
      if (range === "1000-1999") {
        return new Response(JSON.stringify([{ email: "u1000@ejemplo.pe", estado: "activo" }]), { status: 200 });
      }
      return new Response("[]", { status: 200 });
    }
    if (u.includes("/rest/v1/boletin_envios")) {
      rangesEnviados.push(range);
      if (range === "0-999") {
        const page0 = Array.from({ length: 1000 }, (_, i) => ({ email: `e${i}@ejemplo.pe` }));
        return new Response(JSON.stringify(page0), { status: 200 });
      }
      if (range === "1000-1999") {
        return new Response(JSON.stringify([{ email: "e1000@ejemplo.pe" }]), { status: 200 });
      }
      return new Response("[]", { status: 200 });
    }
    return new Response("Not Found", { status: 404 });
  };

  const subs = await cargarSuscriptores({
    supabaseUrl: "https://sb.example",
    supabaseKey: "sb-key",
    fecha: "2026-11-27",
    fetchImpl: fetchMock,
  });
  assert.equal(subs.length, 1001);
  assert.deepEqual(rangesSuscriptores, ["0-999", "1000-1999"]);

  const enviados = await leerYaEnviados({
    supabaseUrl: "https://sb.example",
    supabaseKey: "sb-key",
    fecha: "2026-11-27",
    fetchImpl: fetchMock,
  });
  assert.equal(enviados.size, 1001);
  assert.ok(enviados.has("e1000@ejemplo.pe"));
  assert.deepEqual(rangesEnviados, ["0-999", "1000-1999"]);
});

test("cargarPlanesPagos consulta en lotes de 50 con timeout y lanza error si /rest/v1/users devuelve HTTP 500", async () => {
  const llamadas = [];
  const emails = Array.from({ length: 75 }, (_, i) => `user${i}@ejemplo.pe`);

  const fetchOk = async (url, init = {}) => {
    llamadas.push({ url: String(url), signal: init.signal });
    return new Response(
      JSON.stringify([
        { email: "user0@ejemplo.pe", plan: "boletin" },
        { email: "user60@ejemplo.pe", plan: "pro" },
      ]),
      { status: 200 }
    );
  };

  const planes = await cargarPlanesPagos({
    supabaseUrl: "https://sb.example",
    supabaseKey: "sb-key",
    emails,
    fetchImpl: fetchOk,
  });
  assert.equal(llamadas.length, 2);
  assert.ok(llamadas.every((c) => Boolean(c.signal)));
  assert.equal(planes.get("user0@ejemplo.pe"), "boletin");
  assert.equal(planes.get("user60@ejemplo.pe"), "pro");

  const fetch500 = async () => new Response("Internal Server Error", { status: 500 });
  await assert.rejects(
    () => cargarPlanesPagos({
      supabaseUrl: "https://sb.example",
      supabaseKey: "sb-key",
      emails: ["pago@ejemplo.pe"],
      fetchImpl: fetch500,
    }),
    /HTTP 500/
  );
});
