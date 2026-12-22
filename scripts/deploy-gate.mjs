// Puerta del despliegue: el Worker solo se publica si el CI pasó en el último commit con código.
// Los workflows de datos empujan a main con GITHUB_TOKEN, y esos commits no disparan CI. Por eso la
// puerta no mira el SHA que se despliega sino el commit más reciente que toca algo fuera de las rutas
// que regeneran los bots (RUTAS_GENERADAS). Si su CI está en curso espera; si falló o no existe, bloquea.
// Uso (deploy.yml): node scripts/deploy-gate.mjs <sha>   (GH_TOKEN y GITHUB_REPOSITORY en el entorno)
// Escribe code_sha=<sha> en GITHUB_OUTPUT. Sale con 1 si el despliegue debe bloquearse.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Rutas que solo cambian los workflows de datos (o el interruptor de congelado): no cuentan como código.
export const RUTAS_GENERADAS = ["data/", "empresa/", "semana/", "dolar.html", "empresas.html", "sitemap.xml", ".deploy-freeze"];

export function esRutaGenerada(ruta) {
  return RUTAS_GENERADAS.some((r) => (r.endsWith("/") ? ruta.startsWith(r) : ruta === r));
}

export function pathspecCodigo() {
  return [".", ...RUTAS_GENERADAS.map((r) => `:(exclude)${r.replace(/\/$/, "")}`)];
}

// Commit más reciente (alcanzable desde sha) que toca código. `git` recibe los argumentos y devuelve stdout.
export function commitDeCodigo(sha, git) {
  const buscar = () => git(["log", "-1", "--format=%H", sha, "--", ...pathspecCodigo()]).trim();
  let code = buscar();
  if (!code && git(["rev-parse", "--is-shallow-repository"]).trim() === "true") {
    git(["fetch", "--quiet", "--unshallow", "origin"]);
    code = buscar();
  }
  return code || null;
}

// Veredicto sobre las corridas de CI de un SHA (formato de la API de GitHub: workflow_runs).
// La más reciente manda: un re-run verde tras un fallo cuenta como verde.
export function evaluarCi(runs = []) {
  const ordenadas = [...runs].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  const run = ordenadas[0];
  if (!run) return { estado: "sin_ci", run: null };
  if (run.status !== "completed") return { estado: "esperar", run };
  return { estado: run.conclusion === "success" ? "ok" : "fallo", run };
}

// Espera (como mucho maxIntentos × pausaMs) a que el CI del sha termine. listarRuns(sha) → workflow_runs.
export async function esperarCi(sha, { listarRuns, esperar = (ms) => new Promise((r) => setTimeout(r, ms)), maxIntentos = 45, pausaMs = 20000, log = () => {} } = {}) {
  let veredicto = { estado: "sin_ci", run: null };
  for (let intento = 1; intento <= maxIntentos; intento++) {
    veredicto = evaluarCi(await listarRuns(sha));
    // Recién empujado, el CI puede tardar unos segundos en aparecer: se le da una segunda oportunidad.
    const reintentar = veredicto.estado === "esperar" || (veredicto.estado === "sin_ci" && intento <= 2);
    if (!reintentar) return veredicto;
    log(`CI de ${sha.slice(0, 12)}: ${veredicto.estado} (intento ${intento}/${maxIntentos})`);
    if (intento < maxIntentos) await esperar(pausaMs);
  }
  return veredicto.estado === "esperar" ? { ...veredicto, estado: "tiempo_agotado" } : veredicto;
}

function ghListarRuns(repo) {
  return (sha) => {
    const salida = execFileSync("gh", ["api", `repos/${repo}/actions/workflows/ci.yml/runs?head_sha=${sha}&per_page=20`], { encoding: "utf8" });
    return JSON.parse(salida).workflow_runs || [];
  };
}

async function main() {
  const sha = process.argv[2];
  const repo = process.env.GITHUB_REPOSITORY || "Wagustin/macro-data-explorer";
  if (!/^[0-9a-f]{40}$/.test(sha || "")) {
    console.error("Uso: node scripts/deploy-gate.mjs <sha de 40 caracteres>");
    process.exit(2);
  }
  const git = (args) => execFileSync("git", args, { encoding: "utf8" });
  const code = commitDeCodigo(sha, git);
  if (!code) {
    console.error(`No encontré ningún commit con código en la historia de ${sha}: bloqueo el despliegue.`);
    process.exit(1);
  }
  console.log(`Despliego ${sha.slice(0, 12)}; último commit con código: ${code.slice(0, 12)}`);
  const v = await esperarCi(code, { listarRuns: ghListarRuns(repo), log: (m) => console.log(m) });
  const enlace = v.run?.html_url ? ` (${v.run.html_url})` : "";
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `code_sha=${code}\n`);
  if (v.estado === "ok") {
    console.log(`CI verde en ${code.slice(0, 12)}${enlace}`);
    return;
  }
  const motivo = {
    fallo: `el CI falló en ${code.slice(0, 12)}${enlace}`,
    sin_ci: `no hay corrida de CI para ${code.slice(0, 12)}`,
    tiempo_agotado: `el CI de ${code.slice(0, 12)} no terminó a tiempo${enlace}`,
  }[v.estado] || v.estado;
  console.error(`Despliegue bloqueado: ${motivo}`);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `Despliegue bloqueado: ${motivo}\n`);
  process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(`Puerta del despliegue: ${e.message}`);
    process.exit(1);
  });
}
