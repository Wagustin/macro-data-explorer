import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compararConRango, paginaIndice, paginaNota } from "../scripts/build-semana-dolar.js";
import worker from "../worker.js";

// Mock HTMLRewriter si no existe en Node
if (typeof globalThis.HTMLRewriter === "undefined") {
  globalThis.HTMLRewriter = class {
    on() { return this; }
    transform(response) { return response; }
  };
}

// Las notas y la serie de cierres son fixtures sinteticos: el test no lee data/ ni semana/
// en vivo. Las comprobaciones contra los datos reales se ejecutan solo con PERDATA_DATOS_VIVOS=1.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURES_DIR = path.join(ROOT, "test", "fixtures", "semana-dolar");

const notas = fs.readdirSync(FIXTURES_DIR)
  .filter((file) => /^\d{4}-\d{2}-\d{2}\.json$/.test(file))
  .sort()
  .map((file) => JSON.parse(fs.readFileSync(path.join(FIXTURES_DIR, file), "utf8")));

const seriePen = JSON.parse(fs.readFileSync(path.join(FIXTURES_DIR, "serie-pen.json"), "utf8")).serie;

const textoVisible = (html) => html
  .replace(/<script[\s\S]*?<\/script>/g, " ")
  .replace(/<style[\s\S]*?<\/style>/g, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/\s+/g, " ")
  .trim();

