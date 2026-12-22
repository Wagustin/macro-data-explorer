// Medición de saltos de precio en la serie mensual (splits/agrupaciones sin ajustar o errores de la SMV).
// Uso: node research/splits-smv/medir.mjs [dirDatos]   (por defecto ./data)
// Lee history-120.json, empresas-estado.json y, si existe, engine-rows.json. No hace red ni publica nada.
// Escribe research/splits-smv/informe.md con la foto de la fecha de ejecución.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { saltosSospechosos, validateForecasts } from "../../scripts/validate-forecasts.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const dataDir = path.resolve(process.argv[2] || path.join(ROOT, "data"));
const leer = (nombre) => JSON.parse(fs.readFileSync(path.join(dataDir, nombre), "utf8"));

const history = leer("history-120.json");
const estados = fs.existsSync(path.join(dataDir, "empresas-estado.json")) ? leer("empresas-estado.json").emisores || {} : {};
const rowsPath = path.join(dataDir, "engine-rows.json");
const rows = fs.existsSync(rowsPath) ? leer("engine-rows.json") : null;
const ahora = Date.now();
const origen = dataDir.startsWith(ROOT + path.sep) ? path.relative(ROOT, dataDir) : `copia externa (${path.basename(path.dirname(dataDir))})/data`;

const saltos = saltosSospechosos(history, { soloLima: false });
const saltosLima = saltos.filter((s) => s.symbol.endsWith(".LM"));

// La exclusión por saltos depende solo de la historia: con filas vacías el informe la lista igual.
const conExclusion = validateForecasts({ rows: [], history, now: ahora, estados, excluirSaltos: true });
const excluidos = conExclusion.report.excluidos_por_salto;

const fila = (s) => `| ${s.symbol} | ${s.fecha} | ${s.anterior} | ${s.actual} | ${s.ratio} |`;

let filasTexto;
if (rows) {
  const base = validateForecasts({ rows, history, now: ahora, estados });
  const porSimbolo = validateForecasts({ rows, history, now: ahora, estados, porSimbolo: true });
  const exclusion = validateForecasts({ rows, history, now: ahora, estados, excluirSaltos: true });
  const clave = (r) => `${r.symbol}|${r.horizon}`;
  const set = (res) => new Set(res.validRows.map(clave));
  const b = set(base);
  const cambiaPS = [...b].filter((k) => !set(porSimbolo).has(k)).length;
  const cambiaEX = [...b].filter((k) => !set(exclusion).has(k)).length;
  filasTexto = [
    `- Filas evaluadas: ${rows.length}. Publicables hoy (interruptores apagados): ${base.validRows.length}.`,
    `- Con PERDATA_VALIDAR_POR_SIMBOLO=1 cambian ${cambiaPS} filas (publicables pasan a ${porSimbolo.validRows.length}). Exito: ${porSimbolo.exito} (hoy ${base.exito}).`,
    `- Con PERDATA_EXCLUIR_SALTOS=1 cambian ${cambiaEX} filas (publicables pasan a ${exclusion.validRows.length}). Exito: ${exclusion.exito} (hoy ${base.exito}).`,
  ].join("\n");
} else {
  filasTexto = "- No medible en este worktree: data/engine-rows.json no existe (lo genera scripts/precompute-engine.js en el workflow timesfm.yml). Re-ejecutar medir.mjs con un directorio que lo contenga para obtener el recuento de filas.";
}

const informe = `# Saltos de precio en la serie mensual (medición)

Foto generada el ${new Date(ahora).toISOString().slice(0, 10)} con \`medir.mjs\` sobre \`${origen}/history-120.json\`.

**Los interruptores siguen apagados por defecto.** Activar \`PERDATA_VALIDAR_POR_SIMBOLO\` o \`PERDATA_EXCLUIR_SALTOS\` es decisión de Agustín; esta medición no cambia ninguna cifra publicada.

## Resumen

- Saltos con ratio > 2,5 o < 0,4 en toda la historia: ${saltos.length} (${saltosLima.length} en .LM; el resto es BZ=F, petróleo, que no es un split).
- Símbolos con algún salto en los últimos 24 cierres de su serie (quedarían excluidos con \`PERDATA_EXCLUIR_SALTOS=1\`): ${excluidos.length}.
  ${excluidos.length ? excluidos.map((s) => `\`${s}\``).join(", ") : "ninguno"}
${filasTexto}

## Lista de saltos

| Símbolo | Fecha | Cierre anterior | Cierre actual | Ratio |
| --- | --- | --- | --- | --- |
${saltos.map(fila).join("\n")}
`;

const salida = path.join(ROOT, "research", "splits-smv", "informe.md");
fs.writeFileSync(salida, informe, "utf8");
console.log(`Saltos: ${saltos.length} (${saltosLima.length} .LM). Excluidos con PERDATA_EXCLUIR_SALTOS=1: ${excluidos.length}. Informe: ${salida}`);
