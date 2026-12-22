// Tests para scripts/sombra-noticias.js. Sin red: fetch simulado, reloj fijo y directorio temporal.
import { describe, it, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  PREGUNTAS,
  etiquetaProduccion,
  pendientes,
  clasificarSombra,
  rotar,
  serializar,
  comparar,
  resumenMarkdown,
  main,
} from "../scripts/sombra-noticias.js";
import { TEMAS, SENT, RELEVANCIAS } from "../scripts/news-classification.js";
import { MODELO_DECISION } from "../scripts/nim-decision.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const T0 = Date.parse("2026-12-17T12:00:00Z");
const DIA = 86_400_000;

const okJson = (body) => ({ ok: true, status: 200, json: async () => body });
const RESPUESTA_VALIDA = {
  answers: [
    { type: "choice", choice: "MEDIA", confidence: 0.9 },
    { type: "choice", choice: "Mundo", confidence: 0.95 },
    { type: "choice", choice: "NEUTRO", confidence: 0.7 },
  ],
};

// respuesta: valor fijo, o función (llamada) => respuesta, o función que lanza
function fetchSimulado(respuesta = () => okJson(RESPUESTA_VALIDA)) {
  const llamadas = [];
  const fetchImpl = async (url, opts) => {
    llamadas.push({ url, opts, body: JSON.parse(opts.body) });
    return typeof respuesta === "function" ? respuesta(llamadas.length) : respuesta;
  };
  fetchImpl.llamadas = llamadas;
  return fetchImpl;
}

const FEED = {
  noticias: [
    { id: "a", titulo: "Dólar sube", fuente: "Gestión" },
    { id: "b", titulo: "Partido de fútbol", fuente: "RPP" },
    { id: "c", titulo: "Sin clasificar aún", fuente: "X" },
  ],
};
const CLASIF = {
  items: { a: { relevancia: "ALTA", tema: "Dólar y BCRP", sentimiento: "NEGATIVO", empresas: [] } },
  descartados: ["b"],
};

const PROD_A = { relevancia: "ALTA", tema: "Dólar y BCRP", sentimiento: "NEGATIVO" };
const PROD_B = { relevancia: "NINGUNA", tema: null, sentimiento: null };

// Directorio temporal con data/noticias.json y data/noticias-clasificadas.json (fixtures en memoria).
let tmp;
function crearRaiz() {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sombra-"));
  fs.mkdirSync(path.join(tmp, "data"), { recursive: true });
  fs.writeFileSync(path.join(tmp, "data", "noticias.json"), JSON.stringify(FEED, null, 2));
  fs.writeFileSync(path.join(tmp, "data", "noticias-clasificadas.json"), JSON.stringify(CLASIF, null, 2));
  return tmp;
}

beforeEach(() => {
  mock.method(console, "log", () => {});
});

afterEach(() => {
  mock.restoreAll();
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
  tmp = undefined;
});

describe("sombra-noticias - etiquetas y pendientes", () => {
  it("etiquetaProduccion devuelve la etiqueta, NINGUNA para descartados y null si no hay etiqueta", () => {
    assert.deepStrictEqual(etiquetaProduccion("a", CLASIF), PROD_A);
    assert.deepStrictEqual(etiquetaProduccion("b", CLASIF), PROD_B);
    assert.strictEqual(etiquetaProduccion("c", CLASIF), null);
  });

  it("pendientes solo incluye titulares con etiqueta de producción, en orden del feed, y respeta vistos y límite", () => {
    assert.deepStrictEqual(pendientes(FEED, CLASIF, { entradas: [] }).map((n) => n.id), ["a", "b"]);
    assert.deepStrictEqual(pendientes(FEED, CLASIF, { entradas: [{ id: "a" }] }).map((n) => n.id), ["b"]);
    assert.deepStrictEqual(pendientes(FEED, CLASIF, { entradas: [] }, 1).map((n) => n.id), ["a"]);
  });

  it("PREGUNTAS usa TEMAS, SENT y RELEVANCIAS de scripts/news-classification.js en el mismo orden", () => {
    const valores = (p) => p.choices.map((c) => c.value);
    assert.deepStrictEqual(valores(PREGUNTAS[0]), RELEVANCIAS);
    assert.deepStrictEqual(valores(PREGUNTAS[1]), TEMAS);
    assert.deepStrictEqual(valores(PREGUNTAS[2]), SENT);
  });
});

