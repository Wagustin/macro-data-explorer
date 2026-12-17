import { blendEngine, K_SOMBRA_LIMA } from "../../api/_lib/engine.js";

export const HORIZONTES_SOMBRA = [1, 3, 6, 12, 24, 36, 48];

export function sombraActiva(env = process.env) {
  return env.ENGINE_SOMBRA_K_LIMA === "1";
}

export function filasSombra(symbol, modelPath, v3Points, timesfmPath) {
  if (!symbol.endsWith(".LM")) return [];
  const filas = [];
  for (const horizon of HORIZONTES_SOMBRA) {
    const publicado = blendEngine(modelPath, v3Points, horizon, { timesfmPath, symbol });
    const sombra = blendEngine(modelPath, v3Points, horizon, { timesfmPath, symbol, kTable: K_SOMBRA_LIMA });
    if (!publicado || !sombra) continue;
    const pub = publicado.at(-1), alt = sombra.at(-1);
    filas.push({ symbol, horizon, p50: pub.p50, p10_publicado: pub.p10, p90_publicado: pub.p90,
      p10_sombra: alt.p10, p90_sombra: alt.p90 });
  }
  return filas;
}

export function documentoSombra(filas, runAt) {
  return { generado: runAt, estado: "sombra: no se publica",
    regla: "K_sombra.lima de api/_lib/engine-params.json", tabla: K_SOMBRA_LIMA, filas };
}
