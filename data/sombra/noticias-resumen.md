# Sombra de clasificación de noticias

Generado 2026-12-19 01:01 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 422. Corridas: 17 (preguntas 422, fallos 0). Latencia mediana 110.5 ms, p90 222 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 131/422 (31 %) | 99/291 (34 %) | 7 | 124 | 133 | 158 |
| tema | 238/365 (65 %) | 225/322 (70 %) | 4 | 39 | 56 | 266 |
| sentimiento | 222/365 (61 %) | 182/293 (62 %) | 1 | 71 | 74 | 219 |
| relevante sí/no | 378/422 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 8 | 27 | 122 | 4 |
| MEDIA | 2 | 9 | 88 | 2 |
| BAJA | 0 | 8 | 81 | 4 |
| NINGUNA | 0 | 1 | 33 | 33 |

## Desde el inicio

Titulares comparados: 422. Corridas: 17 (preguntas 422, fallos 0). Latencia mediana 110.5 ms, p90 222 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 131/422 (31 %) | 99/291 (34 %) | 7 | 124 | 133 | 158 |
| tema | 238/365 (65 %) | 225/322 (70 %) | 4 | 39 | 56 | 266 |
| sentimiento | 222/365 (61 %) | 182/293 (62 %) | 1 | 71 | 74 | 219 |
| relevante sí/no | 378/422 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 8 | 27 | 122 | 4 |
| MEDIA | 2 | 9 | 88 | 2 |
| BAJA | 0 | 8 | 81 | 4 |
| NINGUNA | 0 | 1 | 33 | 33 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-19 | Gobierno aprueba contrato para explotar petróleo en Piura por 30 años: nuevo operador del… | ALTA / Energía / POSITIVO | MEDIA / Energía / POSITIVO | 0.93 / 1.00 / 0.82 |
| 2026-12-19 | Tipo de cambio hoy en el Perú: ¿en cuánto cerró el dólar este viernes 18 de diciembre? | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.55 / 0.99 / 1.00 |
| 2026-12-19 | Ley MAPE: Gobierno promulga norma que cierra el Reinfo y da un año para completar la form… | ALTA / Minería y metales / POSITIVO | MEDIA / Economía y fiscal / NEUTRO | 0.79 / 1.00 / 0.91 |
| 2026-12-19 | Wall Street cierra en verde y Anthropic supera los 2 billones de dólares en capitalización | ALTA / Mundo / POSITIVO | BAJA / Bolsa y empresas / NEUTRO | 0.60 / 1.00 / 0.99 |
| 2026-12-19 | Perupetro suscribe contrato del Lote 207 que prevé inversiones por US$ 400 millones | ALTA / Energía / POSITIVO | MEDIA / Energía / POSITIVO | 0.88 / 0.96 / 0.77 |
| 2026-12-19 | Guillermo Shinno tras promulgar Ley MAPE: "desde el 1 de enero toda minería ilegal va a s… | ALTA / Minería y metales / POSITIVO | BAJA / Minería y metales / NEUTRO | 0.54 / 1.00 / 0.82 |
| 2026-12-19 | Microsoft busca proteger sus sistemas del avance de la IA con cifrado poscuántico para 20… | MEDIA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.82 / 0.99 / 1.00 |
| 2026-12-19 | Donald Trump aseguró que algo "muy dramático" ocurrirá en Cuba antes de dos años | NINGUNA / - / - | BAJA / Mundo / NEUTRO | 0.96 / 1.00 / 1.00 |
| 2026-12-19 | Ecuador cambia las reglas para portar armas en 2027: requisitos, permisos, plazos y sanci… | NINGUNA / - / - | BAJA / Mundo / NEUTRO | 0.75 / 0.97 / 1.00 |
| 2026-12-19 | Gobierno tras firma de la Ley Mape: "El que elija seguir en la ilegalidad tiene una sola … | ALTA / Minería y metales / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.85 / 0.83 / 0.97 |
| 2026-12-19 | Gobierno aprueba transferencia de recursos para el Fondo Crecer y a FEDETUR ante el fenóm… | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.88 / 1.00 / 0.98 |
| 2026-12-19 | La Bolsa de Lima llegó a ganar 40% hasta setiembre del 2026, pero cerrará el año con un r… | ALTA / Bolsa y empresas / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.81 / 1.00 / 0.98 |
| 2026-12-19 | BCR: Inversión privada crecerá 14% este año, pero 8,5% el próximo | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.83 / 1.00 / 0.94 |
| 2026-12-19 | Gobierno transfiere S/ 176 millones al Fondo Crecer y FEDETUR ante fenómeno El Niño | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.87 / 1.00 / 0.98 |
| 2026-12-19 | Gobierno transfiere S/ 176 millones a fondos para facilitar créditos a MYPE afectadas por… | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.78 / 1.00 / 0.69 |
| 2026-12-19 | El Banco de la Nación tiene nuevo presidente: Erick Lahura entra por Germán Boza | MEDIA / Dólar y BCRP / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.86 / 0.98 / 1.00 |
| 2026-12-19 | MTPE y Poder Judicial firman convenio para evitar barreras laborales por homonimia | BAJA / Economía y fiscal / NEUTRO | NINGUNA / Economía y fiscal / NEUTRO | 0.65 / 0.83 / 1.00 |
| 2026-12-19 | Ministro Shinno: “Desde el 1 de enero, caerá todo el peso de la ley sobre minería ilegal” | ALTA / Minería y metales / POSITIVO | BAJA / Minería y metales / NEUTRO | 0.86 / 1.00 / 0.91 |
| 2026-12-18 | El primer empleo es cada vez más difícil: 4 de cada 10 ofertas laborales exigen al menos … | BAJA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 0.93 |
| 2026-12-18 | ProInversión adjudica cuatro proyectos eléctricos en La Libertad y Piura | ALTA / Energía / POSITIVO | BAJA / Energía / NEUTRO | 0.73 / 1.00 / 0.69 |
| 2026-12-18 | Wall Street supera la decepción de Micron y prolonga ganancias en un ‘triple witching’ ré… | ALTA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.92 / 1.00 / 0.99 |
| 2026-12-18 | Keiko Fujimori promulga la Ley MAPE que pone fin al Reinfo este 31 de diciembre del 2026 … | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.59 / 0.99 / 0.85 |
| 2026-12-18 | Electroperú impulsa la modernización del Complejo Hidroeléctrico del Mantaro con una inve… | ALTA / Energía / POSITIVO | BAJA / Energía / NEUTRO | 0.56 / 1.00 / 0.61 |
| 2026-12-18 | Cambian al presidente del Banco de la Nación | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.72 / 0.98 / 1.00 |
| 2026-12-18 | Gobierno de Fujimori promulga Ley MAPE y dice “adiós” al Reinfo | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.73 / 0.97 / 0.98 |
