// Labels the production classifier publishes (also used by the shadow pass of scripts/sombra-noticias.js).
export const TEMAS = ["Dólar y BCRP", "Economía y fiscal", "Minería y metales", "Bolsa y empresas", "Energía", "Mundo"];
export const SENT = ["POSITIVO", "NEGATIVO", "NEUTRO"];
export const RELEVANCIAS = ["ALTA", "MEDIA", "BAJA", "NINGUNA"];

// Applies a model response to one batch without mutating the published feed.
export function classifyBatch(batch, response, { knownCompanies, marketTerms }) {
  if (!Array.isArray(batch) || !Array.isArray(response)) return { classified: [], discarded: [], seen: new Set() };

  const seen = new Set();
  const classified = [];
  const discarded = [];
  for (const label of response) {
    const index = label?.i;
    if (!Number.isInteger(index) || index < 0 || index >= batch.length || seen.has(index)) continue;
    const news = batch[index];
    if (!news || !RELEVANCIAS.includes(label.relevante)) continue;
    seen.add(index);
    if (label.relevante === "NINGUNA" && !marketTerms.test(news.titulo)) {
      discarded.push(news.id);
      continue;
    }
    classified.push({
      id: news.id,
      item: {
        relevancia: label.relevante,
        tema: label.tema,
        sentimiento: label.sentimiento,
        empresas: (Array.isArray(label.empresas) ? label.empresas : []).filter((company) => knownCompanies.has(company)),
      },
    });
  }
  return { classified, discarded, seen };
}
