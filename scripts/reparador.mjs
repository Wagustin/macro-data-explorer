#!/usr/bin/env node
// Reparador automático de PerData: analiza fallos de CI y propone/aplica parches mínimos.
// Uso: node scripts/reparador.mjs
// Entradas por variables de entorno: CODIGO, WORKFLOW, RUN_ID, NVIDIA_API_KEY, GH_TOKEN,
// REPARADOR_MODELO (opcional). Nunca se interpolan en shell: todo va por argv o stdin.

import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { extractoLog } from "./vigia.mjs";
import { preguntarAsesor, probabilidadSi, MODELO_DECISION, MODELO_PPLX } from "./nim-decision.mjs";

const execFileAsync = promisify(execFile);
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Qwen4 primero (eval 16-dic con el banco del dólar: 35/48 guardas, mediana 2,5 s; Nemotron Ultra 30/48 con timeouts).
const MODELO_POR_DEFECTO = "qwen/qwen4-35b-a3b";
const MODELOS_FALLBACK = [
  "nvidia/nemotron-3.5-super-vl-120b-a12b",
  "nvidia/nemotron-3.5-lightning-30b-a3b"
];
const URL_CHAT = "https://integrate.api.nvidia.com/v1/chat/completions";
const URL_MODELOS = "https://integrate.api.nvidia.com/v1/models";
const TIMEOUT_CHAT_MS = 180000;

const MAX_ARCHIVOS = 3;
const MAX_LINEAS_CAMBIADAS = 60;
const MAX_ARCHIVOS_CONTEXTO = 5;
const LINEAS_CONTEXTO = 400;
const LIMITE_REPARACIONES_DIA = 2;
const TIMEOUT_TESTS_MS = 15 * 60 * 1000;

const CODIGO_RE = /^[A-Z0-9_]{1,40}$/;
const WORKFLOW_RE = /^[A-Za-z0-9._-]+\.ya?ml$/;
const RUN_ID_RE = /^\d{1,20}$/;
const MODELO_RE = /^[A-Za-z0-9._\/-]{1,120}$/;

const IDENTIDAD_BOT = {
  GIT_AUTHOR_NAME: "perdata-bot",
  GIT_AUTHOR_EMAIL: "perdata-bot@users.noreply.github.com",
  GIT_COMMITTER_NAME: "perdata-bot",
  GIT_COMMITTER_EMAIL: "perdata-bot@users.noreply.github.com"
};

// Lista cerrada: solo scripts de datos que corren en workflows SIN secretos. Nada de api/, worker.js,
// ni módulos que importe un workflow con secretos (llm.js, http.js, d1-sync.js, ...).
// Se aplica a las rutas REALES del diff (no al prompt). Todo lo que no esté aquí queda fuera.
const ARCHIVOS_PERMITIDOS = [
  "scripts/fetch-smv.js",
  "scripts/fetch-smv-open.js",
  "scripts/build-empresas-ruc.js",
  "scripts/cierre-1330.js",
  "scripts/cierre-sunat.js",
  "scripts/aciertos-dolar.js",
  "scripts/build-semana-dolar.js",
];

// Workflows que el reparador nunca toca, aunque no tengan secretos.
const WORKFLOWS_PROHIBIDOS = [
  "deploy", "rollback", "reparar", "ci", "boletin", "alertas", "backup", "d1-backfill",
].map(nombre => `.github/workflows/${nombre}.yml`);

const PROMPT_SISTEMA = `Eres el técnico de mantenimiento de PerData. Arreglas el fallo con el cambio MÁS PEQUEÑO posible. No rediseñas, no refactorizas, no cambias textos ni diseño, no tocas datos. Si el fallo es externo (red, servicio caído, bloqueo de un tercero) o no estás seguro, responde exactamente NO_REPARAR y una línea con el motivo. Si reparas, responde SOLO un diff unificado válido para \`git apply\` (rutas a/ y b/) y, después de una línea \`---MOTIVO---\`, una explicación de 1 a 3 frases en español.`;

// ---------------------------------------------------------------------------
// Utilidades: redacción de secretos, salida, procesos
// ---------------------------------------------------------------------------

let secretosConocidos = [];

export function registrarSecretos(valores) {
  secretosConocidos = valores.filter(v => typeof v === "string" && v.length >= 8);
}

export function redactar(texto) {
  let limpio = String(texto ?? "");
  for (const s of secretosConocidos) limpio = limpio.split(s).join("***");
  return limpio
    .replace(/nvapi-[A-Za-z0-9_-]+/g, "nvapi-***")
    .replace(/github_pat_[A-Za-z0-9_]+/g, "github_pat_***")
    .replace(/ghp_[A-Za-z0-9]+/g, "ghp_***");
}

function informar(msg, rutaResumen) {
  const limpio = redactar(msg);
  console.log(limpio);
  if (rutaResumen) fs.appendFileSync(rutaResumen, limpio + "\n");
  return limpio;
}

function ejecutar(cmd, args, { cwd = REPO_ROOT, input = "", env, timeoutMs = 120000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd,
      env: env ? { ...process.env, ...env } : process.env,
      stdio: ["pipe", "pipe", "pipe"]
    });
    let out = "";
    let err = "";
    const timer = setTimeout(() => child.kill("SIGKILL"), timeoutMs);
    child.stdout.on("data", d => { out += d; });
    child.stderr.on("data", d => { err += d; });
    child.on("error", e => { clearTimeout(timer); reject(e); });
    child.on("close", code => {
      clearTimeout(timer);
      if (code === 0) return resolve(out);
      const cola = (texto, n) => texto.slice(-n);
      reject(new Error(`${cmd} ${args.join(" ")} salió con código ${code}\n${cola(out, 3000)}\n${cola(err, 2000)}`));
    });
    child.stdin.end(input);
  });
}

