# Sombra de clasificación de noticias

Generado 2026-12-28 10:01 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 0. Corridas: 68 (preguntas 544, fallos 544). Latencia mediana - ms, p90 - ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | - | - | 0 | 0 | 0 | 0 |
| tema | - | - | 0 | 0 | 0 | 0 |
| sentimiento | - | - | 0 | 0 | 0 | 0 |
| relevante sí/no | - | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 0 | 0 | 0 | 0 |
| MEDIA | 0 | 0 | 0 | 0 |
| BAJA | 0 | 0 | 0 | 0 |
| NINGUNA | 0 | 0 | 0 | 0 |

## Desde el inicio

Titulares comparados: 457. Corridas: 108 (preguntas 1137, fallos 680). Latencia mediana 111 ms, p90 225 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 144/457 (32 %) | 108/317 (34 %) | 7 | 133 | 148 | 169 |
| tema | 260/397 (65 %) | 245/351 (70 %) | 4 | 42 | 62 | 289 |
| sentimiento | 244/397 (61 %) | 201/319 (63 %) | 1 | 77 | 77 | 242 |
| relevante sí/no | 407/457 (89 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 8 | 29 | 124 | 5 |
| MEDIA | 2 | 11 | 99 | 3 |
| BAJA | 0 | 9 | 92 | 5 |
| NINGUNA | 0 | 1 | 36 | 33 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
