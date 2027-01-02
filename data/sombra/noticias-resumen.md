# Sombra de clasificación de noticias

Generado 2027-01-02 05:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 585. Corridas: 66 (preguntas 858, fallos 273). Latencia mediana 114 ms, p90 360 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 251/585 (43 %) | 189/394 (48 %) | 5 | 186 | 198 | 196 |
| tema | 410/531 (77 %) | 388/483 (80 %) | 5 | 43 | 77 | 406 |
| sentimiento | 413/531 (78 %) | 371/452 (82 %) | 1 | 78 | 89 | 363 |
| relevante sí/no | 545/585 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 16 | 37 | 98 | 1 |
| MEDIA | 0 | 25 | 150 | 0 |
| BAJA | 0 | 9 | 167 | 19 |
| NINGUNA | 1 | 0 | 19 | 43 |

## Desde el inicio

Titulares comparados: 1042. Corridas: 153 (preguntas 1827, fallos 785). Latencia mediana 114 ms, p90 266 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 395/1042 (38 %) | 297/711 (42 %) | 12 | 319 | 346 | 365 |
| tema | 670/928 (72 %) | 633/834 (76 %) | 9 | 85 | 139 | 695 |
| sentimiento | 657/928 (71 %) | 572/771 (74 %) | 2 | 155 | 166 | 605 |
| relevante sí/no | 952/1042 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 24 | 66 | 222 | 6 |
| MEDIA | 2 | 36 | 249 | 3 |
| BAJA | 0 | 18 | 259 | 24 |
| NINGUNA | 1 | 1 | 55 | 76 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2027-01-02 | EE. UU. e Israel lanzan nuevo ataque contra Irán, que anuncia respuesta "contundente y de… | ALTA / Mundo / NEUTRO | MEDIA / Mundo / NEUTRO | 0.70 / 1.00 / 0.53 |
| 2027-01-02 | Un representante de Mojtaba Jameneí en Consejo de Seguridad iraní muere en ataques de EE.… | ALTA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.55 / 1.00 / 1.00 |
| 2027-01-02 | Israelíes amanecen en los refugios, nueve meses después de la última ofensiva contra Irán | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.58 / 1.00 / 1.00 |
| 2027-01-02 | Irán lanzó primera oleada de ataques con misiles y drones contra objetivos de EE. UU. e I… | ALTA / Mundo / NEUTRO | MEDIA / Mundo / NEUTRO | 0.56 / 1.00 / 0.94 |
| 2027-01-02 | Irán dice que destruyó la sede del Ministerio de Defensa israelí y atacó bases de EE. UU.… | ALTA / Mundo / NEUTRO | MEDIA / Mundo / NEUTRO | 0.43 / 1.00 / 0.86 |
| 2027-01-02 | Precio del dólar en Perú del sábado 2 de enero: conoce cuál es el tipo de cambio | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.78 / 1.00 / 1.00 |
| 2027-01-02 | Media Luna Roja dice que ataques de EE. UU. e Israel alcanzan 27 provincias iraníes y dej… | ALTA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.81 / 1.00 / 0.99 |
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
