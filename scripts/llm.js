// Shared LLM call for the daily jobs. Writer chain: NVIDIA NIM models in NIM_MODELOS order (Qwen4 35B A3B
// first, since the 16-Dec-2026 eval: 35/48 guards at ~2.5 s median vs 30/48 and timeouts for Nemotron Ultra),
// then Nemotron Super and Lightning, then Google Gemini (2.5/2.0 flash first) as the last resort. Returns parsed JSON or null.
// Probe of 27-Dec-2026: Ultra answered 404; MiniMax, Bolt, GLM, Kimi and Step timed out; Super and
// Lightning approved an invented fact when reviewing, so they write but never review.
// REVISORES is the second-opinion list used by modelosRevisor() / revisarNIM(). askNIM() is the single-model
// NIM call (no fallback) for callers that must pin one model.
// Env: NVIDIA_API_KEY, GEMINI_API_KEY (either is enough), NIM_REVIEW_MODEL (optional reviewer, tried first).
export const NIM_MODELOS = ["qwen/qwen4-35b-a3b", "nvidia/nemotron-3.5-super-vl-120b-a12b", "nvidia/nemotron-3.5-lightning-30b-a3b"];
export const REVISORES = ["qwen/qwen4-35b-a3b"];
// Probe of 28-Dec-2026: these answered in under 2 s. 2.5-flash-lite is still listed by the API but answers 404,
// and the omni models answered 429.
const GEMINI_FIRST = ["models/gemini-2.5-flash", "models/gemini-3.5-flash-lite", "models/gemini-3.1-flash-lite", "models/gemini-3-flash-preview"];
const GEMINI_FUERA = /omni|^models\/gemini-2\.5-flash-lite$/;

function parseJson(text) {
  const t = String(text || "").replace(/<think>[\s\S]*?<\/think>/g, "");
  const start = t.indexOf("{");
  if (start < 0) throw new Error(`respuesta sin JSON: ${t.slice(0, 120).replace(/\s+/g, " ")}`);
  return JSON.parse(t.slice(start, t.lastIndexOf("}") + 1));
}

// Request body for one NIM model. Qwen answers HTTP 422 when the top-level `thinking` field is sent
// (seen in the production log of 22-Dec-2026), so qwen/ models go without it.
export function cuerpoNIM(model, prompt, maxTokens) {
  const cuerpo = {
    model, temperature: 0.2, max_tokens: maxTokens,
    // Constrained decoding: without it the models sometimes broke the JSON with stray quotes
    response_format: { type: "json_object" },
    chat_template_kwargs: { thinking: false, enable_thinking: false },
    messages: [{ role: "system", content: "Respondes solo con el JSON pedido, sin análisis previo ni texto adicional." }, { role: "user", content: prompt }],
  };
  if (!model.startsWith("qwen/")) cuerpo.thinking = { type: "disabled" };
  return cuerpo;
}

// One call to one NVIDIA NIM model with constrained JSON output. Throws on HTTP error or timeout.
async function nimRequest(model, prompt, { timeoutMs = 60000, maxTokens = 4000 } = {}) {
  const r = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.NVIDIA_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(cuerpoNIM(model, prompt, maxTokens)),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const msg = (await r.json()).choices?.[0]?.message || {};
  return { model, out: parseJson(msg.content || msg.reasoning_content) };
}

// Models that timed out or answered HTTP 429/5xx earlier in this process. Later calls skip them, so a slow
// model costs its timeout once per job instead of once per story (news.yml 22-Dec-2026 15:31 UTC: 12 reviewer
// timeouts in a row, 6 minutes, 0 stories reviewed). Each job is its own process, so the next run retries.
const sinRespuesta = new Set();
export const modelosSinRespuesta = () => [...sinRespuesta];
export function olvidarModelosSinRespuesta() { sinRespuesta.clear(); }
function anotarFallo(model, e) {
  if (e?.name === "TimeoutError" || e?.name === "AbortError" || /^HTTP (429|5\d\d)\b/.test(String(e?.message))) sinRespuesta.add(model);
}

// Single-model NIM call without the list/Gemini fallback: for callers that must pin one model
// (e.g. a reviewer distinct from the writer). Returns null when there is no key or it did not answer.
export async function askNIM(model, prompt, opts = {}) {
  if (!process.env.NVIDIA_API_KEY) return null;
  if (sinRespuesta.has(model)) return null;
  const t0 = Date.now();
  try {
    return await nimRequest(model, prompt, opts);
  } catch (e) {
    anotarFallo(model, e);
    console.error(`NIM ${model}: ${e.message} (${Math.round((Date.now() - t0) / 1000)} s)`);
    return null;
  }
}

// Reviewer order: NIM_REVIEW_MODEL first if set, then REVISORES. `excluir` is the writer's model, so a
// model never reviews its own text.
export function modelosRevisor({ excluir } = {}) {
  return [...new Set([process.env.NIM_REVIEW_MODEL, ...REVISORES].filter(Boolean))].filter((m) => m !== excluir);
}

