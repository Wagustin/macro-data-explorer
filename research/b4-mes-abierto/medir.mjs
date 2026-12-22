// Mide cuánto ruido mete tomar como "cierre de mes" un precio de mitad de mes.
// Sin red: lee la serie diaria de BCRP desde archivo (por defecto data/official/bcrp-daily.json).
// Uso: node research/b4-mes-abierto/medir.mjs [ruta-al-json]
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const RUTA_POR_DEFECTO = path.join(ROOT, "data", "official", "bcrp-daily.json");
const SERIES = ["PEN", "COBRE", "ORO", "PLATA", "ZINC", "WTI"];
const HORIZONTES = [1, 3, 12];
const FRACCIONES = [0.25, 0.5, 0.75];

// Devuelve el mes "AAAA-MM" de una fecha "AAAA-MM-DD".
export function mesDeFecha(fecha) {
  return String(fecha).slice(0, 7);
}

// Número de días del mes "AAAA-MM".
export function diasDelMes(mes) {
  const [anio, m] = mes.split("-").map(Number);
  return new Date(Date.UTC(anio, m, 0)).getUTCDate();
}

// Agrupa una serie [[fecha, valor], ...] por mes, conservando orden y solo valores finitos y positivos.
export function agruparPorMes(serie) {
  const meses = new Map();
  for (const [fecha, valor] of serie) {
    const v = Number(valor);
    if (!Number.isFinite(v) || v <= 0) continue;
    const mes = mesDeFecha(fecha);
    if (!meses.has(mes)) meses.set(mes, []);
    meses.get(mes).push({ fecha: String(fecha), dia: Number(String(fecha).slice(8, 10)), valor: v });
  }
  for (const dias of meses.values()) dias.sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
  return meses;
}

// Meses completos: todos menos el último mes con dato de la serie (puede estar en curso).
// Devuelve el mapa mes -> días, solo para meses completos.
export function mesesCompletos(serie) {
  const meses = agruparPorMes(serie);
  const claves = [...meses.keys()].sort();
  const completos = new Map();
  for (const mes of claves.slice(0, -1)) completos.set(mes, meses.get(mes));
  return completos;
}

// Cierre de cada mes completo = último valor del mes.
export function cierresMensuales(serie) {
  const cierres = new Map();
  for (const [mes, dias] of mesesCompletos(serie)) cierres.set(mes, dias.at(-1).valor);
  return cierres;
}

// Retornos mensuales ln(cierre_t / cierre_t-1) entre meses completos consecutivos.
export function retornosMensuales(serie) {
  const cierres = cierresMensuales(serie);
  const claves = [...cierres.keys()].sort();
  const retornos = [];
  for (let i = 1; i < claves.length; i++) {
    if (monthIndex(claves[i]) - monthIndex(claves[i - 1]) !== 1) continue;
    retornos.push(Math.log(cierres.get(claves[i]) / cierres.get(claves[i - 1])));
  }
  return retornos;
}

function monthIndex(mes) {
  const [anio, m] = mes.split("-").map(Number);
  return anio * 12 + (m - 1);
}

// Para cada día con dato de un mes completo: r = ln(cierre_fin_de_mes / valor_d),
// fracción del mes transcurrida f = (día - 1) / días_del_mes y decil (0 a 9).
export function retornosHastaFinDeMes(serie) {
  const registros = [];
  for (const [mes, dias] of mesesCompletos(serie)) {
    const cierre = dias.at(-1).valor;
    const total = diasDelMes(mes);
    for (const { fecha, dia, valor } of dias) {
      const fraccion = (dia - 1) / total;
      registros.push({
        mes,
        fecha,
        fraccion,
        decil: Math.min(9, Math.floor(fraccion * 10)),
        r: Math.log(cierre / valor),
      });
    }
  }
  return registros;
}

function media(valores) {
  return valores.reduce((s, v) => s + v, 0) / valores.length;
}

// Desviación típica muestral (n - 1). Devuelve null si hay menos de 2 valores.
export function desviacion(valores) {
  if (valores.length < 2) return null;
  const m = media(valores);
  return Math.sqrt(valores.reduce((s, v) => s + (v - m) ** 2, 0) / (valores.length - 1));
}

