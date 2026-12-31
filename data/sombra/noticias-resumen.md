# Sombra de clasificación de noticias

Generado 2026-12-31 12:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 367. Corridas: 66 (preguntas 768, fallos 401). Latencia mediana 114 ms, p90 222 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 160/367 (44 %) | 122/252 (48 %) | 2 | 113 | 123 | 129 |
| tema | 250/330 (76 %) | 235/296 (79 %) | 5 | 29 | 47 | 249 |
| sentimiento | 259/330 (78 %) | 236/291 (81 %) | 1 | 38 | 57 | 234 |
| relevante sí/no | 339/367 (92 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 10 | 17 | 63 | 0 |
| MEDIA | 0 | 19 | 93 | 0 |
| BAJA | 0 | 6 | 102 | 13 |
| NINGUNA | 1 | 0 | 14 | 29 |

## Desde el inicio

Titulares comparados: 824. Corridas: 137 (preguntas 1609, fallos 785). Latencia mediana 113 ms, p90 223 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 304/824 (37 %) | 230/569 (40 %) | 9 | 246 | 271 | 298 |
| tema | 510/727 (70 %) | 480/647 (74 %) | 9 | 71 | 109 | 538 |
| sentimiento | 503/727 (69 %) | 437/610 (72 %) | 2 | 115 | 134 | 476 |
| relevante sí/no | 746/824 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 18 | 46 | 187 | 5 |
| MEDIA | 2 | 30 | 192 | 3 |
| BAJA | 0 | 15 | 194 | 18 |
| NINGUNA | 1 | 1 | 50 | 62 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-31 | Bono FEN de S/ 200: casi un millón de personas recibirán el subsidio por Yape e Interbank… | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.79 / 1.00 / 0.82 |
| 2026-12-31 | Bono de S/ 200 para mototaxistas: consulta aquí si eres beneficiario y dónde cobrar el su… | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 1.00 / 0.95 |
| 2026-12-31 | Más de un millón de dólares bajo investigación: ‘Chibolín’ recibe ocho meses de prisión p… | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.56 / 0.99 / 0.99 |
| 2026-12-31 | “Nadie se acuerda de nosotros”: transportistas llevan ocho días varados en Arequipa y pid… | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.96 / 0.65 / 0.95 |
| 2026-12-31 | Perú sigue rezagado en turismo internacional: Chile y Colombia ya superaron sus cifras pr… | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEGATIVO | 0.97 / 0.96 / 0.98 |
| 2026-12-31 | UIT sube a S/ 5.700 para 2027: estos serán los efectos en trabajadores, familias y empres… | ALTA / Economía y fiscal / NEUTRO | MEDIA / Economía y fiscal / NEUTRO | 0.53 / 1.00 / 0.99 |
| 2026-12-31 | China, Corea del Sur y España concentran el 68% de las exportaciones peruanas de mariscos | MEDIA / Mundo / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.96 / 1.00 / 1.00 |
| 2026-12-31 | Qué porcentaje de la cartera dolarizar rumbo a las elecciones, según Martín de la Fuente | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.79 / 0.61 / 0.99 |
| 2026-12-31 | Mercados e indicadores – Hoy jueves 31 de diciembre | ALTA / Bolsa y empresas / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.90 / 0.81 / 1.00 |
| 2026-12-31 | La IA "suficientemente buena" pondrá en jaque a los grandes laboratorios en 2027 | BAJA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.79 / 0.47 / 1.00 |
| 2026-12-31 | Usuarios asumirían más de USD 1,6 millones en sus recibos por sobrecostos de la emergenci… | ALTA / Energía / NEGATIVO | BAJA / Energía / NEUTRO | 0.83 / 0.99 / 0.64 |
| 2026-12-31 | Argentina: dólar blue hoy a cuánto cotiza este jueves 31 de diciembre | MEDIA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.99 / 0.91 / 1.00 |
| 2026-12-31 | ¿Quiénes recibirán los cinco bonos por el fenómeno El Niño y cuáles son los requisitos pa… | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 1.00 / 0.99 |
| 2026-12-31 | Minería: balance y perspectivas | ALTA / Minería y metales / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.74 / 1.00 / 1.00 |
| 2026-12-31 | Precio del dólar Perú y tipo de cambio hoy 31 de diciembre del 2026 | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.93 / 1.00 / 1.00 |
| 2026-12-31 | Ministro de Vivienda sobre el Fenómeno El Niño: Gobierno evalúa emergencia nivel 5 y desp… | ALTA / Economía y fiscal / NEGATIVO | BAJA / Mundo / NEUTRO | 0.87 / 0.83 / 0.85 |
| 2026-12-31 | La IA entra en una nueva etapa en 2027: ¿por qué la ciberseguridad y la gobernanza serán … | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.92 / 0.60 / 1.00 |
| 2026-12-31 | EuroRenting ampliará su flota a 3.500 vehículos en 2027: ¿qué inversiones alista? | BAJA / Bolsa y empresas / NEUTRO | MEDIA / Bolsa y empresas / NEUTRO | 0.79 / 0.99 / 0.90 |
| 2026-12-31 | El desafío de evitar que más peruanos caigan en pobreza pese al crecimiento económico | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.94 / 1.00 / 0.97 |
| 2026-12-31 | Las siete noticias que sacudieron a América Latina en 2026: de la caída de Maduro al ataq… | MEDIA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.96 / 1.00 / 1.00 |
| 2026-12-31 | Economía “fría” en verano, pero espera repunte en segunda parte del 2027: un nuevo año | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.90 / 1.00 / 0.91 |
| 2026-12-31 | PJ rechaza terruqueo del presidente del TC: “Grave e injustificada imputación” | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.85 / 0.49 / 1.00 |
| 2026-12-31 | Apuestas económicas que alimentan el optimismo en 2027 tras El Niño | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.85 / 1.00 / 0.92 |
| 2026-12-31 | El oro se encamina a registrar su peor año desde 2013 y el quinto peor de los últimos 50 … | ALTA / Minería y metales / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.80 / 1.00 / 0.83 |
| 2026-12-31 | AFIN: Perú cuenta con capacidad eléctrica suficiente para atender demanda | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.98 / 1.00 / 0.53 |
