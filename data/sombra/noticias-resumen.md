# Sombra de clasificación de noticias

Generado 2027-01-01 16:01 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 527. Corridas: 67 (preguntas 848, fallos 321). Latencia mediana 113 ms, p90 243 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 227/527 (43 %) | 169/360 (47 %) | 3 | 164 | 182 | 178 |
| tema | 364/473 (77 %) | 343/427 (80 %) | 5 | 41 | 70 | 357 |
| sentimiento | 368/473 (78 %) | 332/409 (81 %) | 1 | 63 | 78 | 331 |
| relevante sí/no | 490/527 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 16 | 28 | 88 | 1 |
| MEDIA | 0 | 24 | 138 | 0 |
| BAJA | 0 | 9 | 144 | 16 |
| NINGUNA | 1 | 0 | 19 | 43 |

## Desde el inicio

Titulares comparados: 984. Corridas: 148 (preguntas 1769, fallos 785). Latencia mediana 113 ms, p90 233 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 371/984 (38 %) | 277/677 (41 %) | 10 | 297 | 330 | 347 |
| tema | 624/870 (72 %) | 588/778 (76 %) | 9 | 83 | 132 | 646 |
| sentimiento | 612/870 (70 %) | 533/728 (73 %) | 2 | 140 | 155 | 573 |
| relevante sí/no | 897/984 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 24 | 57 | 212 | 6 |
| MEDIA | 2 | 35 | 237 | 3 |
| BAJA | 0 | 18 | 236 | 21 |
| NINGUNA | 1 | 1 | 55 | 76 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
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
| 2027-01-01 | Servicios es el protagonista: sector llega a 2.4 millones de empleos, ¿qué rubro destacó? | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.97 / 1.00 / 0.80 |
| 2027-01-01 | Civa proyecta crecer 15% este 2027 y evalúa nuevas rutas pese al impacto de El Niño | MEDIA / Bolsa y empresas / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.67 / 0.97 / 0.59 |
| 2027-01-01 | Precio del dólar Perú y tipo de cambio hoy 01 de enero del 2027 | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.81 / 0.99 / 1.00 |
| 2027-01-01 | Argentina: dólar blue hoy a cuánto cotiza este viernes 01 de enero | MEDIA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.99 / 0.92 / 1.00 |
| 2027-01-01 | Hugo Perea, economista jefe para Perú del BBVA Research: “Anticipamos solo un ajuste del … | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.94 / 0.52 / 1.00 |
| 2027-01-01 | En su primera misa del 2027, el papa León XIV pide desarmar la tecnología y prevenir los … | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.89 / 1.00 / 1.00 |
| 2027-01-01 | Pistas regionales | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.96 / 1.00 / 1.00 |
