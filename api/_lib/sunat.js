// Tipo de cambio que SUNAT publica para cada día (compra y venta).
// Se lee del TXT oficial; si no responde, de la copia diaria del repositorio.
import bundled from "../../data/official/sunat-fx.json" with { type: "json" };

const TXT_URL = "https://www.sunat.gob.pe/a/txt/tipoCambio.txt";
const REPO_URL = "https://raw.githubusercontent.com/Wagustin/macro-data-explorer/main/data/official/sunat-fx.json";
const CACHE_MS = 30 * 60 * 1000;
// Cubre fines de semana largos; más viejo que esto no se muestra
export const MAX_DIAS = 5;

let cache = null;

export function parseTxt(texto) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})\|(\d+\.\d+)\|(\d+\.\d+)\|/.exec(String(texto || "").trim());
  return m ? [`${m[3]}-${m[2]}-${m[1]}`, Number(m[4]), Number(m[5])] : null;
}

// El punto más reciente que no sea futuro ni viejo, o null
export function elegirSunat(puntos, hoy) {
  let mejor = null;
  for (const p of puntos) {
    if (!Array.isArray(p)) continue;
    const [fecha, compra, venta] = p;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(fecha)) || !(compra > 0) || !(venta >= compra)) continue;
    const dias = (Date.parse(hoy) - Date.parse(fecha)) / 864e5;
    if (!(dias >= 0 && dias <= MAX_DIAS)) continue;
    if (!mejor || fecha > mejor.fecha) mejor = { fecha, compra, venta };
  }
  return mejor;
}

async function leer(url, como) {
  try {
    const r = await fetch(url, {
      headers: { "User-Agent": "PerDataBot/1.0 (+https://perdata.site)" },
      signal: AbortSignal.timeout(3000)
    });
    return r.ok ? await r[como]() : null;
  } catch {
    return null;
  }
}

export async function getSunat(hoy) {
  if (cache && cache.hoy === hoy && Date.now() - cache.at < CACHE_MS) return cache.value;
  const directo = parseTxt(await leer(TXT_URL, "text"));
  let puntos = directo ? [directo] : [];
  if (!elegirSunat(puntos, hoy) || directo[0] !== hoy) {
    const copia = await leer(REPO_URL, "json");
    puntos = puntos.concat((copia?.serie || bundled.serie).slice(-10));
  }
  const value = elegirSunat(puntos, hoy);
  cache = { at: Date.now(), hoy, value };
  return value;
}

export function _resetSunatCache() {
  cache = null;
}
