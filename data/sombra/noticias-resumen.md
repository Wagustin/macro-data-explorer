# Sombra de clasificación de noticias

Generado 2026-12-29 23:32 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 60. Corridas: 65 (preguntas 572, fallos 512). Latencia mediana 113 ms, p90 138 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 25/60 (42 %) | 20/39 (51 %) | 1 | 20 | 19 | 20 |
| tema | 52/58 (90 %) | 49/54 (91 %) | 0 | 4 | 6 | 48 |
| sentimiento | 47/58 (81 %) | 39/49 (80 %) | 0 | 9 | 6 | 43 |
| relevante sí/no | 57/60 (95 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 2 | 3 | 12 | 0 |
| MEDIA | 0 | 4 | 15 | 0 |
| BAJA | 0 | 2 | 19 | 1 |
| NINGUNA | 0 | 0 | 2 | 0 |

## Desde el inicio

Titulares comparados: 517. Corridas: 122 (preguntas 1301, fallos 784). Latencia mediana 112 ms, p90 221 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 169/517 (33 %) | 128/356 (36 %) | 8 | 153 | 167 | 189 |
| tema | 312/455 (69 %) | 294/405 (73 %) | 4 | 46 | 68 | 337 |
| sentimiento | 291/455 (64 %) | 240/368 (65 %) | 1 | 86 | 83 | 285 |
| relevante sí/no | 464/517 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 10 | 32 | 136 | 5 |
| MEDIA | 2 | 15 | 114 | 3 |
| BAJA | 0 | 11 | 111 | 6 |
| NINGUNA | 0 | 1 | 38 | 33 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-29 | ¿Cuál es la cotización del dólar hoy martes 29 de diciembre del 2026? | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.76 / 1.00 / 1.00 |
| 2026-12-29 | Bolsa de Valores de Lima presenta ganancias mientras Wall Street incia con índices mixtos | ALTA / Bolsa y empresas / POSITIVO | BAJA / Bolsa y empresas / POSITIVO | 0.93 / 1.00 / 0.99 |
| 2026-12-29 | Petro-Perú anuncia fortalecimiento en el abastecimiento de combustible en Ucayali | MEDIA / Energía / POSITIVO | BAJA / Energía / NEUTRO | 0.90 / 0.99 / 0.98 |
| 2026-12-29 | MTPE suscribe más de 40 convenios para ampliar oportunidades de empleo formal | BAJA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / POSITIVO | 0.94 / 0.99 / 0.83 |
| 2026-12-29 | Viceministro de Electricidad afirma que sobrecosto que pagarán hogares "será insignifican… | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.98 / 0.98 / 0.96 |
| 2026-12-29 | COES cuestiona emergencia de todo el sistema eléctrico: "Existe un problema en algunas em… | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.95 / 1.00 / 0.99 |
| 2026-12-29 | Estos fueron los drones por los que EE.UU. atacó a Cuba | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.69 / 1.00 / 1.00 |
| 2026-12-29 | Perú elige a empresa de Elon Musk para llevar internet a colegios y centros de salud por … | ALTA / Bolsa y empresas / POSITIVO | MEDIA / Economía y fiscal / NEUTRO | 0.61 / 0.85 / 0.92 |
| 2026-12-29 | Putin expresa su respaldo a Cuba tras los ataques militares de EE.UU. contra la isla | MEDIA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.97 / 1.00 / 1.00 |
| 2026-12-29 | Keiko Fujimori ofreció una conferencia de prensa desde el COEN sobre acciones frente al F… | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.87 / 0.98 / 1.00 |
| 2026-12-29 | Ponen en marcha plan de acción que hará realidad el gas natural en hogares de Huancavelica | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.97 / 1.00 / 0.65 |
| 2026-12-29 | MEF aprobó operación de endeudamiento por US$77 millones con el Banco Internacional de Re… | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.61 / 1.00 / 0.99 |
| 2026-12-29 | Wall Street abre en terreno mixto, casi plano, y el Dow Jones baja UN leve 0,01% | ALTA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.99 / 0.99 / 1.00 |
| 2026-12-29 | Presidente del COES descarta racionamiento eléctrico pese a declaratoria de emergencia: "… | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.97 / 1.00 / 0.55 |
| 2026-12-29 | Gobierno aprueba préstamo de US$ 77 millones del Banco Mundial para invertir en corredor … | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.88 / 1.00 / 0.70 |
| 2026-12-29 | El Ají Seco, la cadena peruana que conquistó Chile, ahora apuesta por el café y evalúa su… | BAJA / Bolsa y empresas / NEUTRO | MEDIA / Bolsa y empresas / NEUTRO | 0.61 / 1.00 / 0.65 |
| 2026-12-29 | Construcción en Perú cerrará 2026 con expansión mayor a 9%, su mejor resultado en 14 años | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.91 / 1.00 / 1.00 |
| 2026-12-29 | Reforma previsional: ¿Qué hay que tener en cuenta para estar en una AFP o en la ONP? | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.86 / 1.00 / 1.00 |
| 2026-12-29 | Perupetro aprobó 4 nuevos contratos y 6 convenios de evaluación técnica en 2026 | ALTA / Energía / POSITIVO | BAJA / Energía / NEUTRO | 0.84 / 0.97 / 0.98 |
| 2026-12-29 | Seis proyectos por US$1.509 millones quedaron sin adjudicar en 2026 y comprometen inversi… | ALTA / Economía y fiscal / NEGATIVO | MEDIA / Economía y fiscal / NEGATIVO | 0.61 / 0.99 / 0.99 |
| 2026-12-29 | Minem: costos operativos de empresas eléctricas no serán trasladados a usuarios | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.93 / 0.99 / 0.96 |
| 2026-12-29 | Construcción crecería a menor ritmo en el 2027: ¿qué riesgos advierte Capeco ante el fenó… | MEDIA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.69 / 1.00 / 0.97 |
| 2026-12-29 | Se reglamenta la generación distribuida para usuarios del sistema eléctrico: ¿Qué signifi… | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.72 / 1.00 / 1.00 |
| 2026-12-29 | La IA seguirá impulsando las ganancias globales en 2027, aunque otros sectores cobrarían … | ALTA / Mundo / POSITIVO | BAJA / Bolsa y empresas / NEUTRO | 0.74 / 0.53 / 0.99 |
| 2026-12-29 | Keiko Fujimori descarta aumento de tarifas eléctricas tras declaratoria de emergencia | ALTA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.88 / 0.87 / 0.84 |