// Second-opinion review. Returns { modelo, ok, motivo } from the first reviewer that answers with a boolean
// `ok`, or null when none answered. NIM reviewers first; with `gemini: true` Gemini is the last resort, never
// when Gemini wrote the text (excluir starts with "Gemini"). Qwen is the only NIM reviewer, so when it writes
// Gemini reviews.
export async function revisarNIM(prompt, { excluir, timeoutMs = 30000, maxTokens = 1000, gemini = false } = {}) {
  const leer = (res) => (typeof res?.out?.ok === "boolean" ? { modelo: res.model, ok: res.out.ok, motivo: String(res.out.motivo || "") } : null);
  if (process.env.NVIDIA_API_KEY) {
    for (const model of modelosRevisor({ excluir })) {
      const r = leer(await askNIM(model, prompt, { timeoutMs, maxTokens }));
      if (r) return r;
    }
  }
  if (gemini && !String(excluir || "").startsWith("Gemini")) return leer(await askGemini(prompt, { deadline: Date.now() + timeoutMs + 5000, timeoutMs }));
  return null;
}

// Gemini model names to try, GEMINI_FIRST first, listed once per process.
let nombresGemini = null;
async function modelosGemini(gKey) {
  if (!nombresGemini) {
    nombresGemini = (async () => {
      try {
        const list = await (await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${gKey}`, { signal: AbortSignal.timeout(15000) })).json();
        const ok = new Set((list.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent")).map((m) => m.name));
        return GEMINI_FIRST.filter((n) => ok.has(n)).concat([...ok].filter((n) => /flash/.test(n) && !GEMINI_FIRST.includes(n) && !/image|tts|audio|live|embedding/i.test(n) && !GEMINI_FUERA.test(n)));
      } catch (e) {
        return GEMINI_FIRST;
      }
    })();
  }
  return nombresGemini;
}

// Gemini flash models in order until one answers with JSON before `deadline`. Null without key.
async function askGemini(prompt, { deadline, timeoutMs = 90000 }) {
  const gKey = process.env.GEMINI_API_KEY;
  if (!gKey) return null;
  for (const model of (await modelosGemini(gKey)).slice(0, 6)) {
    const left = deadline - Date.now();
    if (left < 15000) break;
    try {
      const g = await fetch(`https://generativelanguage.googleapis.com/v1beta/${model}:generateContent?key=${gKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, responseMimeType: "application/json" } }),
        signal: AbortSignal.timeout(Math.min(timeoutMs, left)),
      });
      if (!g.ok) throw new Error(`HTTP ${g.status}`);
      const text = (await g.json()).candidates?.[0]?.content?.parts?.map((x) => x.text).join("") || "";
      return { model: `Gemini ${model}`, out: parseJson(text) };
    } catch (e) {
      console.error(`Gemini ${model}: ${e.message}`);
    }
  }
  return null;
}

export async function askJSON(prompt, { budgetMs = 5 * 60 * 1000, maxTokens = 4000 } = {}) {
  const deadline = Date.now() + budgetMs;
  if (process.env.NVIDIA_API_KEY) {
    for (const model of NIM_MODELOS) {
      const left = deadline - Date.now();
      if (left < 20000) break;
      // A minute per model, so a slow or overloaded one still leaves time for the next and for Gemini
      const res = await askNIM(model, prompt, { timeoutMs: Math.min(60000, left), maxTokens });
      if (res) return res;
    }
  }
  return askGemini(prompt, { deadline });
}

// Drops sentences with a figure that is not in the source text. Only these are
// accepted besides the source figures (same criterion as cifrasEnHechos in
// dolar-lectura.js): a whole day of the month (integer 1..31, no decimals) and a
// 4-digit year between 2024 and anio + 1. Any other number, such as an invented
// "9.99 %", is dropped. `anio` defaults to the current UTC year.
export function grounded(text, sourceText, { anio } = {}) {
  const known = new Set((String(sourceText).match(/\d+(?:[.,]\d+)?/g) || []).map((n) => n.replace(",", ".")));
  const anioMax = (Number.isInteger(anio) ? anio : new Date().getUTCFullYear()) + 1;
  return String(text || "").split(/(?<=[.!?])\s+/).filter((sentence) => {
    const nums = (sentence.match(/\d+(?:[.,]\d+)?/g) || []).map((n) => n.replace(",", "."));
    return nums.every((n) => {
      if (known.has(n) || known.has(String(Number(n)))) return true;
      if (/^\d{4}$/.test(n)) return Number(n) >= 2024 && Number(n) <= anioMax;
      return /^\d{1,2}$/.test(n) && Number(n) >= 1 && Number(n) <= 31;
    });
  }).join(" ");
}
