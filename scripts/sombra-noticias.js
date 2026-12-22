// Pasada en sombra de la clasificación de noticias: nvidia/nemotron-3.5-decision-8b (NIM /v1/decisions) etiqueta
// relevancia, tema y sentimiento de los titulares que ya clasificó el LLM de producción (scripts/classify-news.js).
// Solo escribe data/sombra/ (fuera del build del sitio): no toca noticias.json, noticias-clasificadas.json, Supabase
// ni el orden de las noticias. Sin clave, con errores o lento, no hace nada y sale con 0.
// Medición previa y límites del modelo: eval/decisiones/README.md. Se decide si sustituye tras ~2 semanas de datos.
//
// Uso (news.yml, después de classify-news.js):
//   node scripts/sombra-noticias.js [--feed ruta-del-feed-antes-de-clasificar] [--solo-resumen]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { preguntarAsesor, MODELO_DECISION } from "./nim-decision.mjs";
import { TEMAS, SENT, RELEVANCIAS } from "./news-classification.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Mismas preguntas que eval/decisiones/medir-noticias.mjs (las medidas con los 80 titulares etiquetados).
export const PREGUNTAS = [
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
export const CAMPOS = ["relevancia", "tema", "sentimiento"];
const VALORES = { relevancia: RELEVANCIAS, tema: TEMAS, sentimiento: SENT };

export const LIMITES = {
  porCorrida: 60, // titulares por corrida (news.yml corre cada 3 h; entran ~10-40 nuevos)
  timeoutMs: 6000, // por titular (mediana medida 0,16 s)
  presupuestoMs: 90_000, // no se lanzan más preguntas pasado este tiempo
  concurrencia: 4,
  fallosSeguidos: 5, // corta la corrida si el servicio no responde
  maxEntradas: 5000,
  maxDias: 60,
  maxCorridas: 200,
};

// Etiqueta publicada por producción para un titular, o null si producción aún no lo clasificó.
export function etiquetaProduccion(id, clasif) {
  const x = clasif?.items?.[id];
  if (x) return { relevancia: x.relevancia ?? null, tema: x.tema ?? null, sentimiento: x.sentimiento ?? null };
  if ((clasif?.descartados || []).includes(id)) return { relevancia: "NINGUNA", tema: null, sentimiento: null };
  return null;
}

// Titulares del feed con etiqueta de producción que la sombra aún no vio, en el orden del feed.
export function pendientes(feed, clasif, sombra, limite = LIMITES.porCorrida) {
  const vistos = new Set((sombra?.entradas || []).map((e) => e.id));
  const out = [];
  for (const n of feed?.noticias || []) {
    if (out.length >= limite) break;
    if (!n?.id || !n.titulo || vistos.has(n.id)) continue;
    const prod = etiquetaProduccion(n.id, clasif);
    if (prod) { vistos.add(n.id); out.push({ id: n.id, titulo: n.titulo, fuente: n.fuente || null, prod }); }
  }
  return out;
}

function leerRespuesta(r) {
  const dec = {};
  const conf = [];
  for (const [i, campo] of CAMPOS.entries()) {
    const a = r?.answers?.[i];
    const c = Number(a?.confidence);
    if (!VALORES[campo].includes(a?.choice) || !Number.isFinite(c)) return null;
    dec[campo] = a.choice;
    conf.push(Math.round(c * 1000) / 1000);
  }
  return { dec, conf };
}

// Pregunta al decisional por cada titular. Nunca lanza; sin clave no llama a nada.
export async function clasificarSombra(lista, { apiKey, fetchImpl = fetch, ahora = () => Date.now(), ...opts } = {}) {
  const lim = { ...LIMITES, ...opts };
  const corrida = { fecha: new Date(ahora()).toISOString(), pedidos: 0, ok: 0, fallos: 0 };
  const entradas = [];
  if (!apiKey) return { entradas, corrida: { ...corrida, motivo: "sin clave" } };
  const t0 = ahora();
  let siguiente = 0;
  let seguidos = 0;
  const trabajador = async () => {
    while (siguiente < lista.length) {
      if (ahora() - t0 > lim.presupuestoMs) { corrida.motivo = "presupuesto de tiempo agotado"; return; }
      if (seguidos >= lim.fallosSeguidos) { corrida.motivo = "servicio sin respuesta"; return; }
      const n = lista[siguiente++];
      corrida.pedidos++;
      let leida = null;
      let ms = null;
      let motivo = null;
      try {
        const r = await preguntarAsesor(`Titular de ${n.fuente || "un medio"}: ${n.titulo}`, PREGUNTAS, { apiKey, fetchImpl, timeoutMs: lim.timeoutMs, alFallar: (m) => { motivo = m; } });
        leida = leerRespuesta(r);
        if (r && !leida) motivo = `respuesta sin las opciones pedidas: ${JSON.stringify(r.answers).slice(0, 160)}`;
        ms = r?.ms ?? null;
      } catch { leida = null; }
      if (!leida) {
        corrida.fallos++;
        seguidos++;
        // El primer motivo queda en la corrida: sin él, «servicio sin respuesta» no dice si es HTTP, timeout o formato
        if (motivo && !corrida.error) corrida.error = motivo;
        continue;
      }
      seguidos = 0;
      corrida.ok++;
      entradas.push({ id: n.id, fecha: new Date(ahora()).toISOString(), titulo: n.titulo, fuente: n.fuente, prod: n.prod, dec: leida.dec, conf: leida.conf, ms });
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, lim.concurrencia) }, trabajador));
  return { entradas, corrida };
}

