// Tests for scripts/llm.js: request bodies, model lists and the reviewer chain. Sin red: fetch simulado.
import test from "node:test";
import assert from "node:assert/strict";

import { cuerpoNIM, NIM_MODELOS, REVISORES, askJSON } from "../scripts/llm.js";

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
