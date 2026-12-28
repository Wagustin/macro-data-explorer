// Tests for scripts/llm.js: request bodies, model lists and the reviewer chain. Sin red: fetch simulado.
import test from "node:test";
import assert from "node:assert/strict";

import { cuerpoNIM, NIM_MODELOS, REVISORES, askJSON, modelosRevisor, revisarNIM, modelosSinRespuesta, olvidarModelosSinRespuesta } from "../scripts/llm.js";
import { modelosFaltantes } from "../scripts/check-nim-models.js";

const RETIRADOS = [
  "qwen/qwen4-35b-a3b-retirado",
  "mistralai/mistral-large-4-1t-a52b",
  "mistralai/mistral-large-2",
  "openai/gpt-oss-20b",
  "z-ai/glm-5.3",
  "nvidia/nemotron-3-super-120b",
];

// Ejecuta fn con NVIDIA_API_KEY y GEMINI_API_KEY fijadas y las restaura después.
async function conClaves(fn) {
  const previas = { nvidia: process.env.NVIDIA_API_KEY, gemini: process.env.GEMINI_API_KEY };
  process.env.NVIDIA_API_KEY = "test-key";
  delete process.env.GEMINI_API_KEY;
  try {
    return await fn();
  } finally {
    if (previas.nvidia === undefined) delete process.env.NVIDIA_API_KEY; else process.env.NVIDIA_API_KEY = previas.nvidia;
    if (previas.gemini === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = previas.gemini;
  }
}

test("cuerpoNIM: qwen no lleva el campo thinking y conserva response_format", () => {
  const cuerpo = cuerpoNIM("qwen/qwen4-35b-a3b", "hola", 500);
  assert.equal("thinking" in cuerpo, false);
  assert.deepEqual(cuerpo.response_format, { type: "json_object" });
  assert.equal(cuerpo.model, "qwen/qwen4-35b-a3b");
  assert.equal(cuerpo.max_tokens, 500);
  assert.equal(cuerpo.messages.at(-1).content, "hola");
});

test("cuerpoNIM: los demas modelos mantienen thinking desactivado", () => {
  const cuerpo = cuerpoNIM("nvidia/nemotron-3-ultra-550b-a55b", "hola", 300);
  assert.deepEqual(cuerpo.thinking, { type: "disabled" });
  assert.deepEqual(cuerpo.response_format, { type: "json_object" });
  assert.deepEqual(cuerpo.chat_template_kwargs, { thinking: false, enable_thinking: false });
  assert.equal(cuerpo.temperature, 0.2);
});

test("NIM_MODELOS y REVISORES no contienen modelos retirados", () => {
  for (const id of [...NIM_MODELOS, ...REVISORES]) {
    assert.equal(RETIRADOS.includes(id), false, `modelo retirado en la lista: ${id}`);
  }
  assert.equal(NIM_MODELOS[0], "qwen/qwen4-35b-a3b");
});

test("askJSON: si qwen responde 200 se usa qwen y su cuerpo no lleva thinking", async () => {
  const original = globalThis.fetch;
  const cuerpos = [];
  globalThis.fetch = async (url, opts) => {
    cuerpos.push(JSON.parse(opts.body));
    return new Response(JSON.stringify({ choices: [{ message: { content: '{"ok":true}' } }] }), { status: 200 });
  };
  try {
    const res = await conClaves(() => askJSON("prueba"));
    assert.equal(res.model, "qwen/qwen4-35b-a3b");
    assert.deepEqual(res.out, { ok: true });
    assert.equal(cuerpos.length, 1);
    assert.equal("thinking" in cuerpos[0], false);
  } finally {
    globalThis.fetch = original;
  }
});

test("modelosRevisor: excluye el modelo indicado y respeta NIM_REVIEW_MODEL primero", () => {
  const previo = process.env.NIM_REVIEW_MODEL;
  try {
    delete process.env.NIM_REVIEW_MODEL;
    const sinExcluir = modelosRevisor();
    assert.deepEqual(sinExcluir, REVISORES);
    const sinQwen = modelosRevisor({ excluir: "qwen/qwen4-35b-a3b" });
    assert.equal(sinQwen.includes("qwen/qwen4-35b-a3b"), false);
    assert.equal(sinQwen.length, REVISORES.length - 1);

    process.env.NIM_REVIEW_MODEL = "acme/revisor-test";
    const conEnv = modelosRevisor({ excluir: "qwen/qwen4-35b-a3b" });
    assert.equal(conEnv[0], "acme/revisor-test");
    assert.equal(new Set(conEnv).size, conEnv.length, "sin repetidos");
  } finally {
    if (previo === undefined) delete process.env.NIM_REVIEW_MODEL; else process.env.NIM_REVIEW_MODEL = previo;
  }
});

test("revisarNIM: si el primer revisor da 404 responde el siguiente; sin el excluido, qwen va sin thinking", async () => {
  const original = globalThis.fetch;
  const previo = process.env.NIM_REVIEW_MODEL;
  delete process.env.NIM_REVIEW_MODEL;
  const cuerpos = [];
  globalThis.fetch = async (url, opts) => {
    const cuerpo = JSON.parse(opts.body);
    cuerpos.push(cuerpo);
    if (cuerpo.model === "nvidia/nemotron-3-ultra-550b-a55b") return new Response("no", { status: 404 });
    return new Response(JSON.stringify({ choices: [{ message: { content: '{"ok":true,"motivo":""}' } }] }), { status: 200 });
  };
  try {
    process.env.NIM_REVIEW_MODEL = "nvidia/nemotron-3-ultra-550b-a55b";
    const res = await conClaves(() => revisarNIM("prompt"));
    assert.deepEqual(res, { modelo: "qwen/qwen4-35b-a3b", ok: true, motivo: "" });
    assert.deepEqual(cuerpos.map((c) => c.model), ["nvidia/nemotron-3-ultra-550b-a55b", "qwen/qwen4-35b-a3b"]);
    assert.equal("thinking" in cuerpos[1], false);

    // Si redactó Qwen no queda otro revisor de NIM
    cuerpos.length = 0;
    assert.equal(await conClaves(() => revisarNIM("prompt", { excluir: "qwen/qwen4-35b-a3b" })), null);
    assert.deepEqual(cuerpos.map((c) => c.model), ["nvidia/nemotron-3-ultra-550b-a55b"]);
  } finally {
    globalThis.fetch = original;
    if (previo === undefined) delete process.env.NIM_REVIEW_MODEL; else process.env.NIM_REVIEW_MODEL = previo;
  }
});

test("revisarNIM: sin NVIDIA_API_KEY devuelve null sin llamar a la red", async () => {
  const original = globalThis.fetch;
  const previa = process.env.NVIDIA_API_KEY;
  let llamadas = 0;
  globalThis.fetch = async () => { llamadas += 1; return new Response("{}", { status: 200 }); };
  try {
    delete process.env.NVIDIA_API_KEY;
    assert.equal(await revisarNIM("prompt"), null);
    assert.equal(llamadas, 0);
  } finally {
    globalThis.fetch = original;
    if (previa !== undefined) process.env.NVIDIA_API_KEY = previa;
  }
});

// Respuesta de chat con el JSON dado, o error de timeout como el de AbortSignal.timeout()
const chatOk = (json) => new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(json) } }] }), { status: 200 });
const timeout = () => { const e = new Error("The operation was aborted due to timeout"); e.name = "TimeoutError"; throw e; };

