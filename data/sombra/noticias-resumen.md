# Sombra de clasificación de noticias

Generado 2026-12-31 20:01 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 448. Corridas: 66 (preguntas 825, fallos 377). Latencia mediana 113.5 ms, p90 228 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 196/448 (44 %) | 147/307 (48 %) | 3 | 138 | 152 | 155 |
| tema | 307/405 (76 %) | 290/365 (79 %) | 5 | 35 | 60 | 305 |
| sentimiento | 310/405 (77 %) | 280/351 (80 %) | 1 | 53 | 72 | 279 |
| relevante sí/no | 418/448 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 14 | 21 | 72 | 0 |
| MEDIA | 0 | 22 | 120 | 0 |
| BAJA | 0 | 9 | 125 | 14 |
| NINGUNA | 1 | 0 | 15 | 35 |

## Desde el inicio

Titulares comparados: 905. Corridas: 140 (preguntas 1690, fallos 785). Latencia mediana 113 ms, p90 225 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 340/905 (38 %) | 255/624 (41 %) | 10 | 271 | 300 | 324 |
| tema | 567/802 (71 %) | 535/716 (75 %) | 9 | 77 | 122 | 594 |
| sentimiento | 554/802 (69 %) | 481/670 (72 %) | 2 | 130 | 149 | 521 |
| relevante sí/no | 825/905 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 22 | 50 | 196 | 5 |
| MEDIA | 2 | 33 | 219 | 3 |
| BAJA | 0 | 18 | 217 | 19 |
| NINGUNA | 1 | 1 | 51 | 68 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-31 | Del escritorio a la voz: así cambiará el trabajo con IA en Perú según los expertos en tec… | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 0.88 / 1.00 |
| 2026-12-31 | Minem anuncia próximos cambios a Ley de Hidrocarburos para atraer inversiones | MEDIA / Energía / POSITIVO | MEDIA / Energía / NEUTRO | 0.56 / 0.97 / 0.91 |
| 2026-12-31 | Turismo por fin de año cae 15% debido al fenómeno de El Niño: el golpe es más fuerte en e… | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEGATIVO | 0.56 / 1.00 / 0.99 |
| 2026-12-31 | Indecopi alerta por retiro de diazepam y otros medicamentos por resultados críticos | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.82 / 0.83 / 1.00 |
| 2026-12-31 | ProInnóvate destina más de S/ 114 millones para financiar 1,708 proyectos de innovación | BAJA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / POSITIVO | 0.95 / 0.94 / 0.80 |
| 2026-12-31 | NIIF 18: la norma que transforma los estados financieros y pone a prueba los sistemas con… | MEDIA / Bolsa y empresas / NEUTRO | MEDIA / Economía y fiscal / NEUTRO | 0.75 / 0.83 / 0.99 |
| 2026-12-31 | Economía peruana 2027: crecer no será suficiente | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.86 / 1.00 / 0.79 |
| 2026-12-31 | Mineros inscritos en Reinfo ingresarán a periodo de adecuación en 2027 | MEDIA / Minería y metales / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.75 / 1.00 / 0.99 |
| 2026-12-31 | Buenaventura proyecta invertir US$46.9 millones en mina de oro La Zanja | MEDIA / Minería y metales / POSITIVO | BAJA / Minería y metales / NEUTRO | 0.53 / 1.00 / 0.74 |
| 2026-12-31 | Minem y Senace impulsarán la Ventanilla Única Digital del Sector Minería | MEDIA / Minería y metales / POSITIVO | BAJA / Minería y metales / NEUTRO | 0.92 / 1.00 / 0.88 |
| 2026-12-31 | Huaicos pueden dejar sin mercadería a los negocios: cómo prepararse ante el cierre de car… | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.77 / 0.97 / 0.52 |
| 2026-12-31 | ProInversión: US$ 2,000 millones respaldan cumplimiento de pagos a acreedores de Petroperú | ALTA / Energía / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.59 / 0.51 / 0.67 |
| 2026-12-31 | Shinno asegura que mineros ilegales ya no tendrán "protección" desde enero con nueva Ley … | MEDIA / Minería y metales / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.53 / 1.00 / 0.84 |
| 2026-12-31 | El aeropuerto Jorge Chávez elevará la tarifa de vuelos nacionales a USD 13,05 en 2027 y O… | MEDIA / Energía / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.89 / 0.99 / 0.99 |
| 2026-12-31 | Inversión en infraestructuras de transporte concesionadas superan los US$ 1,100 millones | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.95 / 1.00 / 0.70 |
| 2026-12-31 | Donald Trump anuncia un arancel del 15% a las importaciones de cobre | ALTA / Minería y metales / NEGATIVO | MEDIA / Minería y metales / NEUTRO | 0.55 / 0.64 / 0.81 |
| 2026-12-31 | Produce impulsó oportunidades, acceso a financiamiento y capacitación para mypes este año | BAJA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / POSITIVO | 0.97 / 0.52 / 0.62 |
| 2026-12-31 | Grupo Gloria anuncia la compra del 55% de Cemix Ecuador por US$13.5 millones | MEDIA / Bolsa y empresas / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.90 / 1.00 / 0.99 |
| 2026-12-31 | Desde mañana rige Ley MAPE: quien efectúe práctica minera ilegal será sujeto de denuncia | MEDIA / Minería y metales / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.85 / 1.00 / 0.97 |
| 2026-12-31 | Nativo con capital para planta de oro en Arequipa: recibe desembolso de Chancery Royalty | MEDIA / Minería y metales / POSITIVO | BAJA / Minería y metales / NEUTRO | 0.89 / 0.98 / 0.74 |
| 2026-12-31 | Perú: Minem anuncia próximos cambios a Ley de Hidrocarburos para atraer inversiones | ALTA / Energía / POSITIVO | MEDIA / Energía / NEUTRO | 0.50 / 0.96 / 0.83 |
| 2026-12-31 | Ministro de Energía y Minas descarta elevación de tarifas eléctricas y cargos adicionales | ALTA / Energía / POSITIVO | BAJA / Energía / NEUTRO | 0.90 / 0.99 / 0.82 |
| 2026-12-31 | Midis publica cronograma de pagos del Bono FEN de S/200 por Yape e Interbank: ¿quiénes co… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.93 / 1.00 / 0.99 |
| 2026-12-31 | UIT 2027: trabajadores con este nivel de ingresos no pagarán Impuesto a la Renta | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.94 / 1.00 / 0.97 |
| 2026-12-31 | Wall Street abre en rojo el último día de 2026, pero se encamina a cerrar año en positivo | ALTA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.80 / 0.94 / 0.98 |
