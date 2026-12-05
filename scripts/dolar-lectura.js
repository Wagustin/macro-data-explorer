// dolar-lectura.js
// «Lectura del dólar»: qué podría presionar al alza y a la baja, para el boletín.
// El modelo de PerData NO predice dirección: el centro del rango es el último cierre y en
// las pruebas las noticias no mejoraron el rango. Por eso la lectura nunca afirma
// «subirá/bajará»: describe factores que PODRÍAN presionar al alza o a la baja, cada uno
// con su dato, y recuerda que el rango es estadístico.
// hechosDolar(datos) es pura y calcula los hechos de los datos que arma el llamador.
// lecturaDolar(datos, opciones) pide al modelo un JSON por horizonte (manana, semana, mes)
// con controles de forma (textoValido), de cifras (hechos citados) y con un revisor de
// segundo modelo; si falla un horizonte tras UN reintento, o el LLM no está disponible,
// sale en versión determinista. Devuelve también modelo y revision por horizonte.
// Ejecutar con datos reales: node scripts/dolar-lectura.js --demo
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { askJSON, askNIM } from "./llm.js";
import { textoValido } from "./news-digest.js";
import { PERU_HOLIDAYS } from "./engine-daily.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f, fallback) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, "data", f), "utf8")); } catch (e) { return fallback; } };

// ---------- utilidades de formato (estilo de build-dolar-html.js / boletin.js) ----------
const nf = (dec = 2) => new Intl.NumberFormat("es-PE", { minimumFractionDigits: dec, maximumFractionDigits: dec });
const n3 = (v) => nf(3).format(Number(v));
const n2 = (v) => nf(2).format(Number(v));
const pctFmt = (v) => `${nf(2).format(Number(v))} %`;
const pctSigno = (v) => `${Number(v) >= 0 ? "+" : "−"}${nf(2).format(Math.abs(Number(v)))} %`;
const varPct = (actual, anterior) => (Number(actual) / Number(anterior) - 1) * 100;
const round2 = (v) => Math.round(Number(v) * 100) / 100;
const serieOk = (serie) => Array.isArray(serie) && serie.length >= 1 && serie.every((p) => Array.isArray(p) && p[0] && Number.isFinite(Number(p[1])));
const fechaLarga = (iso) => {
  if (!iso || typeof iso !== "string") return null;
  const p = iso.slice(0, 10).split("-");
  if (p.length !== 3) return null;
  const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  return `${Number(p[2])} de ${meses[Number(p[1]) - 1]} de ${p[0]}`;
};

// ---------- 1. hechosDolar(datos): hechos calculados, uno por frase corta ----------
const FUENTE_BCRP_DIARIA = "BCRP, estadísticas diarias";
const FUENTE_BCRP_CONTEXTO = "BCRP, estadísticas macroeconómicas y monetarias";

// Factores con dirección. Medido con datos de 2012 a 2026 (umbral fijado en 2012-2018 y
// comprobado fuera de muestra en 2019-2022 y 2023-2026; ver research/factores-dolar/): cuando
// el factor se mueve al menos `umbral` % en cinco sesiones, el sol se movió en el sentido
// indicado en la MISMA ventana entre el 66 % y el 77 % de las veces. Ninguno anticipa el
// siguiente cierre mejor que el azar, por eso el texto dice «suele acompañar» y nunca afirma
// una causa ni un pronóstico. `dolarSiSube`: lado del dólar cuando la variación es positiva
// (precio del cobre al alza; dólar más caro en reales o en pesos).
export const FACTORES = [
  { id: "cobre-5", umbral: 3, dolarSiSube: "a_la_baja" },
  { id: "brl-5", umbral: 2, dolarSiSube: "al_alza" },
  { id: "cop-5", umbral: 2, dolarSiSube: "al_alza" },
];

// Datos viejos no se usan: un factor cuyo último dato tiene más de 3 días hábiles respecto del
// último cierre del dólar (o más de 4 respecto de `hoy`, la fecha del boletín) se descarta.
// El cobre del BCRP suele llegar con 2 días hábiles de rezago; el real y el peso, el mismo día.
const weekday = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay();
export function habilesEntre(desde, hasta) {
  let n = 0;
  const d = new Date(`${String(desde).slice(0, 10)}T12:00:00Z`);
  const fin = new Date(`${String(hasta).slice(0, 10)}T12:00:00Z`);
  while (d < fin) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) n++;
  }
  return n;
}

