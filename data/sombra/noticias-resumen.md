# Sombra de clasificación de noticias

Generado 2026-12-17 13:01 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 141. Corridas: 3 (preguntas 141, fallos 0). Latencia mediana 95 ms, p90 155 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 51/141 (36 %) | 33/92 (36 %) | 5 | 44 | 41 | 51 |
| tema | 61/122 (50 %) | 58/103 (56 %) | 0 | 19 | 22 | 81 |
| sentimiento | 74/122 (61 %) | 65/104 (63 %) | 1 | 17 | 33 | 71 |
| relevante sí/no | 124/141 (88 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 2 | 11 | 27 | 2 |
| MEDIA | 1 | 5 | 30 | 1 |
| BAJA | 0 | 4 | 35 | 1 |
| NINGUNA | 0 | 1 | 12 | 9 |

## Desde el inicio

Titulares comparados: 141. Corridas: 3 (preguntas 141, fallos 0). Latencia mediana 95 ms, p90 155 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 51/141 (36 %) | 33/92 (36 %) | 5 | 44 | 41 | 51 |
| tema | 61/122 (50 %) | 58/103 (56 %) | 0 | 19 | 22 | 81 |
| sentimiento | 74/122 (61 %) | 65/104 (63 %) | 1 | 17 | 33 | 71 |
| relevante sí/no | 124/141 (88 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 2 | 11 | 27 | 2 |
| MEDIA | 1 | 5 | 30 | 1 |
| BAJA | 0 | 4 | 35 | 1 |
| NINGUNA | 0 | 1 | 12 | 9 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-17 | Las altas temperaturas cambian las preferencias de vestimenta y plantean retos al sector … | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.58 / 0.98 / 0.97 |
| 2026-12-17 | Chofer de la empresa Nuevo Perú fue asesinado en Pachacámac: años atrás se presentó a Yo … | ALTA / Economía y fiscal / NEUTRO | NINGUNA / Bolsa y empresas / NEUTRO | 1.00 / 0.75 / 0.99 |
| 2026-12-17 | Comercio automotor creció 22,42%, mientras la economía peruana registró su menor avance d… | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.87 / 1.00 / 0.86 |
| 2026-12-17 | MTC prepara padrón para entregar bono de S/200 a mototaxistas: depósitos podrían comenzar… | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.95 / 1.00 / 0.94 |
| 2026-12-17 | Cofopri entregará 2.355 títulos de propiedad en el norte y acelerará la formalización de … | ALTA / Minería y metales / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 1.00 / 0.90 |
| 2026-12-17 | Leslie Shaw encaró a Mario Hart por las acciones legales tras su ruptura: “¿Por qué me de… | BAJA / Economía y fiscal / NEUTRO | NINGUNA / Mundo / NEUTRO | 1.00 / 1.00 / 1.00 |
| 2026-12-17 | OCM: con solo 15 millones de soles, el Estado busca formalizar a 30 mil mineros en un año | NINGUNA / - / - | BAJA / Minería y metales / NEUTRO | 0.96 / 0.99 / 0.64 |
| 2026-12-17 | JNE dispone elecciones municipales complementarias en estos 14 distritos por nulidad de c… | BAJA / Economía y fiscal / POSITIVO | BAJA / Mundo / NEUTRO | 0.94 / 0.76 / 1.00 |
| 2026-12-17 | Hackearon Págalo.pe: Banco de la Nación suspende su plataforma de pagos y revela si el di… | NINGUNA / - / - | MEDIA / Economía y fiscal / NEUTRO | 0.52 / 0.88 / 0.73 |
| 2026-12-17 | Consulta en este link el precio de la gasolina más barata y cara en Lima, hoy, 16 de dici… | NINGUNA / - / - | BAJA / Energía / NEUTRO | 1.00 / 0.83 / 1.00 |
| 2026-12-17 | Aluvión mortal en Huancavelica sepulta más de 50 viviendas y deja trece fallecidos: Sigue… | ALTA / Bolsa y empresas / NEGATIVO | NINGUNA / Mundo / NEUTRO | 0.90 / 1.00 / 0.73 |
| 2026-12-17 | Precio del GNV, GLP, diésel y gasolina en Perú para hoy, jueves 17 de diciembre de 2026 | BAJA / Mundo / NEUTRO | BAJA / Energía / NEUTRO | 0.98 / 0.98 / 1.00 |
| 2026-12-17 | Fonavi: Link del Reintegro 6 para consulta con DNI si cobras en el Banco de la Nación | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 1.00 |
| 2026-12-17 | ¿Cómo calcular cuánto se pagará por la comisión de una AFP antes de elegir un régimen y q… | BAJA / Energía / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 1.00 |
| 2026-12-17 | Ocho retiros de AFP llevan a Perú al penúltimo lugar regional en el índice global de pens… | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEGATIVO | 0.98 / 1.00 / 0.94 |
| 2026-12-17 | Micron prevé un fuerte crecimiento de sus resultados, pero persisten dudas sobre el futur… | ALTA / Mundo / NEUTRO | MEDIA / Bolsa y empresas / NEUTRO | 0.59 / 1.00 / 1.00 |
| 2026-12-17 | El Niño: más de 350 autoridades reciben asistencia de OECE para agilizar contrataciones | ALTA / Minería y metales / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.92 / 0.94 / 0.99 |
| 2026-12-17 | Mercados e indicadores – Hoy miércoles 16 de diciembre | ALTA / Bolsa y empresas / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.88 / 0.82 / 1.00 |
| 2026-12-17 | Tambo alcanza las 1,000 tiendas en Perú: ¿cuánto creció su red de locales en 2026? | ALTA / Economía y fiscal / NEGATIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.68 / 1.00 / 0.75 |
| 2026-12-17 | Anthropic negocia financiación por US$17.000 millones para comprar chips de Nvidia | BAJA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.62 / 1.00 / 1.00 |
| 2026-12-17 | Nvidia y sus 8 grandes derrumbes bursátiles: cómo fue cada caída y cuánto tardó en recupe… | NINGUNA / - / - | BAJA / Bolsa y empresas / NEUTRO | 0.75 / 1.00 / 1.00 |
| 2026-12-17 | SBS interviene cooperativa de ahorro y crédito La Fabril en Callao | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.64 / 0.97 / 0.90 |
| 2026-12-17 | Gratificación: consejos de González Izquierdo para mejor uso del dinero al cierre de año | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 1.00 |
| 2026-12-17 | El dólar cierra en S/3,47 tras revertir su caída inicial ante la debilidad del cobre | MEDIA / Economía y fiscal / NEGATIVO | ALTA / Dólar y BCRP / NEUTRO | 0.95 / 1.00 / 0.95 |
| 2026-12-17 | Argentina entra en recesión técnica con menor contracción a la esperada | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 0.98 |
