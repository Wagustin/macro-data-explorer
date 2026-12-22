// Asesor de decisiones: NVIDIA NIM /v1/decisions con nvidia/nemotron-3.5-decision-8b.
// Elige entre opciones cerradas y devuelve probabilidades; no redacta ni repara (eso lo hace Qwen4 por chat).
// Nunca lanza: sin clave, con error HTTP, timeout o respuesta rara devuelve null y quien llama sigue con su
// comportamiento determinista. Medición y límites: eval/decisiones/README.md.
// Lo usan scripts/vigia.mjs (se copia junto a él en ~/perdata-vigia) y scripts/reparador.mjs.

export const MODELO_DECISION = "nvidia/nemotron-3.5-decision-8b";
// Más preciso en la eval pero lento (mediana 16 s): solo donde el tiempo no importa (reparador).
export const MODELO_PPLX = "perplexity-ai/pplx-decider-v1.3";
export const URL_DECISIONES = "https://integrate.api.nvidia.com/v1/decisions";
const MAX_INPUT = 6000;

// pplx-decider usa otro esquema: `state`, preguntas en un diccionario, `criteria` {valor: descripción} y «noul»
// para sí/no. Se traduce a la ida y a la vuelta para que quien llama vea siempre el formato de Nemotron.
function cuerpoPplx(modelo, texto, preguntas) {
  const questions = Object.fromEntries(preguntas.map((p, i) => [`q${i}`, p.type === "choice"
    ? { type: "choice", instructions: p.instructions, criteria: Object.fromEntries(p.choices.map((c) => [c.value, c.description])) }
    : { type: "noul", instructions: p.instructions }]));
  return { model: modelo, state: texto, questions };
}
function respuestasPplx(answers, preguntas) {
  if (!answers || typeof answers !== "object") return null;
  return preguntas.map((p, i) => {
    const a = answers[`q${i}`];
    if (!a) return null;
    return p.type === "choice" ? { type: "choice", choice: a.choice, confidence: a.confidence } : { type: "predicate", probability: a.noul };
  });
}

// Motivo corto y sin secretos de un fallo, para el log: estado HTTP con el principio del cuerpo, o el error.
export function motivoFallo({ status, cuerpo, error } = {}) {
  const limpio = (t) => String(t ?? "").replace(/nvapi-[\w-]+/g, "nvapi-***").replace(/Bearer\s+\S+/gi, "Bearer ***").replace(/\s+/g, " ").trim().slice(0, 200);
  if (status != null) return `HTTP ${status}${cuerpo ? `: ${limpio(cuerpo)}` : ""}`;
  if (error?.name === "TimeoutError" || error?.name === "AbortError") return "timeout";
  return limpio(error?.message || error || "respuesta inválida");
}

// preguntas: [{ type: "choice", instructions, choices: [{ value, description }] } | { type: "predicate", instructions }]
// Devuelve { answers, ms, modelo } o null. `alFallar(motivo)` (opcional) recibe por qué devolvió null.
export async function preguntarAsesor(input, preguntas, { apiKey, modelo = MODELO_DECISION, fetchImpl = fetch, timeoutMs = 8000, alFallar } = {}) {
  if (!apiKey || !preguntas?.length) return null;
  const t0 = Date.now();
  const fallo = (info) => { try { alFallar?.(motivoFallo(info)); } catch {} return null; };
  try {
    const bruto = String(input ?? "");
    const texto = bruto.length > MAX_INPUT ? bruto.slice(-MAX_INPUT) : bruto;
    const pplx = modelo.startsWith("perplexity-ai/");
    const res = await fetchImpl(URL_DECISIONES, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(pplx ? cuerpoPplx(modelo, texto, preguntas) : { model: modelo, input: texto, questions: preguntas }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) {
      let cuerpo = "";
      try { cuerpo = await res.text(); } catch {}
      return fallo({ status: res.status, cuerpo });
    }
    const json = await res.json();
    const answers = pplx ? respuestasPplx(json?.answers, preguntas) : json?.answers;
    if (!Array.isArray(answers) || answers.length !== preguntas.length || answers.some((a) => !a)) {
      return fallo({ error: `respuesta inválida: ${JSON.stringify(json).slice(0, 160)}` });
    }
    return { answers, ms: Date.now() - t0, modelo };
  } catch (error) {
    return fallo({ error });
  }
}

// Opción elegida en una respuesta `choice`, solo si es una de las ofrecidas y su confianza llega al umbral.
export function opcionSegura(respuesta, valores, umbral) {
  const conf = Number(respuesta?.confidence);
  if (!valores.includes(respuesta?.choice) || !(conf >= umbral)) return null;
  return { valor: respuesta.choice, confianza: conf };
}

// Probabilidad de «sí» de una respuesta `predicate` (0..1) o null si no es válida.
export function probabilidadSi(respuesta) {
  const p = Number(respuesta?.probability);
  return Number.isFinite(p) && p >= 0 && p <= 1 ? p : null;
}
