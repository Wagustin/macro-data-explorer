# Sombra de clasificación de noticias

Generado 2027-01-01 23:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 560. Corridas: 67 (preguntas 857, fallos 297). Latencia mediana 114 ms, p90 282 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 242/560 (43 %) | 180/382 (47 %) | 3 | 175 | 192 | 190 |
| tema | 385/506 (76 %) | 363/458 (79 %) | 5 | 43 | 76 | 382 |
| sentimiento | 394/506 (78 %) | 354/433 (82 %) | 1 | 72 | 85 | 348 |
| relevante sí/no | 521/560 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 16 | 29 | 94 | 1 |
| MEDIA | 0 | 25 | 147 | 0 |
| BAJA | 0 | 9 | 158 | 18 |
| NINGUNA | 1 | 0 | 19 | 43 |

## Desde el inicio

Titulares comparados: 1017. Corridas: 151 (preguntas 1802, fallos 785). Latencia mediana 113 ms, p90 257 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 386/1017 (38 %) | 288/699 (41 %) | 10 | 308 | 340 | 359 |
| tema | 645/903 (71 %) | 608/809 (75 %) | 9 | 85 | 138 | 671 |
| sentimiento | 638/903 (71 %) | 555/752 (74 %) | 2 | 149 | 162 | 590 |
| relevante sí/no | 928/1017 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 24 | 58 | 218 | 6 |
| MEDIA | 2 | 36 | 246 | 3 |
| BAJA | 0 | 18 | 250 | 23 |
| NINGUNA | 1 | 1 | 55 | 76 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2027-01-01 | Política peruana en 2026: vacancia, elecciones, cambio de mando y otros 15 acontecimiento… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.96 / 0.86 / 1.00 |
| 2027-01-01 | Minem adopta acciones para garantizar suministro de combustibles en norte y sur del país | ALTA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.90 / 1.00 / 0.95 |
| 2027-01-01 | Dengue: ¿qué aspectos evaluar para mejorar la infraestructura de abastecimiento de agua? | BAJA / Economía y fiscal / NEUTRO | BAJA / Energía / NEUTRO | 0.77 / 0.57 / 1.00 |
| 2027-01-01 | El Niño amenaza la agroexportación de palta peruana en 2027, según Moody’s | MEDIA / Minería y metales / NEGATIVO | MEDIA / Economía y fiscal / NEGATIVO | 0.68 / 0.99 / 0.96 |
| 2027-01-01 | Oleajes anómalos en la costa peruana irán hasta el 3 de enero, advierte la Marina de Guer… | BAJA / Energía / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.87 / 0.98 / 0.97 |
| 2027-01-01 | Israel mata a 19 gazatíes en el primer día de 2027, el máximo desde la llegada de Gadi Ei… | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.98 / 1.00 / 1.00 |
| 2027-01-01 | Minem amplía medidas excepcionales para evitar desabastecimiento de combustibles | ALTA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.70 / 0.99 / 0.92 |
| 2027-01-01 | Perú recibió la visita de unos 3,4 millones turistas internacionales en 2026: 500 mil fue… | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.96 / 0.88 / 0.92 |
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
