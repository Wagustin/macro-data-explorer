import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set(["node_modules", ".git", "public", "data", "test"]);

function paginas(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...paginas(p));
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

// Los navegadores guardan el favicon por su dirección: se versiona (?v=) para que un cambio de icono llegue a todos.
test("todas las páginas declaran los tres iconos con versión", () => {
  const faltan = [];
  for (const f of paginas(ROOT)) {
    const html = fs.readFileSync(f, "utf8");
    for (const icono of ["/favicon.ico", "/icon.svg", "/apple-touch-icon.png"]) {
      if (!html.includes(`href="${icono}?v=`)) faltan.push(`${path.relative(ROOT, f)} ${icono}`);
    }
  }
  assert.deepEqual(faltan, []);
});
