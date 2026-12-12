import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { validarResultadoNoticias } from "../scripts/fetch-news.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("validarResultadoNoticias rechaza listas vacías o cuando ninguna fuente respondió ok", () => {
  const sinFuentesOk = validarResultadoNoticias([], { rpp: { ok: false } });
  assert.equal(sinFuentesOk.ok, false);

  const vacioConFuenteOk = validarResultadoNoticias([], { rpp: { ok: true } });
  assert.equal(vacioConFuenteOk.ok, false);

  const itemsSinFuenteOk = validarResultadoNoticias([{ titulo: "Noticia de prueba" }], { rpp: { ok: false } });
  assert.equal(itemsSinFuenteOk.ok, false);

  const valido = validarResultadoNoticias([{ titulo: "Noticia de prueba" }], { rpp: { ok: true } });
  assert.equal(valido.ok, true);
});

test("scripts/news-digest.js no escribe ni modifica sitemap.xml", () => {
  const src = fs.readFileSync(path.join(ROOT, "scripts/news-digest.js"), "utf8");
  assert.equal(src.includes("sitemap.xml"), false);
});