test("revisarNIM: un modelo que agota el tiempo o da 429 no se vuelve a llamar en el mismo proceso", async () => {
  const original = globalThis.fetch;
  const previo = process.env.NIM_REVIEW_MODEL;
  process.env.NIM_REVIEW_MODEL = "minimaxai/minimax-m3.1-flash";
  olvidarModelosSinRespuesta();
  const llamadas = [];
  globalThis.fetch = async (url, opts) => {
    const { model } = JSON.parse(opts.body);
    llamadas.push(model);
    if (model === "minimaxai/minimax-m3.1-flash") timeout();
    if (model === "qwen/qwen4-35b-a3b") return new Response("busy", { status: 429 });
    return chatOk({ ok: true, motivo: "" });
  };
  try {
    // Dos revisores que no responden, seis historias
    for (let i = 0; i < 6; i++) assert.equal(await conClaves(() => revisarNIM("p")), null);
    assert.deepEqual(llamadas, ["minimaxai/minimax-m3.1-flash", "qwen/qwen4-35b-a3b"]);
    assert.deepEqual(modelosSinRespuesta().sort(), ["minimaxai/minimax-m3.1-flash", "qwen/qwen4-35b-a3b"]);
    // Un HTTP 400 o un JSON roto no apagan el modelo: puede ser cosa de esa petición
    olvidarModelosSinRespuesta();
    globalThis.fetch = async () => new Response("bad", { status: 400 });
    await conClaves(() => revisarNIM("p"));
    assert.deepEqual(modelosSinRespuesta(), []);
  } finally {
    globalThis.fetch = original;
    olvidarModelosSinRespuesta();
    if (previo === undefined) delete process.env.NIM_REVIEW_MODEL; else process.env.NIM_REVIEW_MODEL = previo;
  }
});

