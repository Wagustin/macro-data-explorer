import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const leer = (archivo) => fs.readFileSync(new URL(`../${archivo}`, import.meta.url), "utf8");
const contarTimesFM = (html) => (html.match(/TimesFM/g) || []).length;

test("metodologia.html publica la cobertura medida por grupo y plazo", () => {
  const html = leer("metodologia.html");
  assert.ok(html.includes('id="cobertura"'), "falta la sección id=\"cobertura\"");
  assert.ok(html.includes("69 %"), "falta la cobertura de 69 %");
  assert.ok(html.includes("1.490"), "falta el n de Lima a 1 mes");
});

test("metodologia.html ya no describe el motor v3 ni sus cifras retiradas", () => {
  const html = leer("metodologia.html");
  assert.ok(!html.includes("400 trayectorias"), "sigue la frase de 400 trayectorias");
  assert.ok(!html.includes("80,1 %"), "sigue la cifra 80,1 %");
  assert.ok(!html.includes("Cómo proyectamos"), "sigue la sección del motor v3");
});

test("index.html ya no promete cobertura fija a 4 años", () => {
  const html = leer("index.html");
  assert.ok(!html.includes("Cobertura a 4 años"), "sigue el dato de cobertura a 4 años");
});

test("las menciones de TimesFM se conservan", () => {
  assert.equal(contarTimesFM(leer("index.html")), 1);
  assert.equal(contarTimesFM(leer("metodologia.html")), 5);
  assert.equal(contarTimesFM(leer("explorer.html")), 0);
});