describe("sombra-noticias - clasificarSombra", () => {
  const lista = () => pendientes(FEED, CLASIF, { entradas: [] });

  it("sin apiKey no llama al fetch, devuelve entradas vacías y motivo 'sin clave'", async () => {
    const fetchImpl = fetchSimulado();
    const { entradas, corrida } = await clasificarSombra(lista(), { apiKey: undefined, fetchImpl, ahora: () => T0 });
    assert.deepStrictEqual(entradas, []);
    assert.strictEqual(fetchImpl.llamadas.length, 0);
    assert.strictEqual(corrida.motivo, "sin clave");
  });

  it("con respuesta válida registra una entrada por titular pendiente con decisión, confianza y etiqueta copiada", async () => {
    const fetchImpl = fetchSimulado();
    const { entradas, corrida } = await clasificarSombra(lista(), { apiKey: "k", fetchImpl, ahora: () => T0 });

    assert.deepStrictEqual(entradas.map((e) => e.id).sort(), ["a", "b"]);
    for (const e of entradas) {
      assert.deepStrictEqual(e.dec, { relevancia: "MEDIA", tema: "Mundo", sentimiento: "NEUTRO" });
      assert.deepStrictEqual(e.conf, [0.9, 0.95, 0.7]);
    }
    assert.deepStrictEqual(entradas.find((e) => e.id === "a").prod, PROD_A);
    assert.deepStrictEqual(entradas.find((e) => e.id === "b").prod, PROD_B);
    assert.strictEqual(corrida.ok, 2);
    assert.strictEqual(corrida.fallos, 0);

    assert.strictEqual(fetchImpl.llamadas.length, 2);
    for (const { body } of fetchImpl.llamadas) {
      assert.strictEqual(body.model, "nvidia/nemotron-3.5-decision-8b");
      assert.strictEqual(body.questions.length, 3);
    }
    const inputs = fetchImpl.llamadas.map((l) => l.body.input).join("\n");
    assert.match(inputs, /Dólar sube/);
    assert.match(inputs, /Partido de fútbol/);
  });

  it("respuesta inválida, HTTP 500 o fetch que lanza dan entradas vacías y fallos = pedidos, sin lanzar", async () => {
    const casos = {
      "choice fuera de lista": () => okJson({ answers: [{ choice: "OTRA", confidence: 0.9 }, RESPUESTA_VALIDA.answers[1], RESPUESTA_VALIDA.answers[2]] }),
      "HTTP 500": () => ({ ok: false, status: 500, json: async () => ({}) }),
      "fetch lanza": () => { throw new Error("red caída"); },
    };
    for (const [nombre, respuesta] of Object.entries(casos)) {
      const fetchImpl = fetchSimulado(respuesta);
      const { entradas, corrida } = await clasificarSombra(lista(), { apiKey: "k", fetchImpl, ahora: () => T0 });
      assert.deepStrictEqual(entradas, [], nombre);
      assert.strictEqual(corrida.fallos, fetchImpl.llamadas.length, nombre);
      assert.strictEqual(corrida.fallos, 2, nombre);
      assert.strictEqual(corrida.ok, 0, nombre);
    }
  });

  it("guarda en corrida.error el primer motivo del fallo (estado HTTP y cuerpo, sin la clave)", async () => {
    const fetchImpl = fetchSimulado(() => ({ ok: false, status: 400, text: async () => '{"detail":"questions[1]: invalid","key":"nvapi-SECRETO"}', json: async () => ({}) }));
    const { corrida } = await clasificarSombra(lista(), { apiKey: "k", fetchImpl, ahora: () => T0 });
    assert.match(corrida.error, /^HTTP 400: .*questions\[1\]: invalid/);
    assert.doesNotMatch(corrida.error, /SECRETO/);
  });

  it("una respuesta con opciones fuera de lista deja el motivo con lo recibido", async () => {
    const fetchImpl = fetchSimulado(() => okJson({ answers: [{ choice: "OTRA", confidence: 0.9 }, RESPUESTA_VALIDA.answers[1], RESPUESTA_VALIDA.answers[2]] }));
    const { corrida } = await clasificarSombra(lista(), { apiKey: "k", fetchImpl, ahora: () => T0 });
    assert.match(corrida.error, /^respuesta sin las opciones pedidas: .*OTRA/);
  });

  it("corta tras fallosSeguidos fallos consecutivos con motivo 'servicio sin respuesta'", async () => {
    const lote = Array.from({ length: 20 }, (_, k) => ({ id: `i${k}`, titulo: `Titular ${k}`, fuente: null, prod: PROD_A }));
    const fetchImpl = fetchSimulado(() => { throw new Error("sin servicio"); });
    const { corrida } = await clasificarSombra(lote, { apiKey: "k", fetchImpl, ahora: () => T0, fallosSeguidos: 3, concurrencia: 1 });
    assert.strictEqual(fetchImpl.llamadas.length, 3);
    assert.strictEqual(corrida.motivo, "servicio sin respuesta");
  });

  it("corta por presupuesto de tiempo con reloj que avanza 50 s por llamada", async () => {
    let t = T0;
    const ahora = () => (t += 50_000);
    const lote = Array.from({ length: 10 }, (_, k) => ({ id: `i${k}`, titulo: `Titular ${k}`, fuente: null, prod: PROD_A }));
    const fetchImpl = fetchSimulado();
    const { corrida } = await clasificarSombra(lote, { apiKey: "k", fetchImpl, ahora, presupuestoMs: 90_000, concurrencia: 1 });
    assert.ok(corrida.pedidos < 10, `pedidos: ${corrida.pedidos}`);
    assert.strictEqual(corrida.motivo, "presupuesto de tiempo agotado");
  });
});

