import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

// Third-party scripts carry Subresource Integrity, and SMV links can only be https.
test("Chart.js desde la CDN lleva integrity y crossorigin", () => {
  for (const file of ["index.html", "explorer.html"]) {
    const tag = fs.readFileSync(file, "utf-8").match(/<script[^>]+cdn\.jsdelivr\.net\/npm\/chart\.js[^>]*>/)?.[0] || "";
    assert.match(tag, /integrity="sha384-[A-Za-z0-9+/=]{64}"/, file);
    assert.match(tag, /crossorigin="anonymous"/, file);
  }
});

test("SheetJS se carga con integrity", () => {
  const html = fs.readFileSync("explorer.html", "utf-8");
  assert.match(html, /script\.integrity = "sha384-[A-Za-z0-9+/=]{64}"/);
});

test("los enlaces de hechos de importancia solo aceptan https", () => {
  const html = fs.readFileSync("empresa.html", "utf-8");
  const src = html.match(/const safeUrl = (\(u\) => [^\n]+);/)?.[1];
  assert.ok(src, "safeUrl no encontrado en empresa.html");
  const safeUrl = new Function(`return ${src}`)();
  assert.equal(safeUrl("javascript:alert(1)"), "https://www.smv.gob.pe");
  assert.equal(safeUrl(" data:text/html,x"), "https://www.smv.gob.pe");
  assert.equal(safeUrl(undefined), "https://www.smv.gob.pe");
  const ok = "https://www.smv.gob.pe/ConsultasP8/documento.aspx?vidDoc={ABC}";
  assert.equal(safeUrl(ok), ok);
  assert.match(fs.readFileSync("scripts/build-empresas-html.js", "utf-8"), /\/\^https:\\\/\\\/\/i\.test\(String\(h\.url_oficial/);
});

test("ninguna ficha empresa/*.html conserva esc(h.url_oficial) sin safeUrl", () => {
  const files = fs.readdirSync("empresa").filter((f) => f.endsWith(".html"));
  assert.ok(files.length > 0);
  for (const name of files) {
    const html = fs.readFileSync(`empresa/${name}`, "utf-8");
    assert.ok(!html.includes("esc(h.url_oficial)"), name);
  }
});

test("scripts/boletin.js filtra los enlaces de la SMV con httpsUrl", () => {
  const src = fs.readFileSync("scripts/boletin.js", "utf-8");
  assert.ok(!src.includes("esc(h.url_oficial)"));
  assert.ok(src.includes("httpsUrl(h.url_oficial)"));
});
