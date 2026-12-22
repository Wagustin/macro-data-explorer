// Tests for scripts/llm.js: request bodies, model lists and the reviewer chain. Sin red: fetch simulado.
import test from "node:test";
import assert from "node:assert/strict";

import { cuerpoNIM, NIM_MODELOS, REVISORES, askJSON, modelosRevisor, revisarNIM } from "../scripts/llm.js";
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
    const res = await conClaves(() => revisarNIM("prompt"));
    assert.deepEqual(res, { modelo: "minimaxai/minimax-m3.1-flash", ok: true, motivo: "" });
    assert.deepEqual(cuerpos.map((c) => c.model), ["nvidia/nemotron-3-ultra-550b-a55b", "minimaxai/minimax-m3.1-flash"]);

    cuerpos.length = 0;
    const solo = await conClaves(() => revisarNIM("prompt", { excluir: "nvidia/nemotron-3-ultra-550b-a55b" }));
    assert.equal(solo.modelo, "minimaxai/minimax-m3.1-flash");

    // Sin minimax, el 404 de nemotron deja a qwen como revisor: su cuerpo no lleva thinking
    cuerpos.length = 0;
    const conQwen = await conClaves(() => revisarNIM("prompt", { excluir: "minimaxai/minimax-m3.1-flash" }));
    assert.equal(conQwen.modelo, "qwen/qwen4-35b-a3b");
    assert.deepEqual(cuerpos.map((c) => c.model), ["nvidia/nemotron-3-ultra-550b-a55b", "qwen/qwen4-35b-a3b"]);
    assert.equal("thinking" in cuerpos[1], false);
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

test("modelosFaltantes: devuelve los usados que no están en el catálogo, sin repetir", () => {
  assert.deepEqual(modelosFaltantes(["a", "b"], ["a", "c"]), ["c"]);
  assert.deepEqual(modelosFaltantes(["a"], ["x", "x", "a"]), ["x"]);
  assert.deepEqual(modelosFaltantes(["a"], ["a"]), []);
});
