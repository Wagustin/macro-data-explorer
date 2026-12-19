# Sombra de clasificación de noticias

Generado 2026-12-19 04:01 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 432. Corridas: 18 (preguntas 432, fallos 0). Latencia mediana 110 ms, p90 221 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 134/432 (31 %) | 100/298 (34 %) | 7 | 127 | 139 | 159 |
| tema | 247/374 (66 %) | 232/329 (71 %) | 4 | 41 | 58 | 271 |
| sentimiento | 226/374 (60 %) | 185/300 (62 %) | 1 | 73 | 75 | 225 |
| relevante sí/no | 386/432 (89 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 8 | 28 | 123 | 4 |
| MEDIA | 2 | 9 | 91 | 3 |
| BAJA | 0 | 8 | 84 | 4 |
| NINGUNA | 0 | 1 | 34 | 33 |

## Desde el inicio

Titulares comparados: 432. Corridas: 18 (preguntas 432, fallos 0). Latencia mediana 110 ms, p90 221 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 134/432 (31 %) | 100/298 (34 %) | 7 | 127 | 139 | 159 |
| tema | 247/374 (66 %) | 232/329 (71 %) | 4 | 41 | 58 | 271 |
| sentimiento | 226/374 (60 %) | 185/300 (62 %) | 1 | 73 | 75 | 225 |
| relevante sí/no | 386/432 (89 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 8 | 28 | 123 | 4 |
| MEDIA | 2 | 9 | 91 | 3 |
| BAJA | 0 | 8 | 84 | 4 |
| NINGUNA | 0 | 1 | 34 | 33 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-19 | Navidad impulsaría las ventas de centros comerciales y superarían los S/ 8.000 millones | BAJA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / POSITIVO | 0.73 / 0.98 / 0.97 |
| 2026-12-19 | Defensoría del Pueblo solicitó al TC intervenir como amicus curiae en demanda competencia… | MEDIA / Economía y fiscal / POSITIVO | NINGUNA / Economía y fiscal / NEUTRO | 0.84 / 0.61 / 1.00 |
| 2026-12-19 | Ministro Shinno: “Ley MAPE establece reglas claras para la formalización minera” | NINGUNA / - / - | BAJA / Minería y metales / NEUTRO | 0.93 / 1.00 / 0.96 |
| 2026-12-19 | El Niño: MEF autoriza transferencia de S/ 176 millones para créditos a mypes | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.77 / 1.00 / 0.81 |
| 2026-12-19 | Minem: cuatro proyectos eléctricos fortalecerán suministro en La Libertad y Piura | MEDIA / Energía / POSITIVO | BAJA / Energía / POSITIVO | 0.97 / 1.00 / 0.58 |
| 2026-12-19 | Precio del dólar revisa el tipo de cambio del sábado 19 de diciembre de 2026 | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.89 / 1.00 / 1.00 |
| 2026-12-19 | Sunat puede fiscalizar a contribuyentes que no justifiquen sus compras, inversiones y gas… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.92 / 1.00 / 0.98 |
| 2026-12-19 | Backus invertirá US$ 425 millones en Perú: ¿a qué destinará los recursos? | ALTA / Bolsa y empresas / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.91 / 0.87 / 0.74 |
| 2026-12-19 | Unión retira panetones por moho: Indecopi le exige explicar cómo evitará que se consuman | BAJA / Bolsa y empresas / NEGATIVO | BAJA / Bolsa y empresas / NEUTRO | 0.95 / 0.95 / 0.99 |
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
