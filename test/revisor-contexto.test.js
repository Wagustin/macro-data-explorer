// The newsletter reviewer must see the range and the whole text: without them it rejected correct
// readings and every email up to 29-Dec-2026 went out deterministic.
import test from "node:test";
import assert from "node:assert/strict";
import { lecturaDolar } from "../scripts/dolar-lectura.js";

test("el revisor del dólar recibe el rango y el texto completo", async () => {
  const antes = { fetch: globalThis.fetch, nvidia: process.env.NVIDIA_API_KEY };
  process.env.NVIDIA_API_KEY = "n";
  const prompts = [];
  globalThis.fetch = async (url, o) => {
    prompts.push(JSON.parse(o.body).messages.at(-1).content);
    return new Response(JSON.stringify({ choices: [{ message: { content: '{"ok":true,"motivo":""}' } }] }), { status: 200 });
  };
  const largo = "El rango estadístico para mañana va entre los dos extremos publicados y su centro es el último cierre. ".repeat(8) + "Fin del texto.";
  try {
    await lecturaDolar(
      { series: {}, contexto: {}, noticias: [], hoy: "2026-12-29", rangos: { manana: { p10: 3.494, p50: 3.504, p90: 3.514, fecha: "2026-12-29" } } },
      { askJSON: async () => ({ model: "redactor", out: { contexto: [], al_alza: [], a_la_baja: [], resumen: largo } }) },
    );
  } finally {
    globalThis.fetch = antes.fetch;
    if (antes.nvidia === undefined) delete process.env.NVIDIA_API_KEY; else process.env.NVIDIA_API_KEY = antes.nvidia;
  }
  assert.ok(prompts.length >= 1, "se llamó al revisor");
  assert.match(prompts[0], /P10 S\/ 3\.494, centro S\/ 3\.504, P90 S\/ 3\.514, fecha objetivo 2026-12-29/);
  assert.ok(prompts[0].includes("Fin del texto."), "el texto llega sin recortar");
});