const palabras = (html) => textoVisible(html).split(" ").filter((palabra) => /[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(palabra)).length;

test("cada nota del fixture tiene fecha de viernes y su pagina se genera en memoria", () => {
  assert.equal(notas.length, 2, "el fixture tiene dos notas semanales");
  for (const nota of notas) {
    assert.match(nota.semana, /^\d{4}-\d{2}-\d{2}$/, `${nota.semana} es una fecha ISO`);
    assert.equal(new Date(`${nota.semana}T12:00:00Z`).getUTCDay(), 5, `${nota.semana} es viernes`);
    assert.ok(paginaNota(nota).includes(`<link rel="canonical" href="https://perdata.site/semana/${nota.semana}">`), `${nota.semana} genera su canonica`);
  }
  assert.ok(paginaIndice(notas).length > 0, "el indice semanal se genera");
});

test("las cifras de la nota salen de la serie de cierres", () => {
  for (const nota of notas) {
    const cierres = seriePen.filter(([fecha]) => fecha >= nota.mercado.inicio.fecha && fecha <= nota.mercado.fin.fecha);
    assert.equal(cierres.length, nota.mercado.cierres.length, `${nota.semana} tiene los cierres de la semana`);
    assert.equal(nota.mercado.inicio.cierre, cierres[0][1], `${nota.semana}: cierre inicial de la serie`);
    assert.equal(nota.mercado.fin.cierre, cierres[cierres.length - 1][1], `${nota.semana}: cierre final de la serie`);
    const maximo = Math.max(...cierres.map(([, valor]) => valor));
    const minimo = Math.min(...cierres.map(([, valor]) => valor));
    assert.equal(nota.mercado.maximo.cierre, maximo, `${nota.semana}: maximo de la serie`);
    assert.equal(nota.mercado.minimo.cierre, minimo, `${nota.semana}: minimo de la serie`);
    const variacion = cierres[cierres.length - 1][1] - cierres[0][1];
    assert.ok(Math.abs(nota.mercado.variacion_sol - variacion) < 1e-9, `${nota.semana}: variacion en soles`);
    // La semana va de lunes a viernes y el cierre del viernes es el de la serie
    const dia = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay();
    assert.equal(dia(nota.mercado.inicio.fecha), 1, `${nota.semana}: la semana empieza en lunes`);
    assert.equal(dia(nota.mercado.fin.fecha), 5, `${nota.semana}: la semana cierra el viernes`);
  }
});

test("cada pagina generada se lee sin JavaScript y tiene al menos 400 palabras", () => {
  for (const nota of notas) {
    const html = paginaNota(nota);
    assert.ok(palabras(html) >= 400, `${nota.semana} tiene 400 palabras visibles`);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://perdata\\.site/semana/${nota.semana}">`));
    assert.match(html, /<meta name="robots" content="index, follow">/);
    assert.equal(/[\u{1F000}-\u{1FAFF}]/u.test(html), false, "sin emojis");
  }
  const indice = paginaIndice(notas);
  assert.ok(palabras(indice) >= 400, "el indice tiene 400 palabras visibles");
  for (const nota of notas) {
    assert.ok(indice.includes(`/semana/${nota.semana}`), `el indice enlaza ${nota.semana}`);
  }
});

test("las cifras visibles de la pagina salen de la nota, no estan escritas a mano", () => {
  for (const nota of notas) {
    const html = paginaNota(nota);
    const valores = new Set([
      ...nota.mercado.cierres.map(([, valor]) => valor),
      nota.mercado.maximo.cierre,
      nota.mercado.minimo.cierre,
      nota.mercado.inicio.cierre,
      nota.mercado.fin.cierre,
      nota.bcrp.intervencion.total,
      nota.bcrp.swaps_netos.total,
      ...(nota.rango_publicado ? [nota.rango_publicado.p10, nota.rango_publicado.p50, nota.rango_publicado.p90] : []),
      ...(nota.comparacion_semana_anterior?.rango
        ? [nota.comparacion_semana_anterior.rango.p10, nota.comparacion_semana_anterior.rango.p25, nota.comparacion_semana_anterior.rango.p50, nota.comparacion_semana_anterior.rango.p75, nota.comparacion_semana_anterior.rango.p90]
        : []),
    ]);
    const permitidos = new Set([...valores].map((valor) => valor.toFixed(4)));
    for (const coincide of textoVisible(html).matchAll(/S\/ (\d+\.\d{4})/g)) {
      assert.ok(permitidos.has(coincide[1]), `${nota.semana}: S/ ${coincide[1]} viene de los datos`);
    }
  }
});

test("el rango anterior solo se compara cuando su ventana cubre el cierre", () => {
  const rango = { p10: 3.4, p90: 3.5, referencia_cierre: "2026-11-04", fecha_objetivo: "2026-11-12" };
  const dentro = compararConRango(rango, 3.42, "2026-11-06");
  assert.equal(dentro.cubre, true);
  assert.equal(dentro.dentro, true);
  assert.equal(dentro.borde, "inferior");

  const fuera = compararConRango(rango, 3.6, "2026-11-06");
  assert.equal(fuera.cubre, true);
  assert.equal(fuera.dentro, false);
  assert.equal(fuera.borde, "superior");

  const otroDia = compararConRango(rango, 3.45, "2026-10-30");
  assert.equal(otroDia.cubre, false);
  assert.equal(otroDia.dentro, null);
  assert.equal(otroDia.distancia, null);
});

test("la pagina y el indice se generan de forma determinista desde la nota", () => {
  for (const nota of notas) {
    const copia = JSON.parse(JSON.stringify(nota));
    assert.equal(paginaNota(nota), paginaNota(copia), `${nota.semana} sale igual desde su JSON`);
  }
  assert.equal(paginaIndice(notas), paginaIndice(JSON.parse(JSON.stringify(notas))), "el indice sale igual desde sus notas");
});

test("el comparador usa el cierre real de la nota anterior", () => {
  const segunda = notas[1];
  assert.ok(segunda.comparacion_semana_anterior, "la segunda nota compara con la anterior");
  const { rango, cierre_real: cierreReal, fecha_cierre: fechaCierre } = segunda.comparacion_semana_anterior;
  const recalculado = compararConRango(rango, cierreReal, fechaCierre);
  assert.equal(recalculado.dentro, segunda.comparacion_semana_anterior.dentro, "dentro/fuera coincide con el recálculo");
  assert.equal(recalculado.borde, segunda.comparacion_semana_anterior.borde, "el borde coincide con el recálculo");
});

test("el Worker y el servidor local sirven las rutas de las notas semanales", () => {
  const worker = fs.readFileSync(path.join(ROOT, "worker.js"), "utf8");
  assert.ok(worker.includes('pathname === "/semana"'), "el Worker sirve /semana");
  assert.ok(worker.includes("semanaMatch"), "el Worker sirve /semana/AAAA-MM-DD");
  assert.ok(worker.includes(': "/semana";'), "el indice semanal se pide desde el Worker");
  assert.ok(worker.includes("`/semana/${semanaMatch[1]}`"), "la nota semanal se pide desde el Worker");

  const server = fs.readFileSync(path.join(ROOT, "server.js"), "utf8");
  assert.ok(server.includes('"/semana": "semana/index.html"'), "el servidor local sirve /semana");
  assert.ok(server.includes("semanaPage"), "el servidor local sirve /semana/AAAA-MM-DD");
});

test("el Worker responde las notas semanales con su pagina y sin marcarla como noindex", async () => {
  const htmlNota = paginaNota(notas[0]);
  const htmlIndice = paginaIndice(notas);
  const env = {
    ASSETS: {
      async fetch(req) {
        const ruta = new URL(req.url).pathname;
        if (ruta === "/404.html") {
          return new Response("<html><body>404</body></html>", { status: 200, headers: { "Content-Type": "text/html" } });
        }
        if (ruta === "/semana") {
          return new Response(htmlIndice, { status: 200, headers: { "Content-Type": "text/html" } });
        }
        if (ruta === `/semana/${notas[0].semana}`) {
          return new Response(htmlNota, { status: 200, headers: { "Content-Type": "text/html" } });
        }
        return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain" } });
      }
    }
  };
  const ctx = { waitUntil() {} };

  const indice = await worker.fetch(new Request("https://perdata.site/semana"), env, ctx);
  assert.equal(indice.status, 200);
  assert.equal(indice.headers.get("X-Robots-Tag"), null, "el indice semanal es indexable");
  assert.match(await indice.text(), /Notas semanales del dólar/);

  const nota = await worker.fetch(new Request(`https://perdata.site/semana/${notas[0].semana}`), env, ctx);
  assert.equal(nota.status, 200);
  assert.equal(nota.headers.get("X-Robots-Tag"), null, "la nota semanal es indexable");
  assert.match(await nota.text(), /El dólar esta semana/);

  const inexistente = await worker.fetch(new Request("https://perdata.site/semana/2000-01-01"), env, ctx);
  assert.equal(inexistente.status, 404);
  assert.equal(inexistente.headers.get("X-Robots-Tag"), "noindex, follow");
});

// ---- Comprobaciones contra los datos reales (solo con PERDATA_DATOS_VIVOS=1) ----
// Los bots reescriben data/ y semana/ a diario: por eso no corren en la suite normal.
const datosVivos = { skip: process.env.PERDATA_DATOS_VIVOS !== "1" ? "define PERDATA_DATOS_VIVOS=1 para comprobar los datos reales" : false };

test("datos vivos: cada nota de data/semana-dolar tiene su pagina y su indice", datosVivos, () => {
  const notasDir = path.join(ROOT, "data", "semana-dolar");
  const paginasDir = path.join(ROOT, "semana");
  const reales = fs.readdirSync(notasDir)
    .filter((file) => /^\d{4}-\d{2}-\d{2}\.json$/.test(file))
    .map((file) => JSON.parse(fs.readFileSync(path.join(notasDir, file), "utf8")));
  assert.ok(reales.length > 0, "hay al menos una nota semanal");
  for (const nota of reales) {
    assert.ok(fs.existsSync(path.join(paginasDir, nota.semana, "index.html")), `${nota.semana} tiene pagina`);
  }
  assert.ok(fs.existsSync(path.join(paginasDir, "index.html")), "el indice semanal existe");
});

test("datos vivos: las cifras de cada nota salen de la serie del BCRP", datosVivos, () => {
  const bcrpDaily = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "official", "bcrp-daily.json"), "utf8"));
  const serieReal = bcrpDaily.series.PEN.serie;
  const notasDir = path.join(ROOT, "data", "semana-dolar");
  for (const archivo of fs.readdirSync(notasDir).filter((file) => /^\d{4}-\d{2}-\d{2}\.json$/.test(file))) {
    const nota = JSON.parse(fs.readFileSync(path.join(notasDir, archivo), "utf8"));
    const cierres = serieReal.filter(([fecha]) => fecha >= nota.mercado.inicio.fecha && fecha <= nota.mercado.fin.fecha);
    assert.equal(cierres.length, nota.mercado.cierres.length, `${nota.semana} tiene los cierres de la semana`);
    assert.equal(nota.mercado.inicio.cierre, cierres[0][1], `${nota.semana}: cierre inicial`);
    assert.equal(nota.mercado.fin.cierre, cierres[cierres.length - 1][1], `${nota.semana}: cierre final`);
    assert.equal(nota.mercado.maximo.cierre, Math.max(...cierres.map(([, valor]) => valor)), `${nota.semana}: maximo`);
    assert.equal(nota.mercado.minimo.cierre, Math.min(...cierres.map(([, valor]) => valor)), `${nota.semana}: minimo`);
  }
});

test("datos vivos: cada pagina de semana/ coincide con su nota en data/semana-dolar", datosVivos, () => {
  const notasDir = path.join(ROOT, "data", "semana-dolar");
  for (const archivo of fs.readdirSync(notasDir).filter((file) => /^\d{4}-\d{2}-\d{2}\.json$/.test(file))) {
    const nota = JSON.parse(fs.readFileSync(path.join(notasDir, archivo), "utf8"));
    const html = fs.readFileSync(path.join(ROOT, "semana", nota.semana, "index.html"), "utf8");
    assert.equal(html, paginaNota(nota), `${nota.semana} coincide con su JSON`);
  }
});
