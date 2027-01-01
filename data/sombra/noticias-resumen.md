# Sombra de clasificación de noticias

Generado 2027-01-01 02:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 485. Corridas: 66 (preguntas 838, fallos 353). Latencia mediana 113 ms, p90 234 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 213/485 (44 %) | 161/335 (48 %) | 3 | 147 | 166 | 169 |
| tema | 330/434 (76 %) | 312/392 (80 %) | 5 | 37 | 65 | 327 |
| sentimiento | 334/434 (77 %) | 301/375 (80 %) | 1 | 58 | 74 | 301 |
| relevante sí/no | 451/485 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 15 | 23 | 77 | 1 |
| MEDIA | 0 | 22 | 129 | 0 |
| BAJA | 0 | 9 | 135 | 15 |
| NINGUNA | 1 | 0 | 17 | 41 |

## Desde el inicio

Titulares comparados: 942. Corridas: 143 (preguntas 1727, fallos 785). Latencia mediana 112.5 ms, p90 230 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 357/942 (38 %) | 269/652 (41 %) | 10 | 280 | 314 | 338 |
| tema | 590/831 (71 %) | 557/743 (75 %) | 9 | 79 | 127 | 616 |
| sentimiento | 578/831 (70 %) | 502/694 (72 %) | 2 | 135 | 151 | 543 |
| relevante sí/no | 858/942 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 23 | 52 | 201 | 6 |
| MEDIA | 2 | 33 | 228 | 3 |
| BAJA | 0 | 18 | 227 | 20 |
| NINGUNA | 1 | 1 | 53 | 74 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2027-01-01 | Año Nuevo 2027: ¿qué centros comerciales de Lima abrirán el 1 de enero y cuáles serán sus… | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.74 / 0.60 / 0.99 |
| 2027-01-01 | Cementos Pacasmayo formaliza ante la SEC su salida de la Bolsa de Nueva York | ALTA / Bolsa y empresas / NEUTRO | MEDIA / Bolsa y empresas / NEUTRO | 0.61 / 1.00 / 1.00 |
| 2027-01-01 | “No es peligroso mientras lo sepamos”: Trump confirmó alerta de Israel por posibles ataqu… | ALTA / Mundo / NEGATIVO | NINGUNA / Mundo / NEUTRO | 0.68 / 1.00 / 1.00 |
| 2027-01-01 | Miguel Díaz-Canel cree que las "contradicciones" con EE. UU. podrían abordarse desde el "… | ALTA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.98 / 1.00 / 1.00 |
| 2027-01-01 | Minem niega que exceso de consumo eléctrico provoque apagones en Lima: Exige a Osinergmin… | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.98 / 1.00 / 0.99 |
| 2027-01-01 | BVL cerraría el 2026 con ganancias de hasta 14%, pero el fenómeno El Niño marcaría el des… | ALTA / Bolsa y empresas / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.84 / 0.97 / 0.78 |
| 2027-01-01 | Irán advierte que está "cargado y listo" para la guerra ante reportes de posibles nuevos … | ALTA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.61 / 1.00 / 0.95 |
| 2027-01-01 | Ositrán refuerza supervisión de climatización del aeropuerto Jorge Chávez por el FEN | BAJA / Economía y fiscal / NEUTRO | BAJA / Energía / NEUTRO | 0.92 / 0.86 / 1.00 |
| 2027-01-01 | Raúl Castro se pronuncia por primera vez tras el ataque: "Saldremos adelante y venceremos" | NINGUNA / - / - | BAJA / Mundo / NEUTRO | 0.77 / 1.00 / 1.00 |
| 2027-01-01 | SBS establece medidas excepcionales para el sistema de seguros ante fenómeno El Niño | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.86 / 0.99 / 0.99 |
| 2026-12-31 | Argentina anuncia "pasaporte de oro" para extranjeros: podrán adquirirlo desde los US$350… | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 0.97 / 0.99 |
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