describe("sombra-noticias - rotar", () => {
  const entrada = (id, diasAtras) => ({ id, fecha: new Date(T0 - diasAtras * DIA).toISOString(), titulo: id, fuente: null, prod: PROD_A, dec: PROD_A, conf: [0.9, 0.9, 0.9], ms: 100 });
  const corrida = (fecha) => ({ fecha: new Date(fecha).toISOString(), pedidos: 1, ok: 1, fallos: 0 });

  it("descarta entradas de hace más de maxDias, recorta a maxEntradas, acumula corridas y fija el modelo", () => {
    const viejas = rotar({ entradas: [entrada("vieja", 70)], corridas: [] }, [entrada("nueva", 1)], corrida(T0), { ahora: T0 });
    assert.deepStrictEqual(viejas.entradas.map((e) => e.id), ["nueva"]);

    const previa = { entradas: [entrada("r1", 3), entrada("r2", 2)], corridas: [corrida(T0 - DIA)] };
    const recortada = rotar(previa, [entrada("r3", 0)], corrida(T0), { ahora: T0, maxEntradas: 2 });
    assert.deepStrictEqual(recortada.entradas.map((e) => e.id), ["r2", "r3"]);
    assert.strictEqual(recortada.corridas.length, 2);
    assert.strictEqual(recortada.modelo, "nvidia/nemotron-3.5-decision-8b");
    assert.strictEqual(recortada.modelo, MODELO_DECISION);
  });
});

describe("sombra-noticias - serializar", () => {
  it("JSON.parse devuelve el mismo objeto y hay una entrada por línea", () => {
    const sombra = {
      actualizado: new Date(T0).toISOString(),
      modelo: MODELO_DECISION,
      corridas: [{ fecha: new Date(T0).toISOString(), pedidos: 2, ok: 2, fallos: 0 }],
      entradas: [
        { id: "a", fecha: new Date(T0).toISOString(), titulo: "Dólar sube", fuente: "Gestión", prod: PROD_A, dec: PROD_A, conf: [0.9, 0.9, 0.9], ms: 120 },
        { id: "b", fecha: new Date(T0).toISOString(), titulo: "Partido", fuente: null, prod: PROD_B, dec: PROD_B, conf: [0.8, 0.8, 0.8], ms: null },
      ],
    };
    const texto = serializar(sombra);
    assert.deepStrictEqual(JSON.parse(texto), sombra);
    const lineas = texto.split("\n").filter((l) => l.startsWith('{"id":'));
    assert.strictEqual(lineas.length, sombra.entradas.length);
  });
});

describe("sombra-noticias - comparar", () => {
  it("calcula acuerdo por campo, matriz de relevancia, binario y desacuerdos", () => {
    const entradas = [
      // acuerdo total
      { id: "1", prod: PROD_A, dec: PROD_A, conf: [0.9, 0.9, 0.9], ms: 100 },
      // relevancia ALTA frente a BAJA (ambas relevantes para el binario), tema distinto
      { id: "2", prod: { relevancia: "ALTA", tema: "Mundo", sentimiento: "NEUTRO" }, dec: { relevancia: "BAJA", tema: "Mundo", sentimiento: "NEUTRO" }, conf: [0.6, 0.9, 0.9], ms: 200 },
      // producción descartó (tema y sentimiento null): no cuentan para tema ni sentimiento
      { id: "3", prod: PROD_B, dec: { relevancia: "NINGUNA", tema: null, sentimiento: null }, conf: [0.99, 0.5, 0.5], ms: 300 },
    ];
    const r = comparar(entradas);
    assert.strictEqual(r.n, 3);
    assert.strictEqual(r.campos.relevancia.n, 3);
    assert.strictEqual(r.campos.relevancia.acuerdo, 2);
    assert.strictEqual(r.campos.tema.n, 2);
    assert.strictEqual(r.relevanteBinario.n, 3);
    assert.strictEqual(r.relevanteBinario.acuerdo, 3);
    assert.strictEqual(r.matriz.ALTA.BAJA, 1);
    assert.strictEqual(r.desacuerdos.length, 1);
    assert.strictEqual(r.desacuerdos[0].id, "2");
  });
});

