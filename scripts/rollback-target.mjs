// Elige a qué versión del Worker volver. deploy.yml etiqueta cada versión con el SHA desplegado y el
// último commit con código («deploy <sha12> code <code12>» en el mensaje). Volver a la versión
// inmediatamente anterior sirve de poco: casi siempre es el mismo código con datos de una hora antes.
// Se busca la versión más reciente, anterior a la activa, cuyo commit de código sea distinto.
// Si la activa no tiene etiqueta (versiones previas a este cambio) no hay destino y el workflow usa el
// retroceso de siempre (la versión anterior).
// Uso (rollback.yml): node scripts/rollback-target.mjs   (CLOUDFLARE_API_TOKEN y CLOUDFLARE_ACCOUNT_ID)
// Escribe destino=<id o vacío> y detalle=<texto> en GITHUB_OUTPUT.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WORKER = "perdata-cf";

export function anotacion(version) {
  const mensaje = version?.annotations?.["workers/message"] || "";
  const m = mensaje.match(/^deploy ([0-9a-f]{7,40}) code ([0-9a-f]{7,40})$/);
  return m ? { sha: m[1], code: m[2] } : null;
}

const numero = (v) => Number(v?.number ?? NaN);

// versiones: items de la API de versiones de Cloudflare; actualId: versión con 100 % del tráfico.
export function elegirDestino({ versiones = [], actualId }) {
  const actual = versiones.find((v) => v.id === actualId);
  if (!actual) return { destino: null, detalle: "no encontré la versión activa en la lista" };
  const codigoActual = anotacion(actual)?.code;
  if (!codigoActual) return { destino: null, detalle: "la versión activa no tiene etiqueta de código" };
  const anteriores = versiones
    .filter((v) => numero(v) < numero(actual))
    .sort((a, b) => numero(b) - numero(a));
  for (const v of anteriores) {
    const a = anotacion(v);
    if (a && a.code !== codigoActual) {
      return { destino: v.id, detalle: `versión ${v.number} (código ${a.code}, desplegada ${a.sha}) en lugar de la ${actual.number} (código ${codigoActual})` };
    }
  }
  return { destino: null, detalle: `ninguna versión anterior etiquetada tiene un código distinto de ${codigoActual}` };
}

async function api(ruta, token, fetchImpl = fetch) {
  const r = await fetchImpl(`https://api.cloudflare.com/client/v4${ruta}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(20000),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.success === false) throw new Error(`Cloudflare ${ruta.split("?")[0]}: HTTP ${r.status}`);
  return d.result;
}

export async function buscarDestino({ token, cuenta, fetchImpl = fetch, paginas = 3 }) {
  const base = `/accounts/${cuenta}/workers/scripts/${WORKER}`;
  const { deployments = [] } = await api(`${base}/deployments`, token, fetchImpl);
  const vigente = (deployments[0]?.versions || []).find((v) => v.percentage === 100) || deployments[0]?.versions?.[0];
  if (!vigente) return { destino: null, detalle: "no encontré el despliegue activo" };
  const versiones = [];
  for (let page = 1; page <= paginas; page++) {
    const res = await api(`${base}/versions?deployable=true&per_page=100&page=${page}`, token, fetchImpl);
    const items = res?.items || [];
    versiones.push(...items);
    if (items.length < 100) break;
  }
  return elegirDestino({ versiones, actualId: vigente.version_id });
}

async function main() {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const cuenta = process.env.CLOUDFLARE_ACCOUNT_ID;
  let res;
  try {
    if (!token || !cuenta) throw new Error("faltan CLOUDFLARE_API_TOKEN o CLOUDFLARE_ACCOUNT_ID");
    res = await buscarDestino({ token, cuenta });
  } catch (e) {
    res = { destino: null, detalle: `no pude consultar las versiones (${e.message})` };
  }
  console.log(res.destino ? `Destino: ${res.detalle}` : `Sin destino etiquetado: ${res.detalle}; se usará la versión anterior`);
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `destino=${res.destino || ""}\ndetalle=${res.detalle.replace(/\n/g, " ")}\n`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
