# Sombra de clasificación de noticias

Generado 2027-01-01 05:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 490. Corridas: 66 (preguntas 835, fallos 345). Latencia mediana 114 ms, p90 240 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 214/490 (44 %) | 162/340 (48 %) | 3 | 147 | 171 | 169 |
| tema | 334/439 (76 %) | 316/397 (80 %) | 5 | 37 | 66 | 331 |
| sentimiento | 339/439 (77 %) | 306/380 (81 %) | 1 | 58 | 75 | 305 |
| relevante sí/no | 455/490 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 15 | 23 | 80 | 1 |
| MEDIA | 0 | 22 | 129 | 0 |
| BAJA | 0 | 9 | 136 | 15 |
| NINGUNA | 1 | 0 | 18 | 41 |

## Desde el inicio

Titulares comparados: 947. Corridas: 144 (preguntas 1732, fallos 785). Latencia mediana 113 ms, p90 232 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 358/947 (38 %) | 270/657 (41 %) | 10 | 280 | 319 | 338 |
| tema | 594/836 (71 %) | 561/748 (75 %) | 9 | 79 | 128 | 620 |
| sentimiento | 583/836 (70 %) | 507/699 (73 %) | 2 | 135 | 152 | 547 |
| relevante sí/no | 862/947 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 23 | 52 | 204 | 6 |
| MEDIA | 2 | 33 | 228 | 3 |
| BAJA | 0 | 18 | 228 | 20 |
| NINGUNA | 1 | 1 | 54 | 74 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2027-01-01 | CMP reporta que el dengue en médicos se duplicó en diciembre, alerta 4 casos graves y exi… | NINGUNA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.86 / 0.95 / 0.99 |
| 2027-01-01 | Minem aprueba Plan de Transmisión Eléctrica 2027-2036 con 17 proyectos vinculantes | ALTA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.91 / 1.00 / 0.91 |
| 2027-01-01 | La IA ampliará la automatización, pero las fábricas sin humanos aún están lejos: Siemens | BAJA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.93 / 0.85 / 1.00 |
| 2027-01-01 | Precio del dólar hoy en Perú, viernes 1 de enero: revisa el tipo de cambio en bancos y ca… | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.85 / 1.00 / 1.00 |
| 2027-01-01 | Precio del dólar en Perú del viernes 1 de enero: revisa el tipo de cambio | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.84 / 1.00 / 1.00 |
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