describe("sombra-noticias - resumenMarkdown", () => {
  it("contiene secciones, el titular del desacuerdo y ni 'undefined' ni 'NaN'", () => {
    const entrada = (id, titulo, prod, dec, diasAtras) => ({
      id, titulo, fuente: "Gestión", fecha: new Date(T0 - diasAtras * DIA).toISOString(), prod, dec, conf: [0.9, 0.9, 0.9], ms: 150,
    });
    const sombra = {
      actualizado: new Date(T0).toISOString(),
      modelo: MODELO_DECISION,
      corridas: [{ fecha: new Date(T0 - DIA).toISOString(), pedidos: 2, ok: 2, fallos: 0 }],
      entradas: [
        entrada("1", "Dólar sube", PROD_A, PROD_A, 1),
        entrada("2", "Titular con desacuerdo", { relevancia: "ALTA", tema: "Mundo", sentimiento: "NEUTRO" }, { relevancia: "BAJA", tema: "Mundo", sentimiento: "NEUTRO" }, 2),
      ],
    };
    const md = resumenMarkdown(sombra, { ahora: T0 });
    assert.match(md, /# Sombra de clasificación de noticias/);
    assert.match(md, /## Últimos 7 días/);
    assert.match(md, /## Desde el inicio/);
    assert.match(md, /Titular con desacuerdo/);
    assert.doesNotMatch(md, /undefined/);
    assert.doesNotMatch(md, /NaN/);
  });
});

describe("sombra-noticias - main en directorio temporal", () => {
  const leerBytes = (ruta) => fs.readFileSync(ruta);
  const produccion = (root) => [
    path.join(root, "data", "noticias.json"),
    path.join(root, "data", "noticias-clasificadas.json"),
  ].map((r) => ({ ruta: r, bytes: leerBytes(r) }));

  it("escribe decisiones y resumen en data/sombra sin tocar producción; la segunda llamada no vuelve a preguntar", async () => {
    const root = crearRaiz();
    const antes = produccion(root);
    const fetchImpl = fetchSimulado();
    const ahora = () => T0;

    await main({ root, argv: [], env: { NVIDIA_API_KEY: "k" }, fetchImpl, ahora });

    const out = path.join(root, "data", "sombra", "noticias-decision.json");
    const resumen = path.join(root, "data", "sombra", "noticias-resumen.md");
    assert.strictEqual(JSON.parse(fs.readFileSync(out, "utf8")).entradas.length, 2);
    assert.ok(fs.existsSync(resumen));
    for (const { ruta, bytes } of antes) assert.ok(leerBytes(ruta).equals(bytes), ruta);
    assert.strictEqual(fetchImpl.llamadas.length, 2);

    await main({ root, argv: [], env: { NVIDIA_API_KEY: "k" }, fetchImpl, ahora });
    assert.strictEqual(fetchImpl.llamadas.length, 2);
    assert.strictEqual(JSON.parse(fs.readFileSync(out, "utf8")).entradas.length, 2);
    for (const { ruta, bytes } of antes) assert.ok(leerBytes(ruta).equals(bytes), ruta);
  });

  it("sin clave no crea data/sombra y deja producción igual", async () => {
    const root = crearRaiz();
    const antes = produccion(root);

    await main({ root, argv: [], env: {}, fetchImpl: fetchSimulado(), ahora: () => T0 });

    assert.strictEqual(fs.existsSync(path.join(root, "data", "sombra")), false);
    for (const { ruta, bytes } of antes) assert.ok(leerBytes(ruta).equals(bytes), ruta);
  });

  it("con fetch que siempre lanza no falla y deja producción igual", async () => {
    const root = crearRaiz();
    const antes = produccion(root);
    const fetchImpl = fetchSimulado(() => { throw new Error("sin red"); });

    await assert.doesNotReject(main({ root, argv: [], env: { NVIDIA_API_KEY: "k" }, fetchImpl, ahora: () => T0 }));

    for (const { ruta, bytes } of antes) assert.ok(leerBytes(ruta).equals(bytes), ruta);
  });
});

describe("sombra-noticias - build de Cloudflare", () => {
  it("scripts/build-cf.js no menciona la sombra", () => {
    const codigo = fs.readFileSync(path.join(RAIZ, "scripts", "build-cf.js"), "utf8");
    assert.doesNotMatch(codigo, /sombra/);
  });

  it("wrangler.jsonc publica ./public como assets", () => {
    const wrangler = fs.readFileSync(path.join(RAIZ, "wrangler.jsonc"), "utf8");
    assert.match(wrangler, /"directory":\s*"\.\/public"/);
  });
});