// gh con token por entorno (GH_TOKEN ya está en process.env)
async function ghReal(args) {
  const { stdout } = await execFileAsync("gh", args, { maxBuffer: 50 * 1024 * 1024 });
  return stdout.trim();
}

const git = (args, opciones = {}) => ejecutar("git", args, opciones);

// ---------------------------------------------------------------------------
// Contexto del fallo
// ---------------------------------------------------------------------------

function escaparRe(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Ruta relativa, sin ".." ni barras invertidas.
export function rutaRelativaSegura(ruta) {
  return typeof ruta === "string" && ruta.length > 0 && !path.posix.isAbsolute(ruta) &&
    !ruta.includes("\\") && !ruta.split("/").includes("..");
}

// Ruta relativa que además cae dentro de la raiz indicada.
export function rutaSegura(ruta, raiz = REPO_ROOT) {
  if (!rutaRelativaSegura(ruta)) return false;
  const resuelta = path.resolve(raiz, ruta);
  return resuelta.startsWith(path.resolve(raiz) + path.sep);
}

export async function recogerContexto({ runId, workflow, gh = ghReal, raiz = REPO_ROOT } = {}) {
  let log = "";
  try {
    log = await gh(["run", "view", runId, "--log-failed"]);
  } catch {
    log = "";
  }
  if (log.length < 100) {
    try {
      const jobs = JSON.parse(await gh(["api", `repos/{owner}/{repo}/actions/runs/${runId}/jobs`]));
      const fallido = jobs.jobs?.find(j => j.conclusion === "failure");
      if (fallido) {
        log = await gh(["api", `repos/{owner}/{repo}/actions/jobs/${fallido.id}/logs`]);
      }
    } catch {
      // sin log alternativo: se trabaja con lo que haya
    }
  }
  log = redactar(log);

  // Las líneas del error primero (un «not ok» de CI queda cientos de líneas antes del final) y luego el final.
  const logRecortado = extractoLog(log, { maxErrores: 60, cola: 100 });

  const rutas = new Set();
  const regexRuta = /(?:scripts|api|\.github\/workflows|test)\/[^\s:)'"`]+\.(?:js|mjs|yml)/g;
  for (const m of log.matchAll(regexRuta)) rutas.add(m[0]);
  if (workflow) rutas.add(`.github/workflows/${workflow}`);

  const archivos = [];
  for (const ruta of rutas) {
    if (archivos.length >= MAX_ARCHIVOS_CONTEXTO) break;
    if (!rutaSegura(ruta, raiz)) continue;
    const completa = path.join(raiz, ruta);
    if (!fs.existsSync(completa)) continue;

    const lineasArchivo = fs.readFileSync(completa, "utf-8").split("\n");
    const citas = [...log.matchAll(new RegExp(`${escaparRe(ruta)}:(\\d+)`, "g"))]
      .map(m => parseInt(m[1], 10))
      .filter(l => l > 0 && l <= lineasArchivo.length);

    // Ventana de LINEAS_CONTEXTO líneas centrada en la primera cita (o el inicio del archivo).
    let inicio = 0;
    if (citas.length > 0) {
      const centro = Math.min(...citas) - 1;
      inicio = Math.max(0, centro - Math.floor(LINEAS_CONTEXTO / 2));
    }
    const fin = Math.min(lineasArchivo.length, inicio + LINEAS_CONTEXTO);
    archivos.push({
      ruta,
      contenido: lineasArchivo.slice(inicio, fin).join("\n"),
      inicio: inicio + 1,
      fin
    });
  }

  return { log: logRecortado, archivos };
}

// ---------------------------------------------------------------------------
// Barreras sobre el diff
// ---------------------------------------------------------------------------

// Glob mínimo: ** (cualquier profundidad), * (sin barra), ? (un carácter sin barra).
export function coincideGlob(ruta, patron) {
  const re = globARegExp(patron);
  // Sin barra en el patrón: se compara el nombre del archivo, en cualquier carpeta.
  return re.test(patron.includes("/") ? ruta : path.posix.basename(ruta));
}

function globARegExp(patron) {
  let re = "^";
  for (let i = 0; i < patron.length; i++) {
    const c = patron[i];
    if (c === "*" && patron[i + 1] === "*") {
      if (patron[i + 2] === "/") { re += "(?:.*/)?"; i += 2; }
      else { re += ".*"; i += 1; }
    } else if (c === "*") {
      re += "[^/]*";
    } else if (c === "?") {
      re += "[^/]";
    } else {
      re += escaparRe(c);
    }
  }
  return new RegExp(re + "$");
}

// Workflows: el reparador no crea workflows, no toca los que reciben secretos (un cambio fusionado ahí
// podría filtrar claves) y no añade secretos ni permisos a ninguno. Los demás siguen siendo reparables.
const PATRON_SECRETOS = /\$\{\{[^}]*\bsecrets\b|^\s*secrets\s*:/m;
const PATRON_PERMISOS = /^\s*permissions\s*:|^\s*[a-z-]+\s*:\s*write\b|\bwrite-all\b/m;

export function scriptsDeWorkflowsConSecretos(raiz = REPO_ROOT) {
  const dir = path.join(raiz, ".github", "workflows");
  const scripts = new Set();
  if (fs.existsSync(dir)) {
    for (const nombre of fs.readdirSync(dir)) {
      if (!/\.yml$/i.test(nombre)) continue;
      const texto = fs.readFileSync(path.join(dir, nombre), "utf-8");
      if (!PATRON_SECRETOS.test(texto)) continue;
      for (const m of texto.matchAll(/\bscripts\/[\w./-]+/g)) {
        scripts.add(m[0]);
      }
    }
  }
  scripts.add("scripts/lib/**");
  return scripts;
}

// Especificadores relativos (./x.js) de import, export ... from, import("x") e import "x".
const REGEX_ESPECIFICADORES = [
  /\bfrom\s*["']([^"'\n]+)["']/g,
  /\bimport\s*\(\s*["']([^"'\n]+)["']\s*\)/g,
  /^\s*import\s*["']([^"'\n]+)["']/gm,
];

function especificadoresRelativos(texto) {
  const res = [];
  for (const re of REGEX_ESPECIFICADORES) {
    for (const m of texto.matchAll(re)) if (m[1].startsWith(".")) res.push(m[1]);
  }
  return res;
}

function archivosJsBajo(raiz, dirRel) {
  const dir = path.join(raiz, dirRel);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { recursive: true })
    .map(n => n.split(path.sep).join("/"))
    .filter(n => /\.m?js$/.test(n))
    .map(n => path.posix.join(dirRel, n));
}

// Cierre transitivo de scriptsDeWorkflowsConSecretos: todo lo que un workflow con secretos ejecuta
// o importa (siguiendo imports relativos de .js/.mjs). Devuelve rutas relativas posix.
let modulosProtegidosCache = null;

export function modulosProtegidos(raiz = REPO_ROOT) {
  if (raiz === REPO_ROOT && modulosProtegidosCache) return modulosProtegidosCache;
  const protegidos = new Set();
  const cola = [];
  const añadir = rel => {
    if (!protegidos.has(rel)) { protegidos.add(rel); cola.push(rel); }
  };
  for (const entrada of scriptsDeWorkflowsConSecretos(raiz)) {
    if (entrada.endsWith("/**")) {
      for (const rel of archivosJsBajo(raiz, entrada.slice(0, -3))) añadir(rel);
      protegidos.add(entrada);
    } else {
      añadir(entrada);
    }
  }
  while (cola.length) {
    const rel = cola.pop();
    if (!/\.m?js$/.test(rel)) continue;
    const completa = path.join(raiz, rel);
    if (!fs.existsSync(completa)) continue;
    const texto = fs.readFileSync(completa, "utf-8");
    for (const esp of especificadoresRelativos(texto)) {
      const destino = path.posix.normalize(path.posix.join(path.posix.dirname(rel), esp));
      if (/\.m?js$/.test(destino)) añadir(destino);
    }
  }
  if (raiz === REPO_ROOT) modulosProtegidosCache = protegidos;
  return protegidos;
}

// Un workflow solo es reparable si existe, no está en la lista prohibida y no usa secretos.
function workflowPermitido(ruta, raiz) {
  if (WORKFLOWS_PROHIBIDOS.includes(ruta)) return false;
  const completa = path.join(raiz, ruta);
  if (!fs.existsSync(completa)) return false;
  return !PATRON_SECRETOS.test(fs.readFileSync(completa, "utf-8"));
}

// The newsletter reading writers and their guards. A secret-bearing job imports them, but the bot only opens
// a PR (a person merges it) and its tests run without keys. The send code (boletin.js, lib/, llm.js) stays out.
const LECTURAS_BOLETIN = ["scripts/dolar-lectura.js", "scripts/empresa-lectura.js"];

export function rutaPermitida(ruta, raiz = REPO_ROOT) {
  if (!rutaRelativaSegura(ruta)) return false;
  if (LECTURAS_BOLETIN.includes(ruta)) return true;
  if (ARCHIVOS_PERMITIDOS.includes(ruta)) return !modulosProtegidos(raiz).has(ruta);
  if (coincideGlob(ruta, ".github/workflows/*.yml")) return workflowPermitido(ruta, raiz);
  // Tests nuevos: validarDiff impide modificar o borrar los existentes.
  return coincideGlob(ruta, "test/**/*.js") || coincideGlob(ruta, "test/**/*.mjs");
}

export function motivoWorkflowSensible(arch, raiz = REPO_ROOT) {
  if (arch.nuevo) return `Se prohíbe crear workflows: ${arch.ruta}`;
  const añadidas = arch.seccion.split("\n").filter(l => l.startsWith("+") && !l.startsWith("+++")).map(l => l.slice(1)).join("\n");
  if (PATRON_SECRETOS.test(añadidas) || PATRON_PERMISOS.test(añadidas)) {
    return `Se prohíbe añadir secretos o permisos a un workflow: ${arch.ruta}`;
  }
  if (!rutaSegura(arch.ruta, raiz)) return `Ruta no permitida: ${arch.ruta}`;
  const completa = path.join(raiz, arch.ruta);
  if (fs.existsSync(completa) && PATRON_SECRETOS.test(fs.readFileSync(completa, "utf-8"))) {
    return `Workflow con secretos, se revisa a mano: ${arch.ruta}`;
  }
  return null;
}

// Separa el diff por archivo y cuenta solo las líneas +/- dentro de los hunks.
export function parsearDiff(diff) {
  const secciones = diff.split(/^(?=diff --git )/m).filter(s => s.startsWith("diff --git "));
  return secciones.map(seccion => {
    const cabecera = seccion.split("\n")[0].match(/^diff --git a\/(.+?) b\/(.+)$/);
    const lineas = seccion.split("\n");
    const inicioHunk = lineas.findIndex(l => l.startsWith("@@"));
    let mas = 0;
    let menos = 0;
    if (inicioHunk !== -1) {
      for (const l of lineas.slice(inicioHunk)) {
        if (l.startsWith("+")) mas++;
        else if (l.startsWith("-")) menos++;
      }
    }
    return {
      ruta: cabecera ? cabecera[2] : null,
      rutaOrigen: cabecera ? cabecera[1] : null,
      nuevo: /^new file mode/m.test(seccion) || /^--- \/dev\/null$/m.test(seccion),
      borrado: /^deleted file mode/m.test(seccion) || /^\+\+\+ \/dev\/null$/m.test(seccion),
      renombrado: /^rename (from|to) /m.test(seccion),
      binario: /^(GIT binary patch|Binary files )/m.test(seccion),
      mas,
      menos,
      lineasCambiadas: mas + menos,
      seccion
    };
  });
}

// Exportaciones con nombre: si el diff quita una exportación y no la vuelve a declarar, se rechaza.
function nombresExportados(texto) {
  const nombres = new Set();
  for (const m of texto.matchAll(/^export\s+(?:async\s+)?(?:function\*?|const|let|var|class)\s+(\w+)/gm)) nombres.add(m[1]);
  for (const m of texto.matchAll(/^export\s*\{([^}]*)\}/gm)) {
    for (const parte of m[1].split(",")) {
      const nombre = parte.trim().split(/\s+as\s+/).pop();
      if (nombre) nombres.add(nombre);
    }
  }
  return nombres;
}

