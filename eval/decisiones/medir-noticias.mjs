// Mide nemotron-3.5-decision-8b clasificando los 80 titulares etiquetados de eval/clasificador (no corre en producción).
// Uso: NVIDIA_API_KEY=... node eval/decisiones/medir-noticias.mjs > eval/decisiones/res-noticias.json
import fs from "node:fs";
import { preguntarAsesor } from "../../scripts/nim-decision.mjs";
const dir = new URL("../clasificador/", import.meta.url).pathname;
const leer = (f) => fs.readFileSync(dir + f, "utf8").trim().split("\n").map((l) => JSON.parse(l));
const etiquetas = new Map(leer("etiquetas.jsonl").map((e) => [e.id, e]));
const TEMAS = ["Dólar y BCRP", "Economía y fiscal", "Minería y metales", "Bolsa y empresas", "Energía", "Mundo"];
const preguntas = [
  { type: "choice", instructions: "Relevancia del titular para los mercados peruanos o mundiales (dólar, tasas, bolsa, metales, petróleo, empresas, finanzas públicas, datos económicos de países grandes).", choices: [
    { value: "ALTA", description: "mueve el dólar, la bolsa de Lima o los metales de forma directa" },
    { value: "MEDIA", description: "afecta a la economía o a empresas concretas" },
    { value: "BAJA", description: "dato económico menor o informativo" },
    { value: "NINGUNA", description: "suceso sin efecto económico: deportes, espectáculos, crimen, clima, curiosidades" }] },
  { type: "choice", instructions: "Tema del titular.", choices: TEMAS.map((t) => ({ value: t, description: t })) },
  { type: "choice", instructions: "Sentimiento del titular para la economía y los mercados peruanos (no para las personas de la noticia). Si es solo informativo, NEUTRO.", choices: [
    { value: "POSITIVO", description: "buena noticia para la economía o los mercados peruanos" },
    { value: "NEGATIVO", description: "mala noticia para la economía o los mercados peruanos" },
    { value: "NEUTRO", description: "informativo, sin efecto claro" }] },
];
const out = [];
for (const c of leer("clave.jsonl")) {
  const e = etiquetas.get(c.id);
  if (!e) continue;
  const r = await preguntarAsesor(`Titular de ${c.fuente}: ${c.titulo}`, preguntas, { apiKey: process.env.NVIDIA_API_KEY, timeoutMs: 15000 });
  out.push({ id: c.id, ms: r?.ms, etiqueta: { relevancia: e.relevancia, tema: e.tema, sentimiento: e.sentimiento }, llm: c.llm && { relevancia: c.llm.relevancia, tema: c.llm.tema, sentimiento: c.llm.sentimiento },
    dec: r && { relevancia: r.answers[0].choice, tema: r.answers[1].choice, sentimiento: r.answers[2].choice, conf: r.answers.map((a) => a.confidence) } });
}
console.log(JSON.stringify(out));
