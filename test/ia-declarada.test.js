// Coherencia entre lo que las páginas públicas dicen sobre la IA y lo que el código hace.
// Se lee todo como texto: no hay llamadas a modelos ni red.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NIM_MODELOS, REVISORES } from "../scripts/llm.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const leer = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

const boletinJs = leer("scripts/boletin.js");
const newsDigestJs = leer("scripts/news-digest.js");
const dolarLecturaJs = leer("scripts/dolar-lectura.js");
const empresaLecturaJs = leer("scripts/empresa-lectura.js");
const boletinHtml = leer("boletin.html");
const metodologiaHtml = leer("metodologia.html");

const PAGINAS_PUBLICAS = fs.readdirSync(ROOT).filter((f) => f.endsWith(".html")).sort();

// Frase que promete una comprobación automática de cifras (boletin.html:292, metodologia.html:389).
const PROMESA_CIFRAS = /una comprobación automática descarta/;

// Frases que dicen que otro modelo revisa el texto.
const PROMESA_REVISOR = /revis\w*\s+(?:un\s+|otro\s+)?(?:segundo|otro)\s+modelo|revis\w*\s+por\s+(?:otro|un\s+segundo)\s+modelo|(?:segundo|otro)\s+modelo[^.<]{0,30}revis/i;

test("boletin.js no importa askJSON, askNIM ni askGemini de llm.js y no tiene interpret()", () => {
  const importaLlm = /import\s*\{[^}]*\b(askJSON|askNIM|askGemini)\b[^}]*\}\s*from\s*["']\.\/llm\.js["']/.test(boletinJs);
  assert.equal(importaLlm, false, "scripts/boletin.js importa un modelo directamente desde llm.js");
  assert.equal(/\binterpret\s*\(/.test(boletinJs), false, "scripts/boletin.js contiene una llamada o función interpret()");
});

test("si las páginas prometen comprobación de cifras, el código la aplica en las tres lecturas", () => {
  const promete = PROMESA_CIFRAS.test(boletinHtml) || PROMESA_CIFRAS.test(metodologiaHtml);
  assert.ok(promete, "las páginas ya no prometen la comprobación de cifras: revisa este test");
  assert.match(newsDigestJs, /\bgrounded\(/, "scripts/news-digest.js debe usar grounded() para las cifras");
  assert.match(dolarLecturaJs, /export function cifrasEnHechos\(/, "scripts/dolar-lectura.js debe definir cifrasEnHechos");
  assert.match(dolarLecturaJs, /cifrasEnHechos\(/, "scripts/dolar-lectura.js debe aplicar cifrasEnHechos");
  assert.match(empresaLecturaJs, /\bcifrasEnHechos\b/, "scripts/empresa-lectura.js debe aplicar cifrasEnHechos");
});

test("ninguna página pública dice que otro modelo revisa el texto si REVISORES está vacío", () => {
  // Mientras REVISORES tenga modelos, la promesa de revisión es cierta y no hay nada que comprobar.
  if (REVISORES.length > 0) return;
  for (const pagina of PAGINAS_PUBLICAS) {
    assert.equal(PROMESA_REVISOR.test(leer(pagina)), false, `${pagina} dice que otro modelo revisa el texto y REVISORES está vacío`);
  }
});

test("el detector de frases de revisión reconoce la promesa que hoy está en precios.html", () => {
  assert.ok(PROMESA_REVISOR.test("y las revisa un segundo modelo."), "debe reconocer «revisa un segundo modelo»");
  assert.ok(PROMESA_REVISOR.test("revisada por otro modelo antes de publicarse"), "debe reconocer «revisada por otro modelo»");
  assert.equal(PROMESA_REVISOR.test("el dólar se revisa cada hora"), false, "no debe confundir otras frases");
});

test("todo id de modelo en NIM_MODELOS y REVISORES tiene forma org/modelo", () => {
  const ids = [...NIM_MODELOS, ...REVISORES];
  assert.ok(ids.length > 0, "hay modelos configurados");
  for (const id of ids) {
    assert.match(id, /^[\w.-]+\/[\w.+-]+$/, `el id «${id}» no tiene forma org/modelo`);
  }
});

test("lo que boletin.html dice de la lectura del dólar coincide con cómo la llama boletin.js", () => {
  const llamadas = [...boletinJs.matchAll(/lecturaDolar\(([^)]*)\)/g)].map((m) => m[1]);
  assert.ok(llamadas.length > 0, "boletin.js llama a lecturaDolar");
  const conModelo = llamadas.some((args) => !/sinModelo:\s*true/.test(args));
  if (conModelo) {
    assert.doesNotMatch(boletinHtml, /La lectura del dólar se arma con reglas fijas/, "boletin.html dice reglas fijas, pero boletin.js puede usar un modelo");
    assert.match(boletinHtml, /La lectura del dólar también la redacta un modelo de lenguaje/, "boletin.html debe decir que un modelo redacta la lectura del dólar");
    assert.match(dolarLecturaJs, /cifrasEnHechos\(cand\.resumen/, "la lectura del dólar con modelo comprueba las cifras del resumen");
  } else {
    assert.doesNotMatch(boletinHtml, /redacta un modelo de lenguaje, solo con datos oficiales/, "boletin.html dice que un modelo redacta la lectura y no es así");
  }
});
