// Comprueba que los modelos NIM que usan los jobs siguen en el catálogo público de NVIDIA.
// Solo avisa (anotaciones de GitHub): sale siempre con código 0 para no frenar el flujo.
import path from "path";
import { fileURLToPath } from "url";
import { NIM_MODELOS, REVISORES } from "./llm.js";

const CATALOGO = "https://integrate.api.nvidia.com/v1/models";
// Modelo por defecto de la lectura del dólar (MODELO_EXPLICACION en dolar-lectura.js). Va copiado
// aquí porque importar dolar-lectura.js arrastra otros módulos del boletín.
const MODELO_EXPLICACION_DOLAR = "nvidia/nemotron-3-ultra-550b-a55b";

// Modelos de `usados` que no aparecen en el catálogo (sin repetir).
export function modelosFaltantes(catalogIds, usados) {
  const enCatalogo = new Set(catalogIds);
  return [...new Set(usados)].filter((m) => !enCatalogo.has(m));
}

async function main() {
  const usados = [...new Set([...NIM_MODELOS, ...REVISORES, MODELO_EXPLICACION_DOLAR])];
  let ids;
  try {
    const r = await fetch(CATALOGO, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    ids = ((await r.json()).data || []).map((m) => m.id);
  } catch (e) {
    console.log(`::warning::No se pudo leer el catálogo de NVIDIA: ${e.message}`);
    return;
  }
  const faltan = modelosFaltantes(ids, usados);
  for (const m of usados) console.log(`${faltan.includes(m) ? "FALTA" : "ok"}  ${m}`);
  for (const m of faltan) console.log(`::warning::Modelo NIM retirado o ausente del catálogo: ${m}`);
}

const esPrincipal = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (esPrincipal) await main();
