// Tests para scripts/nim-decision.mjs. Sin red: fetch simulado.
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  preguntarAsesor,
  motivoFallo,
  opcionSegura,
  probabilidadSi,
  MODELO_DECISION,
  MODELO_PPLX,
  URL_DECISIONES,
} from "../scripts/nim-decision.mjs";

const PREGUNTA_SI = { type: "predicate", instructions: "¿Seguro?" };
const PREGUNTA_ELECCION = {
  type: "choice",
  instructions: "Elige",
  choices: [{ value: "a", description: "A" }, { value: "b", description: "B" }],
};

function fetchSimulado(respuesta) {
  const llamadas = [];
  const fetchImpl = async (url, opts) => {
    llamadas.push({ url, opts, body: JSON.parse(opts.body) });
    return respuesta;
  };
  fetchImpl.llamadas = llamadas;
  return fetchImpl;
}

const okJson = (body) => ({ ok: true, status: 200, json: async () => body });

describe("nim-decision - preguntarAsesor", () => {
  it("sin apiKey devuelve null y no llama al fetch", async () => {
    const fetchImpl = fetchSimulado(okJson({ answers: [{}] }));
    assert.strictEqual(await preguntarAsesor("x", [PREGUNTA_SI], { fetchImpl }), null);
    assert.strictEqual(fetchImpl.llamadas.length, 0);
  });

  it("con preguntas vacías devuelve null", async () => {
    const fetchImpl = fetchSimulado(okJson({ answers: [] }));
    assert.strictEqual(await preguntarAsesor("x", [], { apiKey: "k", fetchImpl }), null);
    assert.strictEqual(fetchImpl.llamadas.length, 0);
  });

  it("hace POST a URL_DECISIONES con Bearer, model, input y questions (sin messages) y devuelve answers y modelo", async () => {
    const answers = [{ type: "predicate", probability: 0.7 }];
    const fetchImpl = fetchSimulado(okJson({ answers }));
    const r = await preguntarAsesor("hola", [PREGUNTA_SI], { apiKey: "k", fetchImpl });
    const { url, opts, body } = fetchImpl.llamadas[0];
    assert.strictEqual(url, URL_DECISIONES);
    assert.strictEqual(opts.method, "POST");
    assert.strictEqual(opts.headers.Authorization, "Bearer k");
    assert.strictEqual(body.model, MODELO_DECISION);
    assert.strictEqual(body.input, "hola");
    assert.deepStrictEqual(body.questions, [PREGUNTA_SI]);
    assert.strictEqual(body.messages, undefined);
    assert.deepStrictEqual(r.answers, answers);
    assert.strictEqual(r.modelo, MODELO_DECISION);
    assert.strictEqual(typeof r.ms, "number");
  });

  it("res.ok false devuelve null", async () => {
    const fetchImpl = fetchSimulado({ ok: false, status: 503, json: async () => ({}) });
    assert.strictEqual(await preguntarAsesor("x", [PREGUNTA_SI], { apiKey: "k", fetchImpl }), null);
  });

  it("si fetch lanza devuelve null", async () => {
    const fetchImpl = async () => { throw new Error("timeout"); };
    assert.strictEqual(await preguntarAsesor("x", [PREGUNTA_SI], { apiKey: "k", fetchImpl }), null);
  });

  it("answers con longitud distinta a preguntas devuelve null", async () => {
    const fetchImpl = fetchSimulado(okJson({ answers: [{}, {}] }));
    assert.strictEqual(await preguntarAsesor("x", [PREGUNTA_SI], { apiKey: "k", fetchImpl }), null);
  });

  it("json sin answers devuelve null", async () => {
    const fetchImpl = fetchSimulado(okJson({ otra: "cosa" }));
    assert.strictEqual(await preguntarAsesor("x", [PREGUNTA_SI], { apiKey: "k", fetchImpl }), null);
  });

  it("recorta el input a los últimos 6000 caracteres", async () => {
    const original = "a".repeat(1000) + "b".repeat(6000);
    const fetchImpl = fetchSimulado(okJson({ answers: [{ type: "predicate", probability: 0.5 }] }));
    await preguntarAsesor(original, [PREGUNTA_SI], { apiKey: "k", fetchImpl });
    const enviado = fetchImpl.llamadas[0].body.input;
    assert.strictEqual(enviado.length, 6000);
    assert.ok(original.endsWith(enviado));
  });
});

