import test from "node:test";
import assert from "node:assert/strict";
import { checkCalidadBoletin } from "../scripts/watchdog.js";

const con = (registro, estadoImagen = 200) => ({
  espera: 0,
  fetchImpl: async (url) => String(url).includes("boletin-last.json")
    ? new Response(JSON.stringify(registro), { status: 200 })
    : new Response("", { status: estadoImagen }),
});
const base = { date: "2026-12-30", imagenes: ["https://x/correo-img/2026-12-30/ALICORC1.png"] };

test("calidad del boletín: bien con las imágenes cargando y menos de 3 envíos sin IA", async () => {
  assert.match(await checkCalidadBoletin(con({ ...base, dias_sin_ia: 2 })), /1 imágenes cargan/);
  assert.match(await checkCalidadBoletin(con({ date: "2026-12-29" })), /sin registrar/);
});

test("calidad del boletín: falla si una imagen no carga o van 3 envíos sin IA", async () => {
  await assert.rejects(() => checkCalidadBoletin(con(base, 404)), /2026-12-30\/ALICORC1\.png \(HTTP 404\)/);
  await assert.rejects(() => checkCalidadBoletin(con({ ...base, dias_sin_ia: 3 })), /3 envíos seguidos/);
});
