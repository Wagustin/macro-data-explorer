// Entorno fijo para generar el correo en las pruebas (node --import este archivo).
// Las pruebas del correo no dependen de la fecha actual ni de los datos del día:
// - el reloj arranca en BOLETIN_AHORA (por defecto, 2026-12-08 12:00 de Lima) y avanza normal;
// - toda lectura de <repo>/data/ se sirve desde test/fixtures/boletin/data/ (si falta, no existe);
// - sin red: fetch responde desde la copia (ver abajo) o falla.
// La copia de data/ es la del 8 de diciembre de 2026, con las series recortadas a sus
// últimos 400 puntos y los hechos de la SMV desde el 20 de noviembre.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const REPO_DATA = path.resolve(AQUI, "..", "..", "..", "data") + path.sep;
const FIJO_DATA = path.join(AQUI, "data") + path.sep;

export const AHORA = process.env.BOLETIN_AHORA || "2026-12-08T17:00:00Z";
const desfase = Date.parse(AHORA) - Date.now();
const RealDate = Date;
class FixedDate extends RealDate {
  constructor(...args) {
    super(...(args.length ? args : [RealDate.now() + desfase]));
  }
  static now() {
    return RealDate.now() + desfase;
  }
}
globalThis.Date = FixedDate;

const leer = fs.readFileSync;
const existe = fs.existsSync;

// Red: los archivos de data/ en GitHub salen de la copia; las respuestas de perdata.site/api,
// de red/ (grabadas el mismo día con BOLETIN_GRABAR=1). Cualquier otra URL falla.
const RAW = "https://raw.githubusercontent.com/Wagustin/macro-data-explorer/main/data/";
const RED = path.join(AQUI, "red");
const archivoRed = (u) => path.join(RED, `${u.replace(/^https:\/\/perdata\.site\/api\//, "").replace(/[^A-Za-z0-9._-]+/g, "_")}.json`);
const realFetch = globalThis.fetch;
const respuesta = (texto) => new Response(texto, { status: 200, headers: { "content-type": "application/json" } });
globalThis.fetch = async (url, opciones) => {
  const u = String(url);
  if (u.startsWith(RAW)) {
    const f = path.join(FIJO_DATA, u.slice(RAW.length));
    if (existe(f)) return respuesta(leer(f, "utf8"));
  } else if (u.startsWith("https://perdata.site/api/")) {
    const f = archivoRed(u);
    if (process.env.BOLETIN_GRABAR === "1") {
      const r = await realFetch(url, opciones);
      const texto = await r.text();
      if (r.ok) { fs.mkdirSync(RED, { recursive: true }); fs.writeFileSync(f, texto); }
      return new Response(texto, { status: r.status, headers: { "content-type": "application/json" } });
    }
    if (existe(f)) return respuesta(leer(f, "utf8"));
  }
  throw new Error(`sin red en las pruebas: ${u.slice(0, 80)}`);
};

const redirige = (p) => {
  if (typeof p !== "string" && !(p instanceof URL)) return p;
  const abs = path.resolve(p instanceof URL ? fileURLToPath(p) : p);
  return abs.startsWith(REPO_DATA) ? path.join(FIJO_DATA, abs.slice(REPO_DATA.length)) : p;
};
fs.readFileSync = (p, ...rest) => leer(redirige(p), ...rest);
fs.existsSync = (p) => existe(redirige(p));
