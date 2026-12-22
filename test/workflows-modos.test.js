// Reglas comunes de los workflows de GitHub Actions. Se leen como texto (sin parser YAML,
// sin dependencias nuevas): cada chequeo es una función pura sobre el texto de un .yml,
// y los tests reales las aplican a todos los archivos de .github/workflows.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, ".github", "workflows");

// Workflows que hacen git push pero cuyo reintento o serialización no cumple la regla (iv).
// Hoy la lista está vacía: todos usan concurrency o un bucle con pull --rebase.
const EXCEPCIONES_PUSH_SIN_PROTECCION = [];

const limpiar = (valor) => valor.trim().replace(/^(['"])(.*)\1$/, "$2");

// Devuelve el cuerpo (líneas más indentadas) de cada clave `clave:` a cualquier nivel.
function bloquesConClave(texto, clave) {
  const lineas = texto.split("\n");
  const bloques = [];
  lineas.forEach((linea, i) => {
    const m = new RegExp(`^( *)${clave}:\\s*$`).exec(linea);
    if (!m) return;
    const sangria = m[1].length;
    const cuerpo = [];
    for (let j = i + 1; j < lineas.length; j++) {
      const l = lineas[j];
      if (l.trim() !== "" && l.search(/\S/) <= sangria) break;
      cuerpo.push(l);
    }
    bloques.push(cuerpo.join("\n"));
  });
  return bloques;
}

// Inputs de workflow_dispatch con su tipo, default y opciones (solo los campos que usamos).
function inputsDeDispatch(texto) {
  const lineas = texto.split("\n");
  const inicio = lineas.findIndex((l) => /^ {2}workflow_dispatch:\s*$/.test(l));
  if (inicio < 0) return [];
  const bloque = [];
  for (let j = inicio + 1; j < lineas.length; j++) {
    const l = lineas[j];
    if (l.trim() !== "" && !/^ {4,}/.test(l)) break;
    bloque.push(l);
  }
  const k = bloque.findIndex((l) => /^ {4}inputs:\s*$/.test(l));
  if (k < 0) return [];
  const inputs = [];
  let actual = null;
  for (const l of bloque.slice(k + 1)) {
    let m = /^ {6}([\w-]+):\s*$/.exec(l);
    if (m) {
      actual = { nombre: m[1], tipo: null, defecto: undefined, opciones: null };
      inputs.push(actual);
      continue;
    }
    if (!actual) continue;
    if ((m = /^ {8}type:\s*(\S+)/.exec(l))) actual.tipo = m[1];
    else if ((m = /^ {8}default:\s*(.*)$/.exec(l))) actual.defecto = limpiar(m[1]);
    else if ((m = /^ {8}options:\s*\[(.*)\]\s*$/.exec(l))) actual.opciones = m[1].split(",").map(limpiar);
    else if (/^ {8}options:\s*$/.test(l)) actual.opciones = [];
    else if (actual.opciones && (m = /^ {10}-\s*(.*)$/.exec(l))) actual.opciones.push(limpiar(m[1]));
  }
  return inputs;
}

// (i) Todo input choice de workflow_dispatch tiene default y ese default está entre las options.
function problemasChoice(texto) {
  const problemas = [];
  for (const input of inputsDeDispatch(texto)) {
    if (input.tipo !== "choice") continue;
    if (input.defecto === undefined) {
      problemas.push(`el input choice «${input.nombre}» no tiene default`);
    } else if (!(input.opciones || []).includes(input.defecto)) {
      problemas.push(`el default «${input.defecto}» de «${input.nombre}» no está en options`);
    }
  }
  return problemas;
}

const hacePush = (texto) => /\bgit push\b/.test(texto);

// (ii) Un workflow que hace git push declara permissions con contents: write (a nivel de workflow o de job).
function problemasPermisos(texto) {
  if (!hacePush(texto)) return [];
  const ok = bloquesConClave(texto, "permissions").some((b) => /^\s+contents:\s*write\b/m.test(b));
  return ok ? [] : ["hace git push sin permissions con contents: write"];
}

// (iii) Ningún workflow usa el secreto VIGIA_NVIDIA_API_KEY.
function problemasSecretoVigia(texto) {
  return /secrets\.VIGIA_NVIDIA_API_KEY/.test(texto) ? ["usa secrets.VIGIA_NVIDIA_API_KEY"] : [];
}

// (iv) Un workflow que hace git push se serializa con concurrency: o reintenta con pull --rebase en un bucle.
function problemasPush(texto) {
  if (!hacePush(texto)) return [];
  const serializado = /^concurrency:/m.test(texto);
  const reintento = /\bfor\s+\w+\s+in\b[\s\S]*?git pull --rebase/.test(texto);
  return serializado || reintento ? [] : ["hace git push sin concurrency: ni bucle de reintento con pull --rebase"];
}

const workflows = fs.readdirSync(DIR)
  .filter((f) => f.endsWith(".yml"))
  .sort()
  .map((nombre) => ({ nombre, texto: fs.readFileSync(path.join(DIR, nombre), "utf8") }));

const conPush = workflows.filter((w) => hacePush(w.texto));

test("hay workflows y se reconocen los que hacen git push", () => {
  assert.ok(workflows.length >= 20, `se esperaban al menos 20 workflows, hay ${workflows.length}`);
  assert.ok(conPush.length >= 5, `se esperaban al menos 5 workflows con git push, hay ${conPush.length}`);
});

test("(i) todo input choice de workflow_dispatch tiene default y ese default está entre las options", () => {
  const choices = workflows.flatMap((w) => inputsDeDispatch(w.texto).filter((i) => i.tipo === "choice"));
  assert.ok(choices.length >= 3, `el parser debe encontrar los inputs choice reales (hay ${choices.length})`);
  for (const { nombre, texto } of workflows) {
    assert.deepEqual(problemasChoice(texto), [], `${nombre}: input choice mal definido`);
  }
});

test("(i) el chequeo detecta un choice sin default o con default fuera de options", () => {
  const sinDefault = [
    "on:",
    "  workflow_dispatch:",
    "    inputs:",
    "      modo:",
    "        type: choice",
    "        options:",
    "          - 'a'",
    "          - 'b'",
  ].join("\n");
  assert.equal(problemasChoice(sinDefault).length, 1, "debe marcar el choice sin default");

  const defectoFuera = [
    "on:",
    "  workflow_dispatch:",
    "    inputs:",
    "      modo:",
    "        type: choice",
    "        options: [\"0\", \"1\"]",
    "        default: \"2\"",
  ].join("\n");
  assert.equal(problemasChoice(defectoFuera).length, 1, "debe marcar el default fuera de options");

  const correcto = [
    "on:",
    "  workflow_dispatch:",
    "    inputs:",
    "      modo:",
    "        type: choice",
    "        options: [\"0\", \"1\"]",
    "        default: \"1\"",
  ].join("\n");
  assert.deepEqual(problemasChoice(correcto), [], "un choice bien definido pasa");
});

test("(ii) todo workflow que hace git push declara permissions con contents: write", () => {
  for (const { nombre, texto } of conPush) {
    assert.deepEqual(problemasPermisos(texto), [], `${nombre}: permisos insuficientes para git push`);
  }
});

test("(ii) el chequeo falla si un workflow con git push solo tiene contents: read", () => {
  const soloLectura = [
    "name: x",
    "on: push",
    "permissions:",
    "  contents: read",
    "jobs:",
    "  j:",
    "    steps:",
    "      - run: git push origin HEAD:main",
  ].join("\n");
  assert.equal(problemasPermisos(soloLectura).length, 1, "debe marcar contents: read con git push");

  const conEscritura = soloLectura.replace("contents: read", "contents: write");
  assert.deepEqual(problemasPermisos(conEscritura), [], "con contents: write pasa");
  assert.deepEqual(problemasPermisos("on: push\njobs: {}\n"), [], "sin git push no aplica la regla");
});

test("(iii) ningún workflow usa secrets.VIGIA_NVIDIA_API_KEY", () => {
  for (const { nombre, texto } of workflows) {
    assert.deepEqual(problemasSecretoVigia(texto), [], `${nombre}: usa VIGIA_NVIDIA_API_KEY`);
  }
  assert.deepEqual(
    problemasSecretoVigia("env:\n  K: ${{ secrets.VIGIA_NVIDIA_API_KEY }}"),
    ["usa secrets.VIGIA_NVIDIA_API_KEY"],
  );
});

test("(iv) todo workflow que hace git push tiene concurrency: o un bucle de reintento con pull --rebase", () => {
  for (const { nombre, texto } of conPush) {
    if (EXCEPCIONES_PUSH_SIN_PROTECCION.includes(nombre)) continue;
    assert.deepEqual(problemasPush(texto), [], `${nombre}: push sin serialización ni reintento`);
  }
  for (const nombre of EXCEPCIONES_PUSH_SIN_PROTECCION) {
    assert.ok(conPush.some((w) => w.nombre === nombre), `la excepción ${nombre} debe existir y hacer git push`);
  }
});

test("(iv) el chequeo falla si un push no tiene concurrency ni reintento", () => {
  const sinProteccion = "on: push\njobs:\n  j:\n    steps:\n      - run: git push -q origin HEAD:main\n";
  assert.equal(problemasPush(sinProteccion).length, 1, "debe marcar el push sin protección");
  assert.deepEqual(problemasPush(`concurrency:\n  group: x\n${sinProteccion}`), [], "con concurrency pasa");
  const conBucle = "steps:\n  - run: |\n      for i in 1 2 3; do\n        git pull --rebase -q origin main && git push -q origin HEAD:main && break\n      done\n";
  assert.deepEqual(problemasPush(conBucle), [], "con bucle de reintento pasa");
});
