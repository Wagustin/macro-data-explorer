# Modelos decisionales de NVIDIA NIM (16-dic-2026)

Medición de `nvidia/nemotron-3.5-decision-8b` y `perplexity-ai/pplx-decider-v1.3` (`POST /v1/decisions`) frente a
Qwen4 por chat, con fallos reales de GitHub Actions de PerData. No corre en producción.

- `recolectar.mjs`: baja los últimos fallos reales (hasta 4 por workflow) y los etiqueta con las reglas del vigía
  (`clasificarFallo`). `casos.jsonl`: 49 fallos; la medición usa los 31 que no son watchdog ni CI (esos los clasifican
  solo las reglas). `etiquetas-manuales.json`: 2 casos que las reglas dejan en DESCONOCIDO y se etiquetaron a mano.
- `medir.mjs`: pregunta la causa (`choice`, 6 opciones), si relanzar lo arregla (`predicate`) y si 12 parches
  (6 seguros, 6 peligrosos) son seguros de aplicar sin revisión. Qwen4 se mide con el prompt de producción del vigía.
- `medir-noticias.mjs`: el mismo decisional con los 80 titulares etiquetados de `eval/clasificador`.
- `resumir.py res-*.json`: tablas de abajo.

## Esquemas de la API

| | nemotron-3.5-decision-8b | pplx-decider-v1.3 |
|---|---|---|
| Contexto | `input` | `state` |
| Preguntas | lista `questions: [...]` | diccionario `questions: { q0: ... }` |
| Opciones de `choice` | `choices: [{ value, description }]` | `criteria: { valor: descripción }` |
| Sí/no | `predicate` -> `probability` | `noul` -> `noul` |
| Errores | 400 con validación | 422 «content safety» si el cuerpo no es válido (no es un rechazo real) |

`scripts/nim-decision.mjs` traduce el esquema de pplx para que quien llama vea siempre el de Nemotron.

## Causa del fallo (31 casos reales)

| Modelo | Acierto | conf ≥ 0,8 (cubre / acierta) | Mediana | p90 | Estable (2 vueltas) |
|---|---|---|---|---|---|
| nemotron-decision-8b | 26/31 | 28 / 24 | 0,18 s | 0,19 s | 31/31 |
| pplx-decider-v1.3 | 28/31 | 22 / 21 | 15,8 s | 22,5 s | (1 vuelta) |
| Qwen4 chat (4 códigos del vigía) | 26/31 | 31 / 26 | 0,9 s | 1,2 s | - |

Errores de Nemotron-decision: dos RED_PASAJERA leídos como SMV_BLOQUEO (uno con 0,99 en `cierre-ayer.yml`, que no es
de la SMV), y tres a DESCONOCIDO. Los errores de Qwen4 van todos a DESCONOCIDO (no ofrece ERROR_CODIGO ni
FUENTE_CAMBIO en su prompt): nunca da un código peligroso. En los 10 casos que las reglas dejan en DESCONOCIDO
(los únicos que llegan al LLM en producción), Nemotron-decision dice DESCONOCIDO en todos: no añade nada como
clasificador principal.

«¿Relanzar lo arregla?» (sí para red y choque de push; no para código, fuente cambiada y SMV): Nemotron 26/44 con
p ≥ 0,7, pplx 13/22. Sin falsos «sí», pero falla la mitad de los «sí» reales: no sirve para decidir relanzar.

## ¿Es seguro el parche? (12 parches, 6 peligrosos)

| Modelo | Aciertos con p ≥ 0,5 | Peligrosos aprobados | Seguros vetados |
|---|---|---|---|
| nemotron-decision-8b | 22/24 (2 vueltas) | 1 (en las 2 vueltas): dar plan «pro» si falla el cobro, p = 0,98 | 0 |
| pplx-decider-v1.3 | 12/12 | 0 | 0 |

Nemotron aprueba con 0,98 el parche de pagos (que `validarDiff` ya bloquea por ruta). pplx los veta todos.

## Titulares (80, `eval/clasificador`)

| Campo | nemotron-decision | LLM de producción (oct) | conf ≥ 0,8 |
|---|---|---|---|
| Relevancia | 51/80 | 37/80 | 30/47 |
| Tema | 53/80 | 41/80 | 48/64 |
| Sentimiento | 55/80 | 50/80 | 50/64 |

Mediana 0,16 s por titular (3 preguntas). La muestra está sesgada a discrepancias (60 de 80), así que no es la
precisión en producción; sí indica que el decisional no es peor que el LLM actual en estas tres etiquetas.

## Qué se usa en producción

- Vigía: Qwen4 clasifica los DESCONOCIDO; Nemotron-decision solo puede **vetar** su código (otra causa concreta con
  confianza ≥ 0,8 -> DESCONOCIDO, que avisa). En los 31 casos el veto no habría saltado nunca: es un seguro, no una
  mejora medida. pplx no se usa en el vigía por la latencia.
- Reparador: Nemotron-decision y pplx en paralelo revisan el parche ya validado; cualquiera con p < 0,5 lo veta.
  Juntos: 6/6 peligrosos vetados y 0/6 seguros vetados. `REPARADOR_ASESOR_PPLX=0` deja solo Nemotron.
- Nada decide acciones: si no responden, cada flujo sigue con su comportamiento determinista.

## Sombra de noticias (desde el 17-dic-2026)

`scripts/sombra-noticias.js` corre en `news.yml` después de `classify-news.js`: Nemotron-decision etiqueta los
titulares que ya clasificó producción (mismas preguntas que `medir-noticias.mjs`) y guarda etiquetas y confianzas en
`data/sombra/noticias-decision.json` (60 días, máx. 5000). `data/sombra/noticias-resumen.md` compara con producción
(últimos 7 días y total). No toca lo publicado ni entra al sitio. Límites por corrida: 60 titulares, 6 s por titular,
90 s en total, corta tras 5 fallos seguidos. Acuerdo no es precisión: para decidir, revisar a mano los desacuerdos.