// Añade las entradas nuevas y rota por antigüedad y tamaño.
export function rotar(sombra, nuevas, corrida, { ahora = Date.now(), ...opts } = {}) {
  const lim = { ...LIMITES, ...opts };
  const corte = ahora - lim.maxDias * 86_400_000;
  const entradas = [...(sombra?.entradas || []), ...nuevas]
    .filter((e) => Date.parse(e.fecha) >= corte)
    .slice(-lim.maxEntradas);
  const corridas = [...(sombra?.corridas || []), ...(corrida ? [corrida] : [])].slice(-lim.maxCorridas);
  return { actualizado: new Date(ahora).toISOString(), modelo: MODELO_DECISION, corridas, entradas };
}

// Una entrada por línea: diffs chicos en git.
export function serializar(sombra) {
  const lineas = (sombra.entradas || []).map((e) => JSON.stringify(e)).join(",\n");
  return `{"actualizado":${JSON.stringify(sombra.actualizado)},"modelo":${JSON.stringify(sombra.modelo)},\n"corridas":${JSON.stringify(sombra.corridas || [])},\n"entradas":[\n${lineas}${lineas ? "\n" : ""}]}\n`;
}

const mediana = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
const percentil = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)] : null; };
const relevante = (r) => r != null && r !== "NINGUNA";

// Acuerdo entre sombra y producción. No es precisión: producción no es la verdad, solo la referencia actual.
export function comparar(entradas, { umbral = 0.8 } = {}) {
  const campos = {};
  for (const [i, campo] of CAMPOS.entries()) {
    // Tema y sentimiento solo existen para lo que producción no descartó
    const filas = entradas.filter((e) => e.prod?.[campo] != null && e.dec?.[campo] != null);
    const altas = filas.filter((e) => e.conf?.[i] >= umbral);
    const bins = { "<0,5": 0, "0,5-0,8": 0, "0,8-0,95": 0, ">=0,95": 0 };
    for (const e of filas) {
      const c = e.conf?.[i];
      bins[c < 0.5 ? "<0,5" : c < 0.8 ? "0,5-0,8" : c < 0.95 ? "0,8-0,95" : ">=0,95"]++;
    }
    campos[campo] = {
      n: filas.length,
      acuerdo: filas.filter((e) => e.prod[campo] === e.dec[campo]).length,
      nAltas: altas.length,
      acuerdoAltas: altas.filter((e) => e.prod[campo] === e.dec[campo]).length,
      confianza: bins,
    };
  }
  const conRel = entradas.filter((e) => e.prod?.relevancia && e.dec?.relevancia);
  const matriz = Object.fromEntries(RELEVANCIAS.map((p) => [p, Object.fromEntries(RELEVANCIAS.map((d) => [d, 0]))]));
  for (const e of conRel) if (matriz[e.prod.relevancia]?.[e.dec.relevancia] != null) matriz[e.prod.relevancia][e.dec.relevancia]++;
  const binario = conRel.filter((e) => relevante(e.prod.relevancia) === relevante(e.dec.relevancia)).length;
  const desacuerdos = entradas.filter((e) => CAMPOS.some((c) => e.prod?.[c] != null && e.dec?.[c] != null && e.prod[c] !== e.dec[c]));
  const ms = entradas.map((e) => e.ms).filter(Number.isFinite);
  return {
    n: entradas.length,
    campos,
    relevanteBinario: { n: conRel.length, acuerdo: binario },
    matriz,
    desacuerdos,
    latencia: { mediana: mediana(ms), p90: percentil(ms, 0.9) },
  };
}

const pct = (a, n) => (n ? `${a}/${n} (${Math.round((100 * a) / n)} %)` : "-");
const corto = (s, n = 90) => (s.length > n ? `${s.slice(0, n - 1)}…` : s).replace(/\|/g, "/");

