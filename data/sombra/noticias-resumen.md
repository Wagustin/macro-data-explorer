# Sombra de clasificación de noticias

Generado 2026-12-18 03:32 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 271. Corridas: 9 (preguntas 271, fallos 0). Latencia mediana 100 ms, p90 199 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 91/271 (34 %) | 67/190 (35 %) | 5 | 76 | 82 | 108 |
| tema | 154/238 (65 %) | 145/206 (70 %) | 2 | 30 | 37 | 169 |
| sentimiento | 145/238 (61 %) | 119/193 (62 %) | 1 | 44 | 53 | 140 |
| relevante sí/no | 245/271 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 5 | 21 | 68 | 2 |
| MEDIA | 2 | 6 | 56 | 1 |
| BAJA | 0 | 7 | 60 | 3 |
| NINGUNA | 0 | 1 | 19 | 20 |

## Desde el inicio

Titulares comparados: 271. Corridas: 9 (preguntas 271, fallos 0). Latencia mediana 100 ms, p90 199 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 91/271 (34 %) | 67/190 (35 %) | 5 | 76 | 82 | 108 |
| tema | 154/238 (65 %) | 145/206 (70 %) | 2 | 30 | 37 | 169 |
| sentimiento | 145/238 (61 %) | 119/193 (62 %) | 1 | 44 | 53 | 140 |
| relevante sí/no | 245/271 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 5 | 21 | 68 | 2 |
| MEDIA | 2 | 6 | 56 | 1 |
| BAJA | 0 | 7 | 60 | 3 |
| NINGUNA | 0 | 1 | 19 | 20 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-18 | Defensoría del Pueblo alerta deficiencias en concesión del Metropolitano que afectan a pa… | BAJA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.85 / 0.60 / 1.00 |
| 2026-12-18 | Precio del dólar del viernes 18 de diciembre: conoce cuál fue el tipo de cambio | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.95 / 1.00 / 1.00 |
| 2026-12-18 | Gas natural llegará a 20 mil hogares del sur del Perú a fines de 2028: Cusco, Puno y Huan… | MEDIA / Energía / POSITIVO | BAJA / Energía / POSITIVO | 0.95 / 1.00 / 0.56 |
| 2026-12-18 | Contraloría investiga contratos ‘a dedo’ por casi S/94 millones del GORE Piura a empresa … | BAJA / Bolsa y empresas / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.77 / 0.87 / 0.97 |
| 2026-12-18 | China enfrentará a un Congreso de EE.UU. más agresivo pese a la tregua comercial entre Xi… | ALTA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.86 / 0.80 / 0.99 |
| 2026-12-18 | La stablecoin de la familia Trump pierde un tercio de su oferta en circulación en solo un… | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 0.64 / 1.00 |
| 2026-12-18 | Perú y Corea suscriben memorándum sobre cooperación para promoción del comercio | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 0.92 / 0.65 |
| 2026-12-18 | Certificación y previsión presupuestaria para gastos corrientes e inversiones | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.76 / 1.00 / 1.00 |
| 2026-12-18 | MEF impulsará una reforma para acelerar los trámites e impulsar el crecimiento de la inve… | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.70 / 1.00 / 0.95 |
| 2026-12-18 | Gobierno dará bonos de S/200 y S/500 para proteger a las familias frente al fenómeno El N… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.74 / 1.00 / 0.90 |
| 2026-12-18 | Fondo CRECER adjudica S/520,7 millones en garantías para las MYPE en sus primeras subastas | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.78 / 0.99 / 0.77 |
| 2026-12-18 | Perú fortalece su agenda de inversiones y reformas económicas en encuentro de alto nivel … | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 0.99 / 0.55 |
| 2026-12-18 | Gobierno articula acciones con autoridades electas para hacer frente al fenómeno El Niño … | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 0.99 / 1.00 |
| 2026-12-18 | Ministro de Economía y Finanzas: “La inclusión social está en la agenda del MEF” | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 0.99 |
| 2026-12-18 | MEF: Autorizan créditos suplementarios y transferencias por más de S/1 154 millones para … | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.65 / 1.00 / 0.96 |
| 2026-12-18 | MEF compartió en la OCDE experiencia peruana sobre financiamiento de desarrollo sostenible | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 1.00 / 0.99 / 0.99 |
| 2026-12-18 | MEF presentará proyectos de reforma laboral y tributaria para impulsar la formalización d… | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.74 / 1.00 / 0.85 |
| 2026-12-18 | El Gobierno usará la fortaleza fiscal del Estado para defender el empleo y el crecimiento… | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.87 / 1.00 / 0.83 |
| 2026-12-18 | Perú realizó la emisión de bonos en dólares más grande de su historia por US$ 4 500 millo… | ALTA / Economía y fiscal / POSITIVO | MEDIA / Economía y fiscal / POSITIVO | 0.56 / 0.97 / 0.87 |
| 2026-12-18 | MEF y sus organismos adscritos son reconocidos por sus buenas prácticas de gestión públic… | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 1.00 / 0.96 |
| 2026-12-18 | MEF destaca aprobación de tres medidas para fortalecer la prevención de desastres, la ind… | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 1.00 / 0.90 |
| 2026-12-18 | Diálogo y coordinación entre el Ejecutivo y el Congreso hacen posible un hito histórico e… | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.82 / 1.00 / 0.81 |
| 2026-12-18 | MEF: Perú es uno de los países con un mejor manejo de deuda pública de Latinoamérica | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.98 / 1.00 / 0.99 |
| 2026-12-18 | MEF impulsa la transformación digital de la inversión pública con la implementación de la… | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 1.00 / 0.72 |
| 2026-12-18 | MEF presenta estrategia para fortalecer la capacidad financiera del país frente a desastr… | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.94 / 1.00 / 0.91 |
