# Sombra de clasificación de noticias

Generado 2026-12-31 23:01 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 473. Corridas: 66 (preguntas 842, fallos 369). Latencia mediana 113 ms, p90 228 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 210/473 (44 %) | 158/328 (48 %) | 3 | 142 | 163 | 165 |
| tema | 322/424 (76 %) | 304/382 (80 %) | 5 | 37 | 64 | 318 |
| sentimiento | 327/424 (77 %) | 294/366 (80 %) | 1 | 57 | 74 | 292 |
| relevante sí/no | 442/473 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 15 | 21 | 75 | 0 |
| MEDIA | 0 | 22 | 127 | 0 |
| BAJA | 0 | 9 | 132 | 15 |
| NINGUNA | 1 | 0 | 15 | 41 |

## Desde el inicio

Titulares comparados: 930. Corridas: 141 (preguntas 1715, fallos 785). Latencia mediana 112 ms, p90 225 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 354/930 (38 %) | 266/645 (41 %) | 10 | 275 | 311 | 334 |
| tema | 582/821 (71 %) | 549/733 (75 %) | 9 | 79 | 126 | 607 |
| sentimiento | 571/821 (70 %) | 495/685 (72 %) | 2 | 134 | 151 | 534 |
| relevante sí/no | 849/930 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 23 | 50 | 199 | 5 |
| MEDIA | 2 | 33 | 226 | 3 |
| BAJA | 0 | 18 | 224 | 20 |
| NINGUNA | 1 | 1 | 51 | 74 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-31 | Minem descarta que apagones en Lima respondan a un exceso de consumo y pide investigación | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.97 / 1.00 / 0.98 |
| 2026-12-31 | CCL: Perú debe acelerar 75 proyectos eléctricos por US$11.394 millones para fortalecer su… | ALTA / Energía / POSITIVO | BAJA / Energía / POSITIVO | 0.64 / 1.00 / 0.53 |
| 2026-12-31 | El TC decidirá en 2027 la libertad de Vladimiro Montesinos | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.86 / 0.85 / 0.99 |
| 2026-12-31 | SNMPE pide reforzar acciones de prevención para evitar problemas en el suministro de comb… | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.85 / 1.00 / 1.00 |
| 2026-12-31 | Trabajadores del Estado tendrán horario de 7:00 a 15:00 por El Niño: conoce las cinco med… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.94 / 0.99 / 0.99 |
| 2026-12-31 | Ministro de Trabajo explica qué trabajadores públicos estarán exceptuados del nuevo horar… | BAJA / Economía y fiscal / NEUTRO | BAJA / Energía / NEUTRO | 0.92 / 0.94 / 1.00 |
| 2026-12-31 | Dólar cierra el 2026 en S/ 3.484 tras avance del precio del cobre | ALTA / Dólar y BCRP / POSITIVO | ALTA / Dólar y BCRP / NEUTRO | 0.54 / 1.00 / 0.73 |
| 2026-12-31 | CNT se reunirá el 8 de enero para evaluar medidas con el sector privado ante el mayor con… | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.94 / 1.00 / 1.00 |
| 2026-12-31 | Nuevo hospital de Azángaro demandará más de S/321,5 millones mediante Obras por Impuestos | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 1.00 / 0.97 |
| 2026-12-31 | Ministro Juan Sheput explica las nuevas medidas laborales frente al fenómeno El Niño y la… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Energía / NEUTRO | 0.93 / 0.55 / 0.99 |
| 2026-12-31 | Wall Street cierra el 2026 en positivo en un año marcado por la guerra y la IA | ALTA / Mundo / POSITIVO | BAJA / Bolsa y empresas / NEUTRO | 0.94 / 0.98 / 0.99 |
| 2026-12-31 | Fenómeno El Niño rompe las marcas conocidas: Calentamiento del mar peruano ya llega a 250… | MEDIA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.82 / 0.93 / 0.85 |
| 2026-12-31 | Bolsa de Valores de Lima cerraría 2026 con ganancias de hasta 14% | ALTA / Bolsa y empresas / POSITIVO | BAJA / Bolsa y empresas / POSITIVO | 0.81 / 1.00 / 0.97 |
| 2026-12-31 | Johnny Rockets y ¿un adiós que demuestra que “sobrevivir 10 años no es lo mismo que afian… | BAJA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.74 / 0.99 / 0.78 |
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