// Feriados de EE. UU. con la plaza de Lima abierta: en 2012-2026 (100 sesiones) el dólar se
// movió en promedio 0.17 % frente a 0.23 % en el resto, y la diferencia se repite en los tres
// periodos. Las reuniones de la Fed (2021-2026) no mostraron más movimiento al día siguiente,
// y la regularización del impuesto a la renta no tuvo un signo estable: no se mencionan.
function nEsimo(anio, mes, diaSemana, n) {
  const d = new Date(Date.UTC(anio, mes - 1, 1));
  let c = 0;
  while (true) {
    if (d.getUTCDay() === diaSemana && ++c === n) return d.toISOString().slice(0, 10);
    d.setUTCDate(d.getUTCDate() + 1);
  }
}
function ultimo(anio, mes, diaSemana) {
  const d = new Date(Date.UTC(anio, mes, 0));
  while (d.getUTCDay() !== diaSemana) d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
function observado(anio, mes, dia) {
  const d = new Date(Date.UTC(anio, mes - 1, dia));
  if (d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() - 1);
  if (d.getUTCDay() === 0) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
export function feriadoEEUU(iso) {
  const anio = Number(String(iso).slice(0, 4));
  const lista = {
    [observado(anio, 1, 1)]: "Año Nuevo",
    [nEsimo(anio, 1, 1, 3)]: "Día de Martin Luther King",
    [nEsimo(anio, 2, 1, 3)]: "Día de los Presidentes",
    [ultimo(anio, 5, 1)]: "Día de los Caídos",
    [observado(anio, 6, 19)]: "Juneteenth",
    [observado(anio, 7, 4)]: "Día de la Independencia",
    [nEsimo(anio, 9, 1, 1)]: "Día del Trabajo",
    [nEsimo(anio, 11, 4, 4)]: "Día de Acción de Gracias",
    [observado(anio, 12, 25)]: "Navidad",
  };
  return lista[String(iso).slice(0, 10)] || null;
}

export function hechosDolar(datos = {}) {
  const hechos = [];
  const d = datos || {};
  const series = d.series || {};

  const serieDe = (clave) => (serieOk(series[clave]?.serie) ? series[clave].serie : null);
  const penRef = serieDe("PEN")?.at(-1)?.[0] || null;
  const hoy = typeof d.hoy === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.hoy) ? d.hoy : null;
  const reciente = (fecha) => {
    if (hoy) return habilesEntre(fecha, hoy) <= 4;
    if (penRef) return habilesEntre(fecha, penRef) <= 3;
    return true;
  };

  // Dólar: variación en 1 y 5 sesiones
  const pen = serieDe("PEN");
  if (pen) {
    const [f0, v0] = pen[pen.length - 1];
    const [f1, v1] = pen[pen.length - 2];
    const f5 = pen[Math.max(0, pen.length - 6)];
    hechos.push({
      id: "dolar-1",
      texto: `El dólar cerró en S/ ${n3(v0)} el ${fechaLarga(f0)}, con una variación de ${pctSigno(varPct(v0, v1))} en una sesión.`,
      fuente: FUENTE_BCRP_DIARIA,
    });
    hechos.push({
      id: "dolar-5",
      texto: `El dólar cambió ${pctSigno(varPct(v0, f5[1]))} en las últimas 5 sesiones (de S/ ${n3(f5[1])} el ${fechaLarga(f5[0])} a S/ ${n3(v0)}).`,
      fuente: FUENTE_BCRP_DIARIA,
    });
  }

  // Cobre, oro y WTI: variación en 5 sesiones (%)
  const variacion5 = (clave, nombre, unidadFmt) => {
    const s = serieDe(clave);
    if (!s || s.length < 6) return;
    const [f0, v0] = s[s.length - 1];
    if (!reciente(f0)) return;
    const f5 = s[s.length - 6];
    const v = varPct(v0, f5[1]);
    hechos.push({
      id: `${clave.toLowerCase()}-5`,
      texto: `El ${nombre} acumuló ${pctSigno(v)} en cinco sesiones, a ${unidadFmt(v0)} el ${fechaLarga(f0)}.`,
      fuente: FUENTE_BCRP_DIARIA,
      fecha: f0,
      variacion: round2(v),
    });
  };
  variacion5("COBRE", "cobre", (v) => `US$ ${n2(v)} por libra`);
  variacion5("ORO", "oro", (v) => `US$ ${n2(v)} por onza`);
  variacion5("WTI", "petróleo WTI", (v) => `US$ ${n2(v)} por barril`);

  // Monedas de la región: variación del dólar en reales (PTAX) y en pesos colombianos (TRM,
  // fechada por su día de vigencia, que se fija con las operaciones del día hábil anterior).
  const moneda = (clave, id, nombre, simbolo, cuando, fuente) => {
    const s = serieDe(clave);
    if (!s || s.length < 6) return;
    const [f0, v0] = s[s.length - 1];
    if (!reciente(f0)) return;
    const f5 = s[s.length - 6];
    const v = varPct(v0, f5[1]);
    const dec = v0 >= 100 ? 2 : 4;
    hechos.push({
      id,
      texto: `El ${nombre} se ${v >= 0 ? "debilitó" : "fortaleció"} ${fmtPctAbs(v)} frente al dólar en cinco sesiones, de ${simbolo} ${nf(dec).format(f5[1])} a ${simbolo} ${nf(dec).format(v0)} por dólar ${cuando(f0)}.`,
      fuente,
      fecha: f0,
      variacion: round2(v),
    });
  };
  moneda("USDBRL", "brl-5", "real brasileño", "R$", (f) => `al ${fechaLarga(f)}`, "Banco Central do Brasil, PTAX");
  moneda("USDCOP", "cop-5", "peso colombiano", "COP", (f) => `en la TRM vigente el ${fechaLarga(f)}`, "Superintendencia Financiera de Colombia, TRM");

  // Intervención cambiaria del BCRP: suma de las últimas 5 sesiones (millones de US$)
  const interv = (d.contexto || {}).INTERVENCION_BCRP;
  if (serieOk(interv?.serie)) {
    const ultimas = interv.serie.slice(-5);
    const total = ultimas.reduce((acc, [, v]) => acc + Number(v), 0);
    hechos.push({
      id: "intervencion-5",
      texto: `La intervención cambiaria del BCRP sumó US$ ${n2(round2(total))} millones en las 5 sesiones al ${fechaLarga(ultimas[ultimas.length - 1][0])}.`,
      fuente: FUENTE_BCRP_CONTEXTO,
    });
  }

  // Tasa de referencia y reservas (RIN) con su fecha
  const tasa = (d.contexto || {}).TASA_REFERENCIA;
  if (serieOk(tasa?.serie)) {
    // «desde»: the first day of the current value, not the last day of the series
    let i = tasa.serie.length - 1;
    while (i > 0 && Number(tasa.serie[i - 1][1]) === Number(tasa.serie[i][1])) i--;
    const [f] = tasa.serie[i];
    const v = tasa.serie[tasa.serie.length - 1][1];
    hechos.push({
      id: "tasa",
      texto: `La tasa de referencia del BCRP está en ${pctFmt(v)} desde el ${fechaLarga(f)}.`,
      fuente: FUENTE_BCRP_CONTEXTO,
    });
  }
  const rin = (d.contexto || {}).RIN;
  if (serieOk(rin?.serie)) {
    const [f, v] = rin.serie[rin.serie.length - 1];
    hechos.push({
      id: "rin",
      texto: `Las reservas internacionales netas fueron de US$ ${n2(v)} millones el ${fechaLarga(f)}.`,
      fuente: FUENTE_BCRP_CONTEXTO,
    });
  }

  // Hasta 4 titulares recientes del tema dólar/BCRP/metales, con su fuente
  const noticias = Array.isArray(d.noticias) ? d.noticias : [];
  const titulares = noticias
    .filter((n) => n && n.titulo)
    .sort((a, b) => String(b.fecha_iso || "").localeCompare(String(a.fecha_iso || "")))
    .slice(0, 4);
  titulares.forEach((n, i) => {
    hechos.push({
      id: `titular-${i + 1}`,
      texto: `Titular de ${n.fuente || "prensa"}: ${String(n.titulo).trim()}`,
      fuente: n.fuente || "prensa",
    });
  });

  // Qué mirar hoy (sin dirección): solo días hábiles y con la fecha del boletín explícita.
  if (hoy && weekday(hoy) !== 0 && weekday(hoy) !== 6) {
    if (PERU_HOLIDAYS.has(hoy)) {
      hechos.push({ id: "calendario", texto: "Hoy es feriado en el Perú: no habrá cierre del dólar en Lima.", fuente: "Feriados del Perú" });
    } else if (feriadoEEUU(hoy)) {
      hechos.push({
        id: "calendario",
        texto: `Hoy es feriado en EE. UU. (${feriadoEEUU(hoy)}) y la plaza de Lima abre: en esos días el dólar se movió en promedio ${pctFmt(0.17)} frente a ${pctFmt(0.23)} en el resto de sesiones (2012-2026).`,
        fuente: "Medición de PerData con el tipo de cambio del BCRP",
      });
    }
  }

  return hechos;
}

// ---------- 1b. Factores activos, «sin un factor claro» y «qué mirar hoy» ----------
function fechaDeHecho(h) {
  if (h?.fecha) return h.fecha;
  const m = String(h?.texto || "").match(/(\d{1,2}) de ([a-záéíóú]+) de (\d{4})/);
  if (!m) return null;
  const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const mes = meses.indexOf(m[2]) + 1;
  return mes ? `${m[3]}-${String(mes).padStart(2, "0")}-${String(m[1]).padStart(2, "0")}` : null;
}
function variacionDeHecho(h) {
  if (Number.isFinite(h?.variacion)) return h.variacion;
  const m = String(h?.texto || "").match(/([+−-]?\d+(?:[.,]\d+)?) %/);
  return m ? Number(m[1].replace(",", ".").replace("−", "-")) : null;
}

function fraseFactor(id, v, fecha) {
  const p = fmtPctAbs(v);
  const f = fechaLarga(fecha);
  const dolarAlto = id === "cobre-5" ? v < 0 : v > 0;
  const dolar = dolarAlto ? "un dólar más alto" : "un dólar más bajo";
  if (id === "cobre-5") {
    return `El cobre ${v > 0 ? "subió" : "bajó"} ${p} en las cinco sesiones al ${f}; en la historia, un movimiento así suele acompañar un sol más ${dolarAlto ? "débil" : "fuerte"} y, con él, ${dolar}.`;
  }
  const nombre = id === "brl-5" ? "El real brasileño" : "El peso colombiano";
  const cuando = id === "brl-5" ? `al ${f}` : `según la TRM vigente el ${f}`;
  return `${nombre} se ${v > 0 ? "debilitó" : "fortaleció"} ${p} frente al dólar en cinco sesiones ${cuando}; las monedas de la región suelen moverse con el sol, así que eso suele acompañar ${dolar} en Lima.`;
}

// Factores que hoy superan su umbral, con su lado y su frase. Puro: depende solo de los hechos.
export function factoresActivos(hechos) {
  const out = [];
  for (const fac of FACTORES) {
    const h = (hechos || []).find((x) => x.id === fac.id);
    const v = variacionDeHecho(h);
    const fecha = fechaDeHecho(h);
    if (v == null || !fecha || Math.abs(v) < fac.umbral) continue;
    const lado = v > 0 ? fac.dolarSiSube : (fac.dolarSiSube === "al_alza" ? "a_la_baja" : "al_alza");
    out.push({ id: fac.id, lado, texto: fraseFactor(fac.id, v, fecha), fecha });
  }
  return out;
}

// Frase para los días sin factor: dice qué se midió y por qué no alcanza, con cifra y fecha.
export function sinFactorClaro(hechos) {
  if (factoresActivos(hechos).length) return null;
  const partes = [];
  const byId = (id) => (hechos || []).find((x) => x.id === id);
  const cobre = byId("cobre-5");
  if (variacionDeHecho(cobre) != null && fechaDeHecho(cobre)) {
    const v = variacionDeHecho(cobre);
    partes.push(`el cobre ${v >= 0 ? "subió" : "bajó"} ${fmtPctAbs(v)} (al ${fechaLarga(fechaDeHecho(cobre))})`);
  }
  for (const [id, nombre, pre] of [["brl-5", "el real brasileño", "al"], ["cop-5", "el peso colombiano", "TRM del"]]) {
    const h = byId(id);
    const v = variacionDeHecho(h);
    if (v != null && fechaDeHecho(h)) partes.push(`${nombre} se ${v >= 0 ? "debilitó" : "fortaleció"} ${fmtPctAbs(v)} frente al dólar (${pre} ${fechaLarga(fechaDeHecho(h))})`);
  }
  if (!partes.length) return "Sin un factor claro hoy: no hay datos recientes del cobre ni de las monedas de la región.";
  const lista = partes.length > 1 ? `${partes.slice(0, -1).join(", ")} y ${partes.at(-1)}` : partes[0];
  return `Sin un factor claro hoy. En cinco sesiones, ${lista}: ninguno llega al umbral (3 % en el cobre, 2 % en las monedas) desde el que esos movimientos suelen acompañar al sol.`;
}

export function mirarHoy(hechos) {
  return (hechos || []).filter((h) => h.id === "calendario").map((h) => ({ texto: h.texto, hechos: [h.id] }));
}

// ---------- 2. Validación de forma, cifras y prohibición de afirmaciones ----------
// Nota: \b no funciona con á (no es \w en JS): «subirá» no tendría borde final.
// Se usa /(^|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ])...($|[^A-Za-z...])/ como hace news-digest.
const palabra = (w) => new RegExp(`(?:^|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ])${w}(?:$|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ])`, "i");
const PROHIBIDO = [
  { re: palabra("subirá"), msg: "afirma «subirá» como certeza" },
  { re: palabra("bajará"), msg: "afirma «bajará» como certeza" },
  { re: palabra("subiran") , msg: "afirma la dirección sin matiz" },
  { re: palabra("bajaran") , msg: "afirma la dirección sin matiz" },
  { re: palabra("comprar") , msg: "recomienda comprar o vender" },
  { re: palabra("vender") , msg: "recomienda comprar o vender" },
  { re: palabra("recomendamos") , msg: "recomienda acción" },
  { re: palabra("timesfm") , msg: "nombra TimesFM" },
  { re: palabra("presionará"), msg: "afirma la presión como certeza" },
  { re: palabra("provocará"), msg: "afirma una causa" },
  { re: palabra("causará"), msg: "afirma una causa" },
];

export function prohibidoOk(texto) {
  const t = String(texto || "");
  return PROHIBIDO.every(({ re }) => !re.test(t));
}

function numsDe(texto) {
  return (String(texto || "").match(/\d+(?:[.,]\d+)?/g) || []).map((n) => n.replace(",", "."));
}

// Control de cifras: cada cifra del texto debe aparecer en alguno de los hechos
// citados (o en el rango publicado para el resumen, que el llamador pasa aparte).
// Solo se eximen los días del mes (1-31 sin decimales) y el año 2026 en fechas;
// el grounded() del digest exime <32 porque allí solo hay días de mes, pero aquí
// una variación inventada (p. ej. 9.99 %) también es <32 y debe rechazarse.
export function cifrasEnHechos(texto, hechosIds, hechos, rango) {
  const byId = {};
  for (const h of hechos || []) byId[h.id] = h.texto || "";
  const fuente = hechosIds.map((id) => byId[id] || "").join(" ");
  const conocidas = new Set(numsDe(fuente));
  if (rango) for (const v of [rango.p10, rango.p50, rango.p90]) {
    conocidas.add(String(Number(v)));
    conocidas.add(n3(v).replace(",", "."));
    conocidas.add(n2(v).replace(",", "."));
  }
  return numsDe(texto).every((n) => {
    if (conocidas.has(n) || conocidas.has(String(Number(n)))) return true;
    if (n === "2026") return true;
    // día del mes: entero entre 1 y 31, sin decimales
    if (/^\d{1,2}$/.test(n)) {
      const v = Number(n);
      if (v >= 1 && v <= 31) return true;
    }
    return false;
  });
}

function bloqueValido(texto, hechosIds, hechos, rango) {
  return textoValido(texto, { minPalabras: 4 }) && prohibidoOk(texto) && cifrasEnHechos(texto, hechosIds, hechos, rango);
}

// ---------- 3. Prompts ----------
const RANGOS_TRAD = {
  manana: "el siguiente cierre",
  semana: "la próxima semana",
  mes: "el próximo mes",
};

const paraModelo = (hechos) => hechos.filter((h) => h.id !== "calendario");
function lineaActivos(hechos) {
  const act = factoresActivos(hechos);
  if (!act.length) return "Factores que hoy superan su umbral: ninguno. Deja al_alza y a_la_baja vacíos.";
  return `Factores que hoy superan su umbral (y el único lado permitido para cada uno): ${act.map((a) => `${a.id} → ${a.lado}`).join("; ")}.`;
}
const REGLAS_DIRECCION = `Reglas de dirección (obligatorias, medidas con datos de 2012 a 2026): solo tres hechos pueden ir en al_alza o a_la_baja, y solo si superan su umbral de variación en cinco sesiones: el cobre (cobre-5, umbral 3 %: si sube, suele acompañar un sol más fuerte y un dólar más bajo; si baja, lo contrario), el real brasileño (brl-5) y el peso colombiano (cop-5) (umbral 2 %: si se debilitan frente al dólar, suele acompañar un dólar más alto en Lima; si se fortalecen, uno más bajo). Es una relación de acompañamiento en la misma ventana, no una causa ni un pronóstico: escribe «suele acompañar», nunca «provoca», «hará» ni «presionará». Cada punto con dirección cita su cifra y la fecha del dato tal como aparece en el hecho. El oro, el petróleo, los movimientos del propio dólar, las operaciones del BCRP, la tasa de referencia, las reservas y los titulares van solo en «contexto», con su cifra y sin decir hacia dónde empujan.`;

function promptHorizonte(nombreHor, hechosTodos, rango) {
  const hechos = paraModelo(hechosTodos);
  const lista = hechos.map((h) => `${h.id}|${h.fuente}|${h.texto}`).join("\n");
  return `Eres el redactor del boletín de PerData, un medio económico del Perú. Escribes la lectura de lo que PODRÍA presionar al alza o a la baja al dólar en ${RANGOS_TRAD[nombreHor] || nombreHor}, sin afirmar la dirección.
Hechos disponibles (formato: id|fuente|hecho):
${lista}

Rango estadístico para ${RANGOS_TRAD[nombreHor] || nombreHor}: P10 S/ ${n3(rango.p10)}, P50 S/ ${n3(rango.p50)}, P90 S/ ${n3(rango.p90)}${rango.fecha ? `, fecha objetivo ${rango.fecha}` : ""}. El rango es estadístico: describe una frecuencia histórica, no una promesa; el centro es el último cierre.
El modelo de PerData NO predice dirección: nunca afirmas «subirá» ni «bajará», nunca recomiendas comprar o vender, nunca nombras TimesFM y no usas cifras que no estén en los hechos citados. Cada punto cita los ids de los hechos que lo respaldan.

${REGLAS_DIRECCION}
${lineaActivos(hechosTodos)}

Escribe en español de Perú, tono llano de periodista económico, sin emojis, con tildes.

Devuelve SOLO este JSON:
{"contexto":[{"texto":"hecho relevante sin dirección, con su cifra","hechos":["id"]}],"al_alza":[{"texto":"una frase que describe un factor que podría presionar el dólar al alza, con su cifra","hechos":["id de hecho"]}],"a_la_baja":[{"texto":"una frase que describe un factor que podría presionar el dólar a la baja, con su cifra","hechos":["id de hecho"]}],"resumen":"resumen de máximo 45 palabras que cita el rango"}
Como máximo un punto por factor; es válido dejar un lado vacío.`;
}

function promptReintento(nombreHor, horizontesFallidos, hechosTodos, rango, motivo) {
  const fallido = horizontesFallidos || {};
  const hechos = paraModelo(hechosTodos);
  const lista = hechos.map((h) => `${h.id}|${h.fuente}|${h.texto}`).join("\n");
  const detalle = motivo ? `El revisor rechazó el texto por: ${motivo}.` : "El texto anterior no pasó el control de forma o de cifras.";
  return `Eres el redactor del boletín de PerData. ${detalle} Vuelve a redactar el horizonte ${nombreHor} desde estos hechos (formato: id|fuente|hecho):
${lista}

Rango estadístico: P10 S/ ${n3(rango.p10)}, P50 S/ ${n3(rango.p50)}, P90 S/ ${n3(rango.p90)}.
Texto rechazado: ${String(fallido.texto || "").slice(0, 400)}

${REGLAS_DIRECCION}
${lineaActivos(hechosTodos)}
Reglas obligatorias: todo en español con tildes, tono llano, sin emojis; frases completas terminadas en punto; nunca afirmas «subirá», «bajará», «comprar» ni «vender»; ninguna cifra fuera de los hechos citados (cada punto cita sus ids); resumen de máximo 45 palabras que cita el rango.

Devuelve SOLO este JSON:
{"contexto":[{"texto":"frase sin dirección","hechos":["id"]}],"al_alza":[{"texto":"frase","hechos":["id"]}],"a_la_baja":[{"texto":"frase","hechos":["id"]}],"resumen":"máximo 45 palabras"}`;
}

function promptRevision(nombreHor, texto, hechosIds, hechos) {
  const citados = (hechosIds || []).map((id) => hechos.find((h) => h.id === id)).filter(Boolean);
  const lista = citados.map((h) => `${h.id}|${h.fuente}|${h.texto}`).join("\n") || "(sin hechos citados)";
  return `Eres el revisor de PerData. Otro modelo redactó la lectura del horizonte ${nombreHor} a partir de los hechos citados; tú no redactas, solo compruebas.

Hechos citados (formato: id|fuente|hecho):
${lista}

Lectura redactada:
${String(texto || "").slice(0, 600)}

Evalúa solo estos tres puntos:
(a) Fidelidad: el texto no añade hechos, cifras, causas ni nombres que no estén en los hechos citados.
(b) El texto no afirma dirección («subirá», «bajará») ni causas («provoca», «hará»), no recomienda comprar o vender y no nombra TimesFM; un factor con dirección se describe como algo que «suele acompañar» al sol.
(c) El español es correcto, con tildes, sin emojis ni palabras cortadas.

Devuelve SOLO este JSON:
{"ok": true|false, "motivo": "si ok es false, una frase con lo que falla; si es true, cadena vacía"}`;
}

// ---------- 4. Revisor: news-digest.js no exporta revisorNIM ni modelosRevisor ----------
// Se replica mínimo aquí: llamada directa a askNIM con NIM_REVIEW_MODEL (mismo criterio que el digest).
const REVISOR_RESPALDO = "minimaxai/minimax-m3.1-flash";

function modelosRevisor() {
  const primero = process.env.NIM_REVIEW_MODEL || "mistralai/mistral-large-4-1t-a52b";
  return [...new Set([primero, REVISOR_RESPALDO])];
}

async function revisorNIM(nombreHor, texto, hechosIds, hechos) {
  if (!process.env.NVIDIA_API_KEY) return null;
  for (const model of modelosRevisor()) {
    const res = await askNIM(model, promptRevision(nombreHor, texto, hechosIds, hechos), { timeoutMs: 30000, maxTokens: 1000 });
    if (typeof res?.out?.ok === "boolean") return { modelo: res.model, ok: res.out.ok, motivo: String(res.out.motivo || "") };
  }
  return null;
}

// ---------- 5. Versión determinista ----------
export function lecturaDeterminista(hechos, rango, nombreHor) {
  const byId = (id) => hechos.find((h) => h.id === id);
  // Direction only for the factors measured in FACTORES (copper, Brazilian real, Colombian peso)
  // and only above their threshold. Gold, oil, the dollar's own moves and the BCRP operations
  // are NOT given a direction: they go to «contexto». Headlines are not added: a headline is not a factor.
  const al_alza = [];
  const a_la_baja = [];
  for (const f of factoresActivos(hechos)) {
    if (bloqueValido(f.texto, [f.id], hechos)) (f.lado === "al_alza" ? al_alza : a_la_baja).push({ texto: f.texto, hechos: [f.id] });
  }
  const contexto = [];
  for (const h of [byId("intervencion-5"), byId("tasa"), byId("rin"), byId("dolar-5")]) {
    if (h && bloqueValido(h.texto, [h.id], hechos)) contexto.push({ texto: h.texto, hechos: [h.id] });
  }

  const resumen = `El rango para ${RANGOS_TRAD[nombreHor] || nombreHor} va entre S/ ${n3(rango.p10)} y S/ ${n3(rango.p90)}, con centro en el último cierre; es una estadística, no una promesa.`;
  return {
    al_alza: al_alza.slice(0, 3),
    a_la_baja: a_la_baja.slice(0, 3),
    contexto: contexto.slice(0, 5),
    resumen,
  };
}

// Directional guard for the model's output. A point keeps a direction only when it cites an
// active factor: it goes to that factor's side, and if its wording lacks the date of the data or
// the prudent «suele» it is replaced by the deterministic sentence. A directional point without an
// active factor is dropped (not moved to «contexto», where its wording would still claim a
// direction). Active factors the model left out are added with their deterministic sentence.
const ID_FACTOR = new Set(FACTORES.map((f) => f.id));
const DIRECCIONAL = /presion|al alza|a la baja|suele acompañar|sol más (?:fuerte|débil)|dólar más (?:alto|bajo)|empuj/i;
export function corregirDireccion(out, hechos) {
  const activos = Object.fromEntries(factoresActivos(hechos).map((f) => [f.id, f]));
  const alza = []; const baja = []; const usados = new Set();
  const reparte = (p) => {
    const id = (p?.hechos || []).find((x) => ID_FACTOR.has(x));
    const f = id && activos[id];
    if (!f || usados.has(id)) return;
    usados.add(id);
    const fecha = fechaLarga(f.fecha);
    const prudente = /suele/i.test(p.texto || "") && String(p.texto || "").includes(fecha);
    (f.lado === "al_alza" ? alza : baja).push(prudente ? p : { texto: f.texto, hechos: [id] });
  };
  for (const p of out?.al_alza || []) reparte(p);
  for (const p of out?.a_la_baja || []) reparte(p);
  for (const f of Object.values(activos)) {
    if (!usados.has(f.id)) (f.lado === "al_alza" ? alza : baja).push({ texto: f.texto, hechos: [f.id] });
  }
  const contexto = (Array.isArray(out?.contexto) ? out.contexto : []).filter((p) => p && !DIRECCIONAL.test(String(p.texto || "")));
  return { ...out, al_alza: alza, a_la_baja: baja, contexto };
}

function fmtPctAbs(v) {
  return `${nf(2).format(Math.abs(Number(v)))} %`;
}

// ---------- 6. lecturaDolar(datos, opciones) ----------
export async function lecturaDolar(datos, opciones = {}) {
  const hechos = hechosDolar(datos);
  const rangos = (datos || {}).rangos || {};
  const horizontes = ["manana", "semana", "mes"];
  const ask = opciones.askJSON || askJSON;
  const revisar = opciones.revisar || revisorNIM;

  // «Sin un factor claro hoy» and «Qué mirar hoy» do not depend on the horizon or on the model.
  const resultado = {
    actualizado: new Date().toISOString(), hechos, horizontes: {}, modelo: null, revision: null,
    sin_factor: sinFactorClaro(hechos), mirar_hoy: mirarHoy(hechos),
  };

  for (const nombreHor of horizontes) {
    const rango = rangos[nombreHor];
    if (!rango || !Number.isFinite(Number(rango.p10))) {
      resultado.horizontes[nombreHor] = lecturaDeterminista(hechos, rango || { p10: 0, p50: 0, p90: 0 }, nombreHor);
      resultado.horizontes[nombreHor].determinista = true;
      continue;
    }

    const ordena = (out) => {
      const okPunto = (p) => p && typeof p.texto === "string" && Array.isArray(p.hechos) && p.hechos.length && bloqueValido(p.texto, p.hechos, hechos, rango);
      const malPunto = (p) => p && typeof p.texto === "string" && Array.isArray(p.hechos) && p.hechos.length && p.hechos.some((id) => hechos.some((h) => h.id === id)) && !okPunto(p);
      const mal = (Array.isArray(out?.al_alza) ? out.al_alza.filter(malPunto) : []).concat(Array.isArray(out?.a_la_baja) ? out.a_la_baja.filter(malPunto) : []);
      return {
        al_alza: Array.isArray(out?.al_alza) ? out.al_alza.filter(okPunto).slice(0, 3) : [],
        a_la_baja: Array.isArray(out?.a_la_baja) ? out.a_la_baja.filter(okPunto).slice(0, 3) : [],
        contexto: Array.isArray(out?.contexto) ? out.contexto.filter(okPunto).slice(0, 5) : [],
        resumen: typeof out?.resumen === "string" ? String(out.resumen) : "",
        mal,
      };
    };
    const pasaControles = (cand) => {
      // (a) forma con textoValido, (b) cifras en hechos citados: cada punto ya lo pasó en okPunto;
      // si el modelo trajo un punto con cifras inventadas o prohibido, todo el horizonte falla
      if (cand.mal && cand.mal.length) return false;
      const resumenOk = !cand.resumen || (textoValido(cand.resumen, { minPalabras: 4 }) && prohibidoOk(cand.resumen) && cifrasEnHechos(cand.resumen, ["dolar-1"], hechos, rango));
      return resumenOk;
    };
    const textoDe = (cand) => [
      ...(cand.al_alza || []).map((p) => `${p.texto}`),
      ...(cand.a_la_baja || []).map((p) => `${p.texto}`),
      cand.resumen || "",
    ].join(" ");

    let salida = null;
    let modeloUsado = null;
    let revision = { modelo: null, ok: null, motivo: "sin modelo" };
    let salidaPrev = null;
    let motivoPrev = null;

    if (process.env.NVIDIA_API_KEY || opciones.askJSON) {
      for (let intento = 0; intento < 2 && !salida; intento++) {
        const prompt = intento === 0
          ? promptHorizonte(nombreHor, hechos, rango)
          : promptReintento(nombreHor, salidaPrev, hechos, rango, motivoPrev);
        let res = null;
        try {
          res = await ask(prompt, { budgetMs: 120 * 1000 });
        } catch (e) {
          console.error(`Lectura ${nombreHor}: ${e.message}`);
        }
        if (!res || !res.out) continue;
        // Form, figures and forbidden words are checked on the model's raw points, before the
        // direction guard may replace a sentence with the deterministic one.
        const malCrudo = ordena(res.out).mal;
        const cand = ordena(corregirDireccion(res.out, hechos));
        cand.mal = malCrudo.concat(cand.mal);
        if (!pasaControles(cand)) {
          if (intento === 0) {
            salidaPrev = { texto: (cand.mal?.[0]?.texto || textoDe(cand)).slice(0, 400) };
            motivoPrev = "el resumen o los puntos no pasaron el control de forma o de cifras";
          }
          continue;
        }
        const { mal, ...candLimpio } = cand;
        const ids = [...candLimpio.al_alza, ...candLimpio.a_la_baja, ...(candLimpio.contexto || [])].flatMap((p) => p.hechos);
        const rev = await revisar(nombreHor, textoDe(candLimpio), ids, hechos);
        if (!rev) {
          // revisor caído: solo pasa lo que cumple forma y cifras (ya comprobado)
          salida = candLimpio;
          modeloUsado = res.model;
          revision = { modelo: null, ok: null, motivo: "revisor no disponible" };
          break;
        }
        if (rev.ok) {
          salida = candLimpio;
          modeloUsado = res.model;
          revision = { modelo: rev.modelo, ok: true, motivo: rev.motivo };
          break;
        }
        // revisor rechazó: UN reintento con el motivo
        if (intento === 0) {
          salidaPrev = { texto: textoDe(candLimpio) };
          motivoPrev = rev.motivo || "fidelidad";
        }
        salida = null;
        revision = { modelo: rev.modelo, ok: false, motivo: rev.motivo };
      }
    }

    if (salida) {
      resultado.horizontes[nombreHor] = { ...salida, determinista: false, modelo: modeloUsado, revision };
      resultado.modelo = resultado.modelo || modeloUsado;
      resultado.revision = resultado.revision || revision;
    } else {
      // (d) si falla un horizonte tras UN reintento, versión determinista
      resultado.horizontes[nombreHor] = { ...lecturaDeterminista(hechos, rango, nombreHor), determinista: true };
      resultado.horizontes[nombreHor].modelo = modeloUsado || null;
      resultado.horizontes[nombreHor].revision = { modelo: null, ok: null, motivo: "versión determinista" };
      if (!resultado.modelo && modeloUsado) resultado.modelo = modeloUsado;
      if (!resultado.revision) resultado.revision = resultado.horizontes[nombreHor].revision;
    }
  }

  resultado.modelo = resultado.modelo || null;
  resultado.revision = resultado.revision || { modelo: null, ok: null, motivo: "sin modelo" };
  return resultado;
}

// ---------- 7. Demo: arma datos desde data/ (mes desde el endpoint público) ----------
async function mesDesdeApi() {
  try {
    const r = await fetch("https://perdata.site/api/forecast?symbol=PEN=X&horizon=1", { signal: AbortSignal.timeout(15000) });
    if (!r.ok) return null;
    const f = await r.json();
    if (!f?.quantiles) return null;
    return { p10: f.quantiles.p10, p50: f.predictedPrice, p90: f.quantiles.p90, fecha: f.horizonDate };
  } catch (e) {
    console.warn(`Aviso: no se pudo leer el rango del mes (${e.message}).`);
    return null;
  }
}

function armaDatosDemo(mes) {
  const bcrp = read("official/bcrp-daily.json", { series: {} });
  const ctx = read("official/bcrp-contexto.json", { series: {} });
  const daily = read("daily-forecasts.json", { simbolos: {} });
  const pen = daily.simbolos?.PEN || {};
  const rangos = {
    manana: pen.manana ? { p10: pen.manana.p10, p50: pen.manana.p50, p90: pen.manana.p90, fecha: pen.manana.fecha_objetivo } : null,
    semana: pen.semana ? { p10: pen.semana.p10, p50: pen.semana.p50, p90: pen.semana.p90, fecha: pen.semana.fecha_objetivo } : null,
    mes: mes || null, // el mes viene del llamador (endpoint público o periódico)
  };
  const series = {};
  for (const k of ["PEN", "COBRE", "ORO", "WTI"]) if (bcrp.series?.[k]?.serie) series[k] = { serie: bcrp.series[k].serie };
  const region = read("official/region-fx.json", { series: {} });
  for (const k of ["USDBRL", "USDCOP"]) if (region.series?.[k]?.serie) series[k] = { serie: region.series[k].serie };
  const contexto = {};
  for (const k of ["INTERVENCION_BCRP", "TASA_REFERENCIA", "RIN"]) if (ctx.series?.[k]?.serie) contexto[k] = { serie: ctx.series[k].serie };
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date());

  const clasif = read("noticias-clasificadas.json", { items: {} }).items || {};
  const feed = read("noticias.json", { noticias: [] }).noticias || [];
  const byId = Object.fromEntries(feed.map((n) => [n.id, n]));
  const since = Date.now() - 36 * 36e5;
  const TEMAS = new Set(["Dólar y BCRP", "Minería y metales", "Economía y fiscal"]);
  const noticias = Object.entries(clasif)
    .filter(([, v]) => TEMAS.has(v.tema))
    .map(([id]) => byId[id])
    .filter((n) => n && Date.parse(n.fecha_iso) >= since)
    .sort((a, b) => String(b.fecha_iso).localeCompare(String(a.fecha_iso)))
    .slice(0, 12)
    .map((n) => ({ titulo: n.titulo, fuente: n.fuente, fecha_iso: n.fecha_iso }));

  return { series, contexto, rangos, noticias, hoy };
}

async function main() {
  const mes = await mesDesdeApi();
  const datos = armaDatosDemo(mes);
  // Sin LLM disponible, todo sale en versión determinista (regla del brief)
  const out = await lecturaDolar(datos);
  const qaDir = path.resolve(ROOT, "..", "handoff", "qa");
  fs.mkdirSync(qaDir, { recursive: true });
  const destino = path.join(qaDir, "lectura-dolar-ejemplo.json");
  fs.writeFileSync(destino, JSON.stringify(out, null, 1) + "\n");
  console.log(`Ejemplo: ${destino}`);
  console.log(JSON.stringify(out, null, 1));
}

const esPrincipal = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (esPrincipal) await main();

export const HORIZONTES = ["manana", "semana", "mes"];
