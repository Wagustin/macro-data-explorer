# Sombra de clasificación de noticias

Generado 2027-01-01 17:23 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 537. Corridas: 67 (preguntas 850, fallos 313). Latencia mediana 114 ms, p90 250 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 231/537 (43 %) | 172/364 (47 %) | 3 | 170 | 184 | 180 |
| tema | 370/483 (77 %) | 349/437 (80 %) | 5 | 41 | 72 | 365 |
| sentimiento | 375/483 (78 %) | 336/414 (81 %) | 1 | 68 | 78 | 336 |
| relevante sí/no | 500/537 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 16 | 29 | 91 | 1 |
| MEDIA | 0 | 24 | 140 | 0 |
| BAJA | 0 | 9 | 148 | 16 |
| NINGUNA | 1 | 0 | 19 | 43 |

## Desde el inicio

Titulares comparados: 994. Corridas: 149 (preguntas 1779, fallos 785). Latencia mediana 113 ms, p90 237 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 375/994 (38 %) | 280/681 (41 %) | 10 | 303 | 332 | 349 |
| tema | 630/880 (72 %) | 594/788 (75 %) | 9 | 83 | 134 | 654 |
| sentimiento | 619/880 (70 %) | 537/733 (73 %) | 2 | 145 | 155 | 578 |
| relevante sí/no | 907/994 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 24 | 58 | 215 | 6 |
| MEDIA | 2 | 35 | 239 | 3 |
| BAJA | 0 | 18 | 240 | 21 |
| NINGUNA | 1 | 1 | 55 | 76 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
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
| 2027-01-01 | Senace aprobó nuevo informe técnico del Corredor Vial Amazonas Norte en Lambayeque | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 0.98 / 0.99 |
| 2027-01-01 | Inflación rompe barrera del 7% y toca su mayor nivel desde 2023: ¿qué productos presionar… | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEGATIVO | 0.53 / 1.00 / 0.88 |
| 2027-01-01 | Perú inicia el 2027 con nuevas reglas: sube la UIT, cambian los horarios en el sector púb… | ALTA / Economía y fiscal / NEUTRO | MEDIA / Economía y fiscal / NEUTRO | 0.62 / 1.00 / 1.00 |
| 2027-01-01 | La inflación en Perú terminó el 2026 en 7,5% y rompió los pronósticos del BCR: Es su nive… | ALTA / Economía y fiscal / NEGATIVO | MEDIA / Economía y fiscal / NEGATIVO | 0.73 / 1.00 / 0.97 |
| 2027-01-01 | AAP: Comercio automotor creció 24.34% de enero a octubre de 2026 | MEDIA / Bolsa y empresas / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.82 / 1.00 / 0.95 |
| 2027-01-01 | El Niño: ¿cuándo pueden las empresas incumplir contratos sin pagar penalidades? | MEDIA / Economía y fiscal / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.85 / 0.92 / 0.99 |
| 2027-01-01 | Medicinas y días sin trabajar: ¿cuánto le cuesta a una familia enfermarse de dengue? | BAJA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 1.00 / 0.99 |
| 2027-01-01 | 7 claves que marcarán el rumbo de la economía peruana en 2027 | ALTA / Economía y fiscal / NEUTRO | MEDIA / Economía y fiscal / NEUTRO | 0.56 / 1.00 / 1.00 |
| 2027-01-01 | Covisol y nuevas obras en Autopista del Sol: S/ 29.7 millones por ejecutar, ¿qué cambiará? | BAJA / Bolsa y empresas / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.68 / 0.98 / 0.97 |