describe("nim-decision - opcionSegura", () => {
  it("valor fuera de la lista devuelve null", () => {
    assert.strictEqual(opcionSegura({ choice: "z", confidence: 0.99 }, ["a", "b"], 0.5), null);
  });

  it("confianza bajo el umbral devuelve null", () => {
    assert.strictEqual(opcionSegura({ choice: "a", confidence: 0.4 }, ["a", "b"], 0.5), null);
  });

  it("respuesta válida devuelve { valor, confianza }", () => {
    assert.deepStrictEqual(
      opcionSegura({ choice: "b", confidence: 0.8 }, ["a", "b"], 0.5),
      { valor: "b", confianza: 0.8 },
    );
  });
});

describe("nim-decision - probabilidadSi", () => {
  it("devuelve la probabilidad válida", () => {
    assert.strictEqual(probabilidadSi({ probability: 0.3 }), 0.3);
  });

  it("devuelve null para valores no válidos", () => {
    assert.strictEqual(probabilidadSi({ probability: "x" }), null);
    assert.strictEqual(probabilidadSi({ probability: -1 }), null);
    assert.strictEqual(probabilidadSi({ probability: 2 }), null);
    assert.strictEqual(probabilidadSi({}), null);
    assert.strictEqual(probabilidadSi(undefined), null);
  });
});

describe("nim-decision - perplexity-ai/pplx-decider-v1.3", () => {
  const PREGUNTAS = [
    {
      type: "choice",
      instructions: "i",
      choices: [{ value: "A", description: "a" }, { value: "B", description: "b" }],
    },
    { type: "predicate", instructions: "p" },
  ];

  it("traduce preguntas a state y questions con criteria y noul", async () => {
    const fetchImpl = fetchSimulado(okJson({
      answers: { q0: { type: "choice", choice: "B", confidence: 0.7 }, q1: { type: "noul", noul: 0.3 } },
    }));
    await preguntarAsesor("hola", PREGUNTAS, { apiKey: "k", fetchImpl, modelo: MODELO_PPLX });
    assert.deepStrictEqual(fetchImpl.llamadas[0].body, {
      model: MODELO_PPLX,
      state: "hola",
      questions: {
        q0: { type: "choice", instructions: "i", criteria: { A: "a", B: "b" } },
        q1: { type: "noul", instructions: "p" },
      },
    });
  });

  it("devuelve las answers en el formato de Nemotron", async () => {
    const fetchImpl = fetchSimulado(okJson({
      answers: { q0: { type: "choice", choice: "B", confidence: 0.7 }, q1: { type: "noul", noul: 0.3 } },
    }));
    const r = await preguntarAsesor("hola", PREGUNTAS, { apiKey: "k", fetchImpl, modelo: MODELO_PPLX });
    assert.deepStrictEqual(r.answers, [
      { type: "choice", choice: "B", confidence: 0.7 },
      { type: "predicate", probability: 0.3 },
    ]);
    assert.strictEqual(r.modelo, MODELO_PPLX);
  });

  it("si falta q1 en la respuesta devuelve null", async () => {
    const fetchImpl = fetchSimulado(okJson({
      answers: { q0: { type: "choice", choice: "B", confidence: 0.7 } },
    }));
    assert.strictEqual(await preguntarAsesor("hola", PREGUNTAS, { apiKey: "k", fetchImpl, modelo: MODELO_PPLX }), null);
  });
});

describe("nim-decision - motivo del fallo", () => {
  it("alFallar recibe HTTP y cuerpo, timeout o respuesta inválida; sin alFallar sigue devolviendo null", async () => {
    const casos = [
      [async () => ({ ok: false, status: 429, text: async () => "Too Many Requests" }), /^HTTP 429: Too Many Requests$/],
      [async () => { const e = new Error("t"); e.name = "TimeoutError"; throw e; }, /^timeout$/],
      [async () => okJson({ answers: {} }), /^respuesta inválida: \{"answers":\{\}\}$/],
    ];
    for (const [fetchImpl, esperado] of casos) {
      let motivo = null;
      assert.strictEqual(await preguntarAsesor("x", [PREGUNTA_SI], { apiKey: "k", fetchImpl, alFallar: (m) => { motivo = m; } }), null);
      assert.match(motivo, esperado);
      assert.strictEqual(await preguntarAsesor("x", [PREGUNTA_SI], { apiKey: "k", fetchImpl }), null);
    }
  });

  it("motivoFallo tapa claves y Bearer y recorta a 200 caracteres", () => {
    const m = motivoFallo({ status: 401, cuerpo: `Bearer abc.def nvapi-XYZ_123 ${"x".repeat(500)}` });
    assert.doesNotMatch(m, /abc\.def|XYZ_123/);
    assert.ok(m.length <= 210);
  });
});
