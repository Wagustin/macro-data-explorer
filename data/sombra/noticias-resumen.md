# Sombra de clasificación de noticias

Generado 2027-01-01 20:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 550. Corridas: 67 (preguntas 855, fallos 305). Latencia mediana 114 ms, p90 266 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 238/550 (43 %) | 178/375 (47 %) | 3 | 172 | 190 | 185 |
| tema | 378/496 (76 %) | 356/449 (79 %) | 5 | 42 | 74 | 375 |
| sentimiento | 384/496 (77 %) | 344/423 (81 %) | 1 | 72 | 82 | 341 |
| relevante sí/no | 513/550 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 16 | 29 | 92 | 1 |
| MEDIA | 0 | 24 | 145 | 0 |
| BAJA | 0 | 9 | 155 | 16 |
| NINGUNA | 1 | 0 | 19 | 43 |

## Desde el inicio

Titulares comparados: 1007. Corridas: 150 (preguntas 1792, fallos 785). Latencia mediana 113 ms, p90 247 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 382/1007 (38 %) | 286/692 (41 %) | 10 | 305 | 338 | 354 |
| tema | 638/893 (71 %) | 601/800 (75 %) | 9 | 84 | 136 | 664 |
| sentimiento | 628/893 (70 %) | 545/742 (73 %) | 2 | 149 | 159 | 583 |
| relevante sí/no | 920/1007 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 24 | 58 | 216 | 6 |
| MEDIA | 2 | 35 | 244 | 3 |
| BAJA | 0 | 18 | 247 | 21 |
| NINGUNA | 1 | 1 | 55 | 76 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2027-01-01 | Subsector hidrocarburos subió 7,64% en noviembre de 2026 | MEDIA / Energía / POSITIVO | BAJA / Energía / NEUTRO | 0.90 / 0.79 / 0.61 |
| 2027-01-01 | INEI: Precios al consumidor de Lima Metropolitana subieron 7,46% en el año 2026 | ALTA / Dólar y BCRP / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.96 / 1.00 / 0.66 |
| 2027-01-01 | Moody's: El Niño pondrá a prueba la resiliencia de agroexportadores de palta en 2027 | MEDIA / Minería y metales / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.58 / 0.97 / 0.69 |
| 2027-01-01 | Perú recibiría 3.4 millones de turistas internacionales al cierre de 2026, según IPE | BAJA / Mundo / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.89 / 0.99 / 0.82 |
| 2027-01-01 | Congreso de Exploraciones Geológicas promueve cartera de proyectos por US$ 757 millones | MEDIA / Minería y metales / POSITIVO | BAJA / Minería y metales / POSITIVO | 0.86 / 0.99 / 0.59 |
| 2027-01-01 | Ruta aérea Lima-Rosario de Latam será suspendida desde el 2 de mayo | BAJA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.69 / 0.91 / 0.87 |
| 2027-01-01 | Empleo en Lima a fines de 2026: qué sectores crecieron y cuánto ganaron los trabajadores | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 1.00 |
| 2027-01-01 | Comercio minorista cierra 2026 con S/ 58,300 millones en ventas y crecimiento de 10.5% | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.87 / 1.00 / 0.93 |
| 2027-01-01 | Más de 10,000 acuicultores podrían acceder a nuevos mercados y programas sociales | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / POSITIVO | 0.98 / 0.98 / 0.89 |
| 2027-01-01 | Inversión pública: Perú dejó S/ 12,126 millones para proyectos sin ejecutar, ¿quién quedó… | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.87 / 1.00 / 0.58 |
| 2027-01-01 | Calor en el aeropuerto Jorge Chávez: Ositrán endurece supervisión del sistema de climatiz… | BAJA / Economía y fiscal / NEUTRO | BAJA / Energía / NEUTRO | 0.81 / 0.92 / 0.99 |
| 2027-01-01 | Perú eleva en 50% su cuota en el FMI: ¿a cuánto asciende ahora y qué implica para el país? | ALTA / Mundo / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.75 / 1.00 / 0.99 |
| 2027-01-01 | Desde hoy 1 de enero, esto es todo lo que cambia en las AFP y ONP por la reforma previsio… | ALTA / Economía y fiscal / NEUTRO | MEDIA / Economía y fiscal / NEUTRO | 0.65 / 1.00 / 1.00 |
| 2027-01-01 | Exportaciones de mariscos caen 6,6%: la pota pierde valor pese a que sus envíos crecen 43… | MEDIA / Minería y metales / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.65 / 0.99 / 0.65 |
| 2027-01-01 | Inflación en Perú cerró el 2026 en 7,46% y alimentos y transporte presionaron el bolsillo… | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEGATIVO | 0.57 / 1.00 / 0.70 |
| 2027-01-01 | Moody's: El Niño pondrá a prueba la resiliencia de agroexportadores de palta en el 2027 | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.64 / 0.96 / 0.75 |
| 2027-01-01 | Bonos del Fondo Mivivienda aumentarán en 2027 con nuevo valor de la UIT | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.77 / 1.00 / 0.98 |
| 2027-01-01 | Desde hoy rige la reforma previsional: conoce aquí las principales medidas | ALTA / Economía y fiscal / NEUTRO | MEDIA / Economía y fiscal / NEUTRO | 0.61 / 1.00 / 1.00 |
| 2027-01-01 | El Niño pasa factura al Perú: Lima Metropolitana cierra el 2026 con inflación 7,46% | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEGATIVO | 0.86 / 1.00 / 0.99 |
| 2027-01-01 | INEI: Inflación en Lima Metropolitana subió 7.46% en 2026 | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEGATIVO | 0.86 / 1.00 / 0.78 |
| 2027-01-01 | Precio del dólar hoy en Perú: ¿A cuánto se cotiza el tipo de cambio este 1 de enero? | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.73 / 1.00 / 1.00 |
| 2027-01-01 | INEI: Subsector hidrocarburos subió 7.64% en noviembre de 2026 | MEDIA / Energía / NEUTRO | BAJA / Energía / POSITIVO | 0.83 / 0.84 / 0.58 |
| 2027-01-01 | Inflación en Lima se ubicó en 7,46% al cierre del 2026, la variación más alta desde mayo … | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEGATIVO | 0.80 / 1.00 / 0.85 |
| 2027-01-01 | Precios sin freno en Lima: ¿qué productos se dispararon y no dieron tregua en el último m… | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEGATIVO | 0.98 / 1.00 / 0.56 |
| 2027-01-01 | Sol peruano recuperó terreno frente al dólar en los últimos días del 2026: ¿A qué se debi… | ALTA / Dólar y BCRP / POSITIVO | ALTA / Dólar y BCRP / NEUTRO | 0.57 / 0.99 / 0.84 |