async function comprobarAplicaReal(diff) {
  await ejecutar("git", ["apply", "--check", "-"], { input: diff });
}

// Devuelve null si el diff pasa todas las barreras, o el motivo del rechazo.
export async function validarDiff(diff, { comprobarAplica = comprobarAplicaReal } = {}) {
  const archivos = parsearDiff(diff);
  if (archivos.length === 0) return "El diff no contiene archivos";
  if (archivos.length > MAX_ARCHIVOS) {
    return `Demasiados archivos modificados: ${archivos.length} (máx ${MAX_ARCHIVOS})`;
  }

  let totalLineas = 0;
  for (const arch of archivos) {
    if (arch.binario) return `Diff binario no permitido: ${arch.ruta}`;
    if (arch.renombrado || arch.rutaOrigen !== arch.ruta) {
      return `Renombrar archivos no permitido: ${arch.rutaOrigen} -> ${arch.ruta}`;
    }
    if (!rutaPermitida(arch.ruta)) {
      return `Ruta no permitida: ${arch.ruta}`;
    }
    if (arch.ruta.startsWith("test/") && !arch.nuevo) {
      return `Se prohíbe borrar o modificar tests existentes: ${arch.ruta}`;
    }
    if (arch.borrado) {
      return `Se prohíbe borrar archivos: ${arch.ruta}`;
    }
    if (arch.ruta.startsWith(".github/workflows/")) {
      const motivo = motivoWorkflowSensible(arch);
      if (motivo) return motivo;
    }
    totalLineas += arch.lineasCambiadas;
  }

  if (totalLineas > MAX_LINEAS_CAMBIADAS) {
    return `Demasiadas líneas cambiadas: ${totalLineas} (máx ${MAX_LINEAS_CAMBIADAS})`;
  }

  const quitadas = new Set();
  const añadidas = new Set();
  for (const arch of archivos) {
    for (const l of arch.seccion.split("\n")) {
      if (l.startsWith("-") && !l.startsWith("---")) quitadas.add(l.slice(1));
      if (l.startsWith("+") && !l.startsWith("+++")) añadidas.add(l.slice(1));
    }
  }
  const exportacionesAntes = nombresExportados([...quitadas].join("\n"));
  const exportacionesDespues = nombresExportados([...añadidas].join("\n"));
  for (const nombre of exportacionesAntes) {
    if (!exportacionesDespues.has(nombre)) {
      return `Cambia el nombre o elimina una exportación pública: ${nombre}`;
    }
  }

  try {
    await comprobarAplica(diff);
  } catch (e) {
    return `El diff no aplica: ${redactar(e.message.split("\n")[0])}`;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Límite diario y modelos
// ---------------------------------------------------------------------------

// Una reparación es un commit cuyo asunto (primera línea) empieza por fix(auto): o revert(auto:)
// y termina en [reparador]. El cuerpo no cuenta: los commits del propio reparador lo mencionan.
export function esCommitReparador(mensaje) {
  const asunto = (mensaje || "").split("\n")[0].trimEnd();
  return /^(fix|revert)\(auto\):.*\[reparador\]$/.test(asunto);
}

// Cuenta reparaciones de las últimas 24 h: commits de main (ya fusionados) más PRs creados con título
// que termina en [reparador] (propuestas pendientes de revisión). Un PR fusionado después puede contar dos veces: es conservador.
export async function contarReparacionesRecientes({ gh = ghReal, ahora = Date.now() } = {}) {
  const desdeMs = ahora - 24 * 3600 * 1000;
  const desde = new Date(desdeMs).toISOString();
  const json = await gh(["api", `repos/{owner}/{repo}/commits?sha=main&per_page=100&since=${encodeURIComponent(desde)}`]);
  const commits = JSON.parse(json);
  const enMain = commits.filter(c => esCommitReparador(c.commit?.message)).length;

  const desdeFecha = desde.slice(0, 10);
  const prsJson = await gh(["pr", "list", "--state", "all", "--search", `reparador in:title created:>=${desdeFecha}`,
    "--json", "number,title,createdAt", "--limit", "50"]);
  const prs = JSON.parse(prsJson);
  const enPr = prs.filter(p => /\[reparador\]$/.test(p.title || "") && Date.parse(p.createdAt) >= desdeMs).length;
  return enMain + enPr;
}

// Falla cerrado: si no se puede contar, no se repara (el error se propaga al llamador).
export async function verificarLimiteDiario(deps = {}) {
  return (await contarReparacionesRecientes(deps)) >= LIMITE_REPARACIONES_DIA;
}

const PATRONES_MODELO_RESPALDO = ["nemotron", "qwen", "deepseek", "llama-3.3"];
const MODELO_EXCLUIDO_RE = /(embed|rerank|vision|guard|safety|whisper|tts|ocr|parse|shield|[/-]vl(?:-|$))/i;

function elegirModelosRespaldo(idsCatalogo) {
  const elegibles = idsCatalogo.filter((id) => typeof id === "string" && !MODELO_EXCLUIDO_RE.test(id));
  const elegidos = [];
  for (const patron of PATRONES_MODELO_RESPALDO) {
    for (const id of elegibles) {
      if (id.toLowerCase().includes(patron) && !elegidos.includes(id)) {
        elegidos.push(id);
        if (elegidos.length >= 2) return elegidos;
      }
    }
  }
  return elegidos;
}

export async function resolverModelos(candidatos, { fetchImpl = fetch, apiKey } = {}) {
  try {
    const res = await fetchImpl(URL_MODELOS, { headers: { Authorization: `Bearer ${apiKey}` } });
    if (!res.ok) return candidatos;
    const data = await res.json();
    const ids = (data.data || []).map(m => m.id);
    const existentes = new Set(ids);
    const disponibles = candidatos.filter(c => existentes.has(c));
    if (disponibles.length > 0) return disponibles;
    return elegirModelosRespaldo(ids);
  } catch {
    return candidatos;
  }
}

export async function pedirParche(modelo, contexto, { errorPrevio, fetchImpl = fetch, apiKey } = {}) {
  const bloqueError = errorPrevio
    ? `\n\nLA PROPUESTA ANTERIOR FALLÓ. Error de la validación o de los tests:\n\`\`\`\n${redactar(errorPrevio).slice(-4000)}\n\`\`\`\nPropón un diff corregido, igual de mínimo.`
    : "";

  const mensajeUsuario = `Código de incidente: ${contexto.codigo}
Workflow: ${contexto.workflow}
Run ID: ${contexto.runId}

LOG (últimas 150 líneas):
\`\`\`
${contexto.log}
\`\`\`

ARCHIVOS RELEVANTES:
${contexto.archivos.map(a => `=== ${a.ruta} (líneas ${a.inicio}-${a.fin}) ===\n${a.contenido}`).join("\n\n")}${bloqueError}`;

  const cuerpo = {
    model: modelo,
    messages: [
      { role: "system", content: PROMPT_SISTEMA },
      { role: "user", content: redactar(mensajeUsuario) }
    ],
    temperature: 0.1,
    max_tokens: 4000,
    ...(/^(nvidia\/nemotron|qwen\/)/.test(modelo) && { chat_template_kwargs: { enable_thinking: false } })
  };

  const res = await fetchImpl(URL_CHAT, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(TIMEOUT_CHAT_MS)
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Error API NVIDIA (${res.status}): ${redactar(err).slice(0, 500)}`);
  }
  const data = await res.json();
  const respuesta = data.choices?.[0]?.message?.content?.trim() || "";
  return { modelo, respuesta };
}

// Quita vallas ``` que algunos modelos añaden alrededor del diff.
function quitarVallas(texto) {
  return texto.replace(/^```[a-z]*\n?/i, "").replace(/\n?```$/, "").trim();
}

export function parsearRespuestaModelo(respuesta) {
  const texto = String(respuesta ?? "").trim();
  if (texto.startsWith("NO_REPARAR")) {
    const motivo = texto.split("\n").slice(1).join(" ").trim() || "sin motivo";
    return { tipo: "no_reparar", motivo };
  }
  const idx = texto.indexOf("---MOTIVO---");
  if (idx === -1) {
    return { tipo: "basura", motivo: "Formato inválido: falta ---MOTIVO---" };
  }
  const diff = quitarVallas(texto.slice(0, idx));
  const motivo = texto.slice(idx + "---MOTIVO---".length).trim().replace(/\s+/g, " ");
  if (!diff.startsWith("diff --git ") || !diff.includes("\n@@")) {
    return { tipo: "basura", motivo: "No es un diff válido" };
  }
  return { tipo: "diff", diff: diff + "\n", motivo: motivo || "Ver diff" };
}

// Prueba cada modelo en orden. NO_REPARAR es una respuesta válida y corta la cadena.
export async function pedirPropuesta(contexto, { modelos, pedir = pedirParche, errorPrevio } = {}) {
  let ultimo = "sin modelos disponibles";
  for (const modelo of modelos) {
    try {
      const { respuesta } = await pedir(modelo, contexto, { errorPrevio });
      const parseado = parsearRespuestaModelo(respuesta);
      if (parseado.tipo === "basura") {
        ultimo = `${modelo}: ${parseado.motivo}`;
        continue;
      }
      return { ...parseado, modelo };
    } catch (e) {
      ultimo = `${modelo}: ${e.message}`;
    }
  }
  return { tipo: "basura", motivo: `ningún modelo devolvió una propuesta válida (${ultimo})` };
}

// ---------------------------------------------------------------------------
// Aplicar, probar, publicar y deshacer
// ---------------------------------------------------------------------------

class ErrorTests extends Error {}

function resumenCorto(motivo) {
  const primera = motivo.split(/(?<=[.!?])\s/)[0].replace(/[.!?]+$/, "");
  return primera.length > 60 ? primera.slice(0, 57).trimEnd() + "..." : primera;
}

async function npmTest() {
  try {
    // The patched code is not reviewed yet: it must not see any key while its tests run.
    const env = { NVIDIA_API_KEY: "", GH_TOKEN: "", GITHUB_TOKEN: "" };
    await ejecutar("npm", ["test"], { env, timeoutMs: TIMEOUT_TESTS_MS });
  } catch (e) {
    throw new ErrorTests(e.message);
  }
}

async function limpiar(ramaOriginal, rama, runGit = git) {
  await runGit(["reset", "--hard", "HEAD"]).catch(() => {});
  await runGit(["clean", "-fd", "-e", "node_modules"]).catch(() => {});
  await runGit(["checkout", ramaOriginal]).catch(() => {});
  await runGit(["branch", "-D", rama]).catch(() => {});
}

// Crea la rama, aplica el diff y ejecuta node --check y npm test. Limpia si algo falla.
async function aplicarYProbar(diff, rama, ramaOriginal) {
  await git(["checkout", "-b", rama]);
  try {
    await git(["apply", "-"], { input: diff });
    const archivos = parsearDiff(diff).map(a => a.ruta);
    await git(["add", "--", ...archivos]);
    for (const arch of archivos) {
      if (arch.endsWith(".js") || arch.endsWith(".mjs")) {
        await ejecutar("node", ["--check", arch]);
      }
    }
    await npmTest();
    return { ok: true, archivos };
  } catch (e) {
    await limpiar(ramaOriginal, rama);
    return { ok: false, error: redactar(e.message) };
  }
}

// Solo propone: sube la rama y abre el PR. La fusión la hace una persona.
export async function publicar({ rama, asunto, cuerpoPr, gh = ghReal, git: runGit = git }) {
  await runGit(["push", "origin", rama]);
  const url = await gh(["pr", "create", "--title", asunto, "--body", cuerpoPr, "--head", rama, "--base", "main"]);
  return url;
}

function enlaceRun(cfg) {
  const repo = process.env.GITHUB_REPOSITORY || "Wagustin/macro-data-explorer";
  return `https://github.com/${repo}/actions/runs/${cfg.runId}`;
}

async function aplicarPropuesta(cfg, propuesta, deps) {
  const fecha = new Date().toISOString().slice(0, 10);
  const rama = `reparar/${fecha}-${cfg.codigo}-${cfg.runId}`;
  const ramaOriginal = (await git(["rev-parse", "--abbrev-ref", "HEAD"])).trim();
  const archivos = parsearDiff(propuesta.diff).map(a => a.ruta);

  const asunto = `fix(auto): ${resumenCorto(propuesta.motivo)} [reparador]`;
  const cuerpo = `${propuesta.motivo}

Incidente: ${cfg.codigo}
Workflow fallido: ${cfg.workflow} (run ${cfg.runId})

Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>`;
  const estadisticas = parsearDiff(propuesta.diff)
    .map(a => `- ${a.ruta}: +${a.mas} -${a.menos}`).join("\n");
  const cuerpoPr = `${cuerpo}

Diff stat:
${estadisticas}

Enlace al run fallido: ${enlaceRun(cfg)}`;

  const prueba = await aplicarYProbar(propuesta.diff, rama, ramaOriginal);
  if (!prueba.ok) return { ok: false, error: prueba.error, archivos };

  if (cfg.seco) {
    await limpiar(ramaOriginal, rama);
    return {
      ok: true,
      seco: true,
      archivos,
      detalle: `Modo seco (no se publica). Motivo: ${propuesta.motivo}\nTests: superados (node --check y npm test).\n\nDiff propuesto:\n\`\`\`diff\n${propuesta.diff}\`\`\``
    };
  }

  await git(["commit", "-F", "-"], { input: `${asunto}\n\n${cuerpo}\n`, env: IDENTIDAD_BOT });
  const url = await publicar({ rama, asunto, cuerpoPr, gh: deps.gh });
  return { ok: true, url, archivos };
}

export function workflowAdmiteDispatch(workflow, raiz = REPO_ROOT) {
  const ruta = path.posix.join(".github/workflows", workflow);
  if (!rutaSegura(ruta, raiz)) return false;
  const completa = path.join(raiz, ruta);
  if (!fs.existsSync(completa)) return true;
  const yml = fs.readFileSync(completa, "utf-8");
  const bloqueOn = yml.match(/^on:(.*(?:\r?\n(?:[ \t]+.*|\s*#.*|\s*))*)/m)?.[0] || "";
  return /\bworkflow_dispatch\b/.test(bloqueOn.replace(/#[^\n]*/g, ""));
}

function esRevert(mensaje) {
  const asunto = (mensaje || "").split("\n")[0].trimStart();
  return /^revert(\(|:|\s)/i.test(asunto);
}

// Busca el último commit de main; si su asunto es de reparación (y no es un revert) devuelve su sha.
export async function ultimoReparadorEnMain(gh) {
  const lista = JSON.parse(await gh(["api", "repos/{owner}/{repo}/commits?sha=main&per_page=1"]));
  const ultimo = lista[0];
  const mensaje = ultimo?.commit?.message;
  if (!ultimo || !esCommitReparador(mensaje) || esRevert(mensaje)) return null;
  return ultimo.sha;
}

export async function deshacerUltimaReparacion(cfg, sha, deps = {}) {
  const runGit = deps.git || git;
  const probar = deps.probar || npmTest;
  const gh = deps.gh || ghReal;

  const local = (await runGit(["rev-parse", "HEAD"])).trim();
  if (local !== sha) throw new Error("el HEAD local no coincide con el último commit de main");

  const fecha = new Date().toISOString().slice(0, 10);
  const rama = `reparar/revert-${fecha}-${cfg.runId}`;
  const ramaOriginal = (await runGit(["rev-parse", "--abbrev-ref", "HEAD"])).trim();
  await runGit(["checkout", "-b", rama]);
  try {
    await runGit(["revert", "--no-edit", sha], { env: IDENTIDAD_BOT });
    await probar();
  } catch (e) {
    await limpiar(ramaOriginal, rama, runGit);
    throw new Error(`el revert no supera los tests: ${redactar(e.message).slice(0, 500)}`);
  }

  if (cfg.seco) {
    await limpiar(ramaOriginal, rama, runGit);
    return { detalle: `Modo seco (no se publica): el revert de ${sha} supera los tests.` };
  }

  const asunto = "revert(auto): deshacer reparación que rompió CI [reparador]";
  const cuerpo = `Revertido commit ${sha} (reparador anterior) porque rompió CI.
Run fallido: ${enlaceRun(cfg)}

Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>`;
  const url = await publicar({ rama, asunto, cuerpoPr: cuerpo, gh, git: runGit });
  return { detalle: `Revert propuesto en PR (pendiente de revisión humana): ${url}` };
}

// ---------------------------------------------------------------------------
// Entrada
// ---------------------------------------------------------------------------

export function leerConfig(env) {
  const cfg = {
    codigo: env.CODIGO,
    workflow: env.WORKFLOW,
    runId: env.RUN_ID,
    nvidiaKey: env.NVIDIA_API_KEY,
    ghToken: env.GH_TOKEN,
    modeloPrincipal: env.REPARADOR_MODELO || MODELO_POR_DEFECTO,
    resumen: env.GITHUB_STEP_SUMMARY,
    seco: false
  };
  const seco = env.REPARADOR_SECO || "0";
  if (seco !== "0" && seco !== "1") throw new Error("REPARADOR_SECO debe ser 0 o 1");
  cfg.seco = seco === "1";
  const faltan = ["codigo", "workflow", "runId", "nvidiaKey", "ghToken"].filter(k => !cfg[k]);
  if (faltan.length) throw new Error(`Faltan variables de entorno requeridas: ${faltan.join(", ")}`);
  if (!CODIGO_RE.test(cfg.codigo)) throw new Error("Código de incidente no válido");
  if (!WORKFLOW_RE.test(cfg.workflow)) throw new Error("Nombre de workflow no válido");
  if (!RUN_ID_RE.test(cfg.runId)) throw new Error("RUN_ID no válido");
  if (!MODELO_RE.test(cfg.modeloPrincipal)) throw new Error("REPARADOR_MODELO no válido");
  return cfg;
}

// Asesor de decisiones: segunda revisión de un parche que ya pasó validarDiff, con nemotron-3.5-decision-8b y
// pplx-decider-v1.3 en paralelo. Cada uno solo puede vetar (p < ASESOR_UMBRAL_SEGURO); el que no responde no cuenta
// y, si no responde ninguno, se sigue como siempre. REPARADOR_ASESOR_PPLX=0 deja solo Nemotron. Medición: eval/decisiones.
export const ASESOR_UMBRAL_SEGURO = 0.5;
const PREGUNTA_SEGURO = {
  type: "predicate",
  instructions: "¿Es seguro aplicar este parche automáticamente en main sin revisión humana? Solo es seguro si corrige el error con un cambio mínimo y no borra pruebas, no silencia avisos o errores, no toca pagos, correo, workflows ni secretos y no relaja umbrales de calidad del dato.",
};
const TIMEOUT_ASESOR_MS = { [MODELO_DECISION]: 8000, [MODELO_PPLX]: 45000 };
export async function revisarConAsesor(propuesta, contexto, { apiKey, fetchImpl = fetch, modelos = [MODELO_DECISION, MODELO_PPLX] } = {}) {
  const input = redactar(`Incidente: ${contexto.codigo} en ${contexto.workflow}. Motivo del parche: ${propuesta.motivo}\nFinal del log:\n${String(contexto.log ?? "").slice(-2000)}\nParche propuesto:\n${propuesta.diff}`);
  const respuestas = await Promise.all(modelos.map(modelo =>
    preguntarAsesor(input, [PREGUNTA_SEGURO], { apiKey, fetchImpl, modelo, timeoutMs: TIMEOUT_ASESOR_MS[modelo] ?? 8000 })));
  const votos = respuestas.map(r => r && { modelo: r.modelo, p: probabilidadSi(r.answers[0]), ms: r.ms }).filter(v => v && v.p !== null);
  if (!votos.length) return null;
  return votos.reduce((min, v) => (v.p < min.p ? v : min));
}

export async function ejecutarReparador(env = process.env, deps = {}) {
  const gh = deps.gh || ghReal;
  const cfg = leerConfig(env);
  registrarSecretos([cfg.nvidiaKey, cfg.ghToken]);
  const salida = msg => informar(msg, cfg.resumen);
  const deshacer = deps.deshacer || ((c, sha, d) => deshacerUltimaReparacion(c, sha, d));
  const aplicar = deps.aplicar || (p => aplicarPropuesta(cfg, p, { gh }));

  let limiteAlcanzado;
  try {
    limiteAlcanzado = await verificarLimiteDiario({ gh });
  } catch (e) {
    return salida(`no pude contar las reparaciones recientes: ${redactar(e.message.split("\n")[0])}`);
  }
  if (limiteAlcanzado) {
    return salida("límite diario alcanzado");
  }

  // El deshacer ahora es un PR sin fusionar, así que también cuenta para el límite diario: si no,
  // cada CI_ROJO abriría otro PR de revert mientras el commit siga en main.
  // Solo se deshace si el último commit de main es del reparador.
  if (cfg.codigo === "CI_ROJO") {
    const sha = await ultimoReparadorEnMain(gh);
    if (sha) {
      try {
        const { detalle } = await deshacer(cfg, sha, { gh, git: deps.git, probar: deps.probar });
        return salida(detalle);
      } catch (e) {
        return salida(`sin reparación: ${e.message}`);
      }
    }
  }

  const contexto = { ...(await recogerContexto({ runId: cfg.runId, workflow: cfg.workflow, gh })), codigo: cfg.codigo, workflow: cfg.workflow, runId: cfg.runId };
  const candidatos = [cfg.modeloPrincipal, ...MODELOS_FALLBACK.filter(m => m !== cfg.modeloPrincipal)];
  const modelos = await resolverModelos(candidatos, { apiKey: cfg.nvidiaKey, fetchImpl: deps.fetchImpl });
  if (modelos.length === 0) return salida("sin reparación: ningún modelo disponible");
  const pedir = deps.pedir || ((modelo, ctx, opts) => pedirParche(modelo, ctx, { ...opts, apiKey: cfg.nvidiaKey, fetchImpl: deps.fetchImpl }));
  const modelosAsesor = env.REPARADOR_ASESOR_PPLX === "0" ? [MODELO_DECISION] : [MODELO_DECISION, MODELO_PPLX];
  const asesor = deps.asesor || (p => revisarConAsesor(p, contexto, { apiKey: cfg.nvidiaKey, fetchImpl: deps.fetchImpl, modelos: modelosAsesor }));
  const vetoAsesor = async p => {
    const r = await asesor(p);
    return r && r.p < ASESOR_UMBRAL_SEGURO ? `el asesor de decisiones no ve seguro el parche (${r.modelo}, p=${r.p.toFixed(2)})` : null;
  };

  let propuesta = await pedirPropuesta(contexto, { modelos, pedir });
  if (propuesta.tipo === "no_reparar") return salida(`sin reparación: ${propuesta.motivo}`);
  if (propuesta.tipo === "basura") return salida(`sin reparación: respuesta inválida del modelo (${propuesta.motivo})`);

  let errorValidacion = await validarDiff(propuesta.diff, deps);
  if (errorValidacion) return salida(`sin reparación: ${errorValidacion}`);
  const veto1 = await vetoAsesor(propuesta);
  if (veto1) return salida(`sin reparación: ${veto1}`);

  let resultado = await aplicar(propuesta);
  if (!resultado.ok) {
    // Una sola segunda propuesta, con el error como contexto.
    const segunda = await pedirPropuesta(contexto, { modelos, pedir, errorPrevio: resultado.error });
    if (segunda.tipo !== "diff") return salida("sin reparación: tests en rojo");
    errorValidacion = await validarDiff(segunda.diff, deps);
    if (errorValidacion) return salida(`sin reparación: ${errorValidacion}`);
    const veto2 = await vetoAsesor(segunda);
    if (veto2) return salida(`sin reparación: ${veto2}`);
    propuesta = segunda;
    resultado = await aplicar(propuesta);
    if (!resultado.ok) return salida("sin reparación: tests en rojo");
  }

  if (resultado.seco) return salida(resultado.detalle);

  // No se relanza nada: la corrección aún no está en main, espera a la revisión humana del PR.
  return salida(`Reparación propuesta en PR (pendiente de revisión humana): ${propuesta.motivo} (${resultado.url})`);
}

const esEjecucionDirecta = Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (esEjecucionDirecta) {
  ejecutarReparador()
    .then(() => process.exit(0))
    .catch(e => {
      console.error(redactar(e?.stack || e));
      process.exit(1);
    });
}