test("askJSON: el redactor que agotó el tiempo se salta en la siguiente llamada", async () => {
  const original = globalThis.fetch;
  olvidarModelosSinRespuesta();
  const llamadas = [];
  globalThis.fetch = async (url, opts) => {
    const { model } = JSON.parse(opts.body);
    llamadas.push(model);
    if (model === "qwen/qwen4-35b-a3b") timeout();
    return chatOk({ ok: true });
  };
  try {
    assert.equal((await conClaves(() => askJSON("a"))).model, "nvidia/nemotron-3.5-super-vl-120b-a12b");
    assert.equal((await conClaves(() => askJSON("b"))).model, "nvidia/nemotron-3.5-super-vl-120b-a12b");
    assert.deepEqual(llamadas, ["qwen/qwen4-35b-a3b", "nvidia/nemotron-3.5-super-vl-120b-a12b", "nvidia/nemotron-3.5-super-vl-120b-a12b"]);
  } finally {
    globalThis.fetch = original;
    olvidarModelosSinRespuesta();
  }
});

test("revisarNIM con gemini: si ningún NIM revisa responde Gemini, salvo que Gemini haya redactado", async () => {
  const original = globalThis.fetch;
  const previo = process.env.NIM_REVIEW_MODEL;
  delete process.env.NIM_REVIEW_MODEL;
  olvidarModelosSinRespuesta();
  const urls = [];
  globalThis.fetch = async (url) => {
    urls.push(String(url));
    if (String(url).includes("nvidia.com")) timeout();
    if (String(url).endsWith("/models?key=g")) return new Response(JSON.stringify({ models: [{ name: "models/gemini-2.5-flash", supportedGenerationMethods: ["generateContent"] }] }), { status: 200 });
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"ok":false,"motivo":"añade una cifra"}' }] } }] }), { status: 200 });
  };
  try {
    const res = await conClaves(async () => {
      process.env.GEMINI_API_KEY = "g";
      return revisarNIM("p", { excluir: "nvidia/nemotron-3-ultra-550b-a55b", gemini: true });
    });
    assert.deepEqual(res, { modelo: "Gemini models/gemini-2.5-flash", ok: false, motivo: "añade una cifra" });
    // Sin la opción, o si redactó Gemini, no se pregunta a Gemini
    urls.length = 0;
    olvidarModelosSinRespuesta();
    const sinOpcion = await conClaves(async () => { process.env.GEMINI_API_KEY = "g"; return revisarNIM("p"); });
    const redactoGemini = await conClaves(async () => { process.env.GEMINI_API_KEY = "g"; return revisarNIM("p", { excluir: "Gemini models/gemini-2.5-flash", gemini: true }); });
    assert.equal(sinOpcion, null);
    assert.equal(redactoGemini, null);
    assert.equal(urls.some((u) => u.includes("generativelanguage")), false);
  } finally {
    globalThis.fetch = original;
    olvidarModelosSinRespuesta();
    if (previo === undefined) delete process.env.NIM_REVIEW_MODEL; else process.env.NIM_REVIEW_MODEL = previo;
  }
});

test("modelosFaltantes: devuelve los usados que no están en el catálogo, sin repetir", () => {
  assert.deepEqual(modelosFaltantes(["a", "b"], ["a", "c"]), ["c"]);
  assert.deepEqual(modelosFaltantes(["a"], ["x", "x", "a"]), ["x"]);
  assert.deepEqual(modelosFaltantes(["a"], ["a"]), []);
});

test("la lista de Gemini omite los modelos que no contestan aunque la API los siga listando", async () => {
  const llm = await import("../scripts/llm.js?gemini-fuera");
  const listados = ["models/gemini-2.5-flash-lite", "models/gemini-omni-1.1-flash", "models/gemini-2.5-flash", "models/gemini-3.7-flash"];
  const pedidos = [];
  const antes = { fetch: globalThis.fetch, nvidia: process.env.NVIDIA_API_KEY, gemini: process.env.GEMINI_API_KEY };
  delete process.env.NVIDIA_API_KEY;
  process.env.GEMINI_API_KEY = "g";
  globalThis.fetch = async (url) => {
    if (String(url).endsWith("/models?key=g")) return new Response(JSON.stringify({ models: listados.map((name) => ({ name, supportedGenerationMethods: ["generateContent"] })) }), { status: 200 });
    pedidos.push(String(url).match(/(models\/[^:]+):/)[1]);
    return new Response("", { status: 503 });
  };
  try {
    assert.equal(await llm.askJSON("p"), null);
  } finally {
    globalThis.fetch = antes.fetch;
    if (antes.nvidia !== undefined) process.env.NVIDIA_API_KEY = antes.nvidia;
    if (antes.gemini === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = antes.gemini;
  }
  assert.deepEqual(pedidos, ["models/gemini-2.5-flash", "models/gemini-3.7-flash"]);
});
