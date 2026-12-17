// Runs research/gpu/backtest_gpu.py on Kaggle and brings its output home.
//   node research/gpu/lanzar.mjs <tarea> [--modelos a,b] [--cpu] [--limite n] [--sin-subir-datos] [--destino dir] [--slug s]
// --limite n forecasts only n cuts and --pasos/--cada cap the fine-tuning steps (cheap checks, best with --cpu).
// tarea: sonda | zeroshot | finetune. Steps: (1) the monthly history (data/history-120.json, private:
// it carries SMV prices) goes to a PRIVATE Kaggle dataset, (2) the script is pushed as a private kernel
// with a T4 (or CPU with --cpu), (3) waits, (4) downloads the output, (5) checks every <model>.json
// against the backtest contract and copies it to --destino (default data/backtest, git-ignored).
// Uses the Kaggle CLI of ~/kaggle-venv with the token in ~/.kaggle; nothing secret is written here.
import fs from "fs";
import os from "os";
import path from "path";
import { execFileSync } from "child_process";
import { fileURLToPath } from "url";
import { validarSalida } from "./validar.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const KAGGLE = process.env.KAGGLE_CLI || path.join(os.homedir(), "kaggle-venv", "bin", "kaggle");
const args = process.argv.slice(2);
const tarea = args[0];
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const flag = (n) => args.includes(`--${n}`);
if (!["sonda", "zeroshot", "finetune"].includes(tarea)) {
  console.error("Uso: node research/gpu/lanzar.mjs sonda|zeroshot|finetune [--modelos a,b] [--cpu] [--sin-subir-datos] [--destino dir] [--slug s]");
  process.exit(2);
}
const kaggle = (...a) => execFileSync(KAGGLE, a, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const user = (kaggle("config", "view").match(/username:\s*(\S+)/) || [])[1];
if (!user) throw new Error("No se pudo leer el usuario de Kaggle (kaggle config view)");

const DATASET = "perdata-historial";
const modelos = opt("modelos", "");
const slug = opt("slug", `perdata-${tarea}${modelos ? "-" + modelos.replace(/[^a-z0-9]+/gi, "-").toLowerCase() : ""}`).slice(0, 50);
const destino = path.resolve(opt("destino", path.join(ROOT, "data", "backtest")));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "perdata-gpu-"));

// 1. Private dataset with the history (new version each launch unless --sin-subir-datos)
if (!flag("sin-subir-datos")) {
  const dsDir = path.join(tmp, "dataset");
  fs.mkdirSync(dsDir);
  fs.copyFileSync(path.join(ROOT, "data", "history-120.json"), path.join(dsDir, "history-120.json"));
  fs.writeFileSync(path.join(dsDir, "dataset-metadata.json"), JSON.stringify({ title: DATASET, id: `${user}/${DATASET}`, licenses: [{ name: "other" }], isPrivate: true }));
  const exists = (() => { try { kaggle("datasets", "status", `${user}/${DATASET}`); return true; } catch { return false; } })();
  console.log(exists ? kaggle("datasets", "version", "-p", dsDir, "-m", new Date().toISOString()) : kaggle("datasets", "create", "-p", dsDir));
  waitDataset();
}
function waitDataset() {
  for (let i = 0; i < 60; i++) {
    let s = "";
    try { s = kaggle("datasets", "status", `${user}/${DATASET}`).trim(); } catch { /* not visible yet */ }
    if (/ready/i.test(s)) return;
    execFileSync("sleep", ["10"]);
  }
  throw new Error("El dataset no quedó listo en 10 minutos");
}

// 2. Kernel: the config goes on top of the script so the run is self-describing
const kDir = path.join(tmp, "kernel");
fs.mkdirSync(kDir);
const config = { tarea, modelos: modelos ? modelos.split(",") : [], lanzado: new Date().toISOString(), ...Object.fromEntries(["limite", "pasos", "cada"].filter((k) => opt(k)).map((k) => [k, Number(opt(k))])) };
fs.writeFileSync(path.join(kDir, "run.py"), `CONFIG = ${JSON.stringify(config)}\n` + fs.readFileSync(path.join(HERE, "backtest_gpu.py"), "utf8"));
fs.writeFileSync(path.join(kDir, "kernel-metadata.json"), JSON.stringify({
  id: `${user}/${slug}`, title: slug, code_file: "run.py", language: "python", kernel_type: "script", is_private: true,
  enable_gpu: !flag("cpu"), enable_internet: true, dataset_sources: [`${user}/${DATASET}`], competition_sources: [], kernel_sources: [],
}));
const t0 = Date.now();
console.log(kaggle("kernels", "push", "-p", kDir, ...(flag("cpu") ? [] : ["--accelerator", "NvidiaTeslaT4"])));

// 3. Wait (Kaggle caps a session at 12 h; we poll every 30 s)
let status = "";
for (;;) {
  execFileSync("sleep", ["30"]);
  try { status = kaggle("kernels", "status", `${user}/${slug}`); } catch (e) { status = String(e.stdout || e.message); }
  const m = status.match(/status "?([A-Za-z.]+)"?/);
  const s = (m ? m[1] : status).toLowerCase();
  process.stdout.write(`\r${Math.round((Date.now() - t0) / 60000)} min · ${s}        `);
  if (/complete|error|cancel/.test(s)) break;
}
console.log();

// 4. Output
const out = path.join(tmp, "salida");
fs.mkdirSync(out);
kaggle("kernels", "output", `${user}/${slug}`, "-p", out);
const log = fs.readdirSync(out).find((f) => f.endsWith(".log"));
if (log) {
  // the .log is a JSON list of {stream_name, data}; keep the plain text next to the results
  let text = fs.readFileSync(path.join(out, log), "utf8");
  try { text = JSON.parse(text).map((x) => x.data).join(""); } catch { /* already text */ }
  fs.writeFileSync(path.join(out, "run.txt"), text);
  console.log(text.split("\n").slice(-40).join("\n"));
}
if (!/complete/i.test(status)) { console.error(`Kernel terminó con estado: ${status.trim()} (salida en ${out})`); process.exit(1); }

// 5. Validate and copy
fs.mkdirSync(destino, { recursive: true });
const history = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "history-120.json"), "utf8"));
let ok = 0;
for (const f of fs.readdirSync(out).filter((x) => x.endsWith(".json") && x !== "resumen.json")) {
  const data = JSON.parse(fs.readFileSync(path.join(out, f), "utf8"));
  const errores = validarSalida(data, history, { parcial: Boolean(opt("limite")) });
  if (errores.length) { console.error(`${f}: NO válido · ${errores.slice(0, 5).join(" · ")}`); continue; }
  fs.copyFileSync(path.join(out, f), path.join(destino, f));
  ok++;
  console.log(`${f}: válido (${Object.keys(data.forecasts).length} cortes) → ${destino}`);
}
for (const f of ["resumen.json", "run.txt"]) if (fs.existsSync(path.join(out, f))) fs.copyFileSync(path.join(out, f), path.join(destino, `${slug}-${f}`));
console.log(`Listo en ${Math.round((Date.now() - t0) / 60000)} min de reloj; ${ok} archivos válidos. Salida cruda: ${out}`);