function seccion(titulo, entradas, corridas) {
  const r = comparar(entradas);
  const pedidos = corridas.reduce((s, c) => s + (c.pedidos || 0), 0);
  const fallos = corridas.reduce((s, c) => s + (c.fallos || 0), 0);
  const l = [`## ${titulo}`, "", `Titulares comparados: ${r.n}. Corridas: ${corridas.length} (preguntas ${pedidos}, fallos ${fallos}). Latencia mediana ${r.latencia.mediana ?? "-"} ms, p90 ${r.latencia.p90 ?? "-"} ms.`, ""];
  l.push("| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |", "|---|---|---|---|---|---|---|");
  for (const c of CAMPOS) {
    const x = r.campos[c];
    l.push(`| ${c} | ${pct(x.acuerdo, x.n)} | ${pct(x.acuerdoAltas, x.nAltas)} | ${Object.values(x.confianza).join(" | ")} |`);
  }
  l.push(`| relevante sí/no | ${pct(r.relevanteBinario.acuerdo, r.relevanteBinario.n)} | | | | | |`, "");
  l.push("Relevancia (filas: producción; columnas: sombra)", "", `| | ${RELEVANCIAS.join(" | ")} |`, `|---|${RELEVANCIAS.map(() => "---").join("|")}|`);
  for (const p of RELEVANCIAS) l.push(`| ${p} | ${RELEVANCIAS.map((d) => r.matriz[p][d]).join(" | ")} |`);
  l.push("");
  return { lineas: l, r };
}

// Resumen para decidir la sustitución: últimos 7 días y desde el inicio, con los desacuerdos recientes.
export function resumenMarkdown(sombra, { ahora = Date.now() } = {}) {
  const entradas = sombra?.entradas || [];
  const corridas = sombra?.corridas || [];
  const desde = ahora - 7 * 86_400_000;
  const enSemana = (x) => Date.parse(x.fecha) >= desde;
  const semana = seccion("Últimos 7 días", entradas.filter(enSemana), corridas.filter(enSemana));
  const total = seccion("Desde el inicio", entradas, corridas);
  const primera = entradas[0]?.fecha?.slice(0, 10) || "-";
  const l = [
    "# Sombra de clasificación de noticias", "",
    `Generado ${new Date(ahora).toISOString().slice(0, 16).replace("T", " ")} UTC. Modelo en sombra: ${sombra?.modelo || MODELO_DECISION}. Datos desde ${primera}.`,
    "Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.", "",
    ...semana.lineas, ...total.lineas,
    "## Desacuerdos recientes (máx. 25)", "",
    "| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |", "|---|---|---|---|---|",
  ];
  for (const e of semana.r.desacuerdos.slice(-25).reverse()) {
    const f = (x) => CAMPOS.map((c) => x?.[c] ?? "-").join(" / ");
    l.push(`| ${e.fecha.slice(0, 10)} | ${corto(e.titulo)} | ${f(e.prod)} | ${f(e.dec)} | ${(e.conf || []).map((c) => c.toFixed(2)).join(" / ")} |`);
  }
  return l.join("\n") + "\n";
}

const leerJSON = (ruta, defecto) => { try { return JSON.parse(fs.readFileSync(ruta, "utf8")); } catch { return defecto; } };

export async function main({ root = ROOT, argv = process.argv.slice(2), env = process.env, fetchImpl = fetch, ahora = () => Date.now() } = {}) {
  const arg = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  const dir = path.join(root, "data", "sombra");
  const out = path.join(dir, "noticias-decision.json");
  const resumen = path.join(dir, "noticias-resumen.md");
  // El feed antes de clasificar conserva el titular de lo que producción descarta como irrelevante
  const rutaFeed = arg("--feed") && fs.existsSync(arg("--feed")) ? arg("--feed") : path.join(root, "data", "noticias.json");
  const feed = leerJSON(rutaFeed, { noticias: [] });
  const clasif = leerJSON(path.join(root, "data", "noticias-clasificadas.json"), { items: {}, descartados: [] });
  const previa = leerJSON(out, { corridas: [], entradas: [] });

  let sombra = previa;
  if (!argv.includes("--solo-resumen")) {
    const lista = pendientes(feed, clasif, previa);
    const { entradas, corrida } = await clasificarSombra(lista, { apiKey: env.NVIDIA_API_KEY, fetchImpl, ahora });
    console.log(`Sombra: ${lista.length} pendientes, ${corrida.ok} etiquetados, ${corrida.fallos} fallos${corrida.motivo ? ` (${corrida.motivo})` : ""}${corrida.error ? `. Primer error: ${corrida.error}` : ""}`);
    if (!lista.length || corrida.motivo === "sin clave") return { escrito: false, corrida };
    sombra = rotar(previa, entradas, corrida, { ahora: ahora() });
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(out, serializar(sombra));
  }
  const md = resumenMarkdown(sombra, { ahora: ahora() });
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(resumen, md);
  if (env.GITHUB_STEP_SUMMARY) { try { fs.appendFileSync(env.GITHUB_STEP_SUMMARY, md); } catch {} }
  return { escrito: true };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Pase lo que pase, la sombra nunca hace fallar el flujo de noticias
  main().catch((e) => console.warn(`Sombra de noticias omitida: ${e?.message || e}`)).finally(() => { process.exitCode = 0; });
}
