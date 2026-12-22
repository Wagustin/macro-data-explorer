import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decryptBackup, verificarCopia } from "../api/_lib/backup.js";

const USO = "Usage: BACKUP_KEY=... node scripts/restore-backup.mjs [--verificar] archivo.json.enc";

async function main(args) {
  const verificar = args.includes("--verificar");
  const file = args.find((arg) => arg !== "--verificar");
  if (!file) {
    console.error(USO);
    process.exit(2);
  }

  let backup;
  try {
    backup = await decryptBackup(await fs.readFile(file, "utf8"), process.env.BACKUP_KEY);
  } catch (error) {
    console.error(`No se pudo descifrar la copia: ${error.message}`);
    process.exit(1);
  }

  if (!verificar) {
    process.stdout.write(`${JSON.stringify(backup, null, 2)}\n`);
    return;
  }

  const informe = verificarCopia(backup);
  process.stdout.write(`Copia ${informe.fecha ?? "sin fecha"}\n`);
  for (const [nombre, { filas, duplicados }] of Object.entries(informe.tablas)) {
    process.stdout.write(`${nombre}: ${filas} filas, ${duplicados} duplicados\n`);
  }
  if (informe.incompletas.length) process.stdout.write(`incompletas: ${informe.incompletas.join(", ")}\n`);
  for (const error of informe.errores) console.error(`Error: ${error}`);
  process.stdout.write(informe.ok ? "Verificación correcta\n" : "Verificación fallida\n");
  if (!informe.ok) process.exitCode = 1;
}

const esPrincipal = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (esPrincipal) await main(process.argv.slice(2));