// Resume r por decil de fracción del mes. sigma1 = desviación típica de los retornos mensuales completos.
export function resumenPorFraccion(registros, sigma1) {
  const filas = [];
  for (let decil = 0; decil < 10; decil++) {
    const rs = registros.filter((x) => x.decil === decil).map((x) => x.r);
    const sd = desviacion(rs);
    filas.push({
      rango: `${decil * 10}-${(decil + 1) * 10} %`,
      decil,
      n: rs.length,
      desv_r: sd,
      media_abs_r: rs.length ? media(rs.map((r) => Math.abs(r))) : null,
      razon_sigma1: sd !== null && sigma1 ? sd / sigma1 : null,
    });
  }
  return filas;
}

// Escenarios bajo paseo aleatorio:
// cerrado: sigma_h = sigma_1 * sqrt(h)
// abierto: sigma_h = sqrt(sigma_1^2 * h + var(r | fracción f)), con var del decil que contiene f.
export function escenariosHorizonte(registros, sigma1, horizontes = HORIZONTES, fracciones = FRACCIONES) {
  const filas = [];
  for (const f of fracciones) {
    const decil = Math.min(9, Math.floor(f * 10));
    const rs = registros.filter((x) => x.decil === decil).map((x) => x.r);
    const sdR = desviacion(rs);
    if (sdR === null) continue;
    for (const h of horizontes) {
      const cerrado = sigma1 * Math.sqrt(h);
      const abierto = Math.sqrt(sigma1 ** 2 * h + sdR ** 2);
      filas.push({
        fraccion: f,
        decil,
        h,
        sigma_cerrado: cerrado,
        sigma_abierto: abierto,
        diferencia_pct: ((abierto - cerrado) / cerrado) * 100,
      });
    }
  }
  return filas;
}

// Analiza una serie completa y devuelve todos los resultados.
export function analizarSerie(serie) {
  const registros = retornosHastaFinDeMes(serie);
  const mensuales = retornosMensuales(serie);
  const sigma1 = desviacion(mensuales);
  const meses = [...mesesCompletos(serie).keys()].sort();
  return {
    meses_completos: meses.length,
    primer_mes: meses[0] ?? null,
    ultimo_mes_completo: meses.at(-1) ?? null,
    ultimo_dato: serie.length ? String(serie.at(-1)[0]) : null,
    n_retornos_mensuales: mensuales.length,
    sigma_1: sigma1,
    por_fraccion: resumenPorFraccion(registros, sigma1),
    horizontes: escenariosHorizonte(registros, sigma1),
  };
}

function fmt(x, dec = 4) {
  return x === null || x === undefined || !Number.isFinite(x) ? "n/d" : x.toFixed(dec);
}

function main() {
  const ruta = process.argv[2] ? path.resolve(process.argv[2]) : RUTA_POR_DEFECTO;
  const datos = JSON.parse(fs.readFileSync(ruta, "utf8"));
  const salida = {};
  for (const simbolo of SERIES) {
    const serie = datos.series?.[simbolo]?.serie;
    if (!Array.isArray(serie)) continue;
    const res = analizarSerie(serie);
    salida[simbolo] = res;
    console.log(`\n## ${simbolo}  (meses completos: ${res.meses_completos}, ${res.primer_mes} a ${res.ultimo_mes_completo}; último dato: ${res.ultimo_dato}; sigma_1 = ${fmt(res.sigma_1)})`);
    console.log("| Fracción del mes | n | desv. r | media abs. r | desv. r / sigma_1 |");
    console.log("|---|---|---|---|---|");
    for (const f of res.por_fraccion) {
      console.log(`| ${f.rango} | ${f.n} | ${fmt(f.desv_r)} | ${fmt(f.media_abs_r)} | ${fmt(f.razon_sigma1, 3)} |`);
    }
    console.log("| h | f | sigma_h cerrado | sigma_h abierto | diferencia % |");
    console.log("|---|---|---|---|---|");
    for (const e of res.horizontes) {
      console.log(`| ${e.h} | ${e.fraccion} | ${fmt(e.sigma_cerrado)} | ${fmt(e.sigma_abierto)} | ${fmt(e.diferencia_pct, 2)} |`);
    }
  }
  return salida;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
