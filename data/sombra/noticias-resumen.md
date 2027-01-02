# Sombra de clasificación de noticias

Generado 2027-01-02 02:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 574. Corridas: 66 (preguntas 855, fallos 281). Latencia mediana 114.5 ms, p90 367 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 247/574 (43 %) | 185/389 (48 %) | 4 | 181 | 196 | 193 |
| tema | 399/520 (77 %) | 377/472 (80 %) | 5 | 43 | 77 | 395 |
| sentimiento | 402/520 (77 %) | 361/442 (82 %) | 1 | 77 | 87 | 355 |
| relevante sí/no | 535/574 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 16 | 34 | 95 | 1 |
| MEDIA | 0 | 25 | 150 | 0 |
| BAJA | 0 | 9 | 163 | 18 |
| NINGUNA | 1 | 0 | 19 | 43 |

## Desde el inicio

Titulares comparados: 1031. Corridas: 152 (preguntas 1816, fallos 785). Latencia mediana 114 ms, p90 266 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 391/1031 (38 %) | 293/706 (42 %) | 11 | 314 | 344 | 362 |
| tema | 659/917 (72 %) | 622/823 (76 %) | 9 | 85 | 139 | 684 |
| sentimiento | 646/917 (70 %) | 562/761 (74 %) | 2 | 154 | 164 | 597 |
| relevante sí/no | 942/1031 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 24 | 63 | 219 | 6 |
| MEDIA | 2 | 36 | 249 | 3 |
| BAJA | 0 | 18 | 255 | 23 |
| NINGUNA | 1 | 1 | 55 | 76 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2027-01-02 | EE. UU. e Israel lanzan nuevos ataques a gran escala contra Irán | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEUTRO | 0.59 / 1.00 / 0.52 |
| 2027-01-02 | Israel informa de una operación conjunta contra Irán para frenar su programa nuclear | ALTA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.70 / 0.99 / 0.99 |
| 2027-01-02 | Ventas del comercio minorista en Perú crecieron 10,5% en 2026 y superaron los S/ 58.000 m… | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.74 / 1.00 / 0.98 |
| 2027-01-02 | Estados Unidos e Israel lanzan nuevos ataques aéreos contra Irán | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEUTRO | 0.58 / 1.00 / 0.70 |
| 2027-01-02 | Trump confirmó ataques con drones, cazas y misiles contra Irán | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEUTRO | 0.68 / 1.00 / 0.56 |
| 2027-01-02 | Perú tardaría hasta 2031 en recuperar la llegada de turistas extranjeros previa a la pand… | BAJA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEGATIVO | 0.82 / 1.00 / 0.92 |
| 2027-01-02 | Israel cancela actividades no esenciales el sábado por los lanzamientos de misiles iraníes | MEDIA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.87 / 1.00 / 1.00 |
| 2027-01-02 | Irán anunció el inicio de una respuesta “contundente y decisiva” a ataques de EE. UU. e I… | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEUTRO | 0.84 / 1.00 / 0.75 |
| 2027-01-02 | Estados Unidos lanzó ‘La madre de todas las bombas’ en nuevo ataque contra Irán, según me… | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEUTRO | 0.41 / 1.00 / 0.84 |
| 2027-01-02 | Puerto de Chancay debe impulsar las exportaciones manufactureras hacia Asia | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.67 / 0.99 / 0.77 |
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
