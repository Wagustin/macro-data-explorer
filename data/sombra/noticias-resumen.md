# Sombra de clasificación de noticias

Generado 2027-01-02 06:09 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 589. Corridas: 67 (preguntas 862, fallos 273). Latencia mediana 115 ms, p90 360 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 252/589 (43 %) | 190/396 (48 %) | 5 | 188 | 199 | 197 |
| tema | 414/535 (77 %) | 392/487 (80 %) | 5 | 43 | 77 | 410 |
| sentimiento | 415/535 (78 %) | 372/454 (82 %) | 1 | 80 | 89 | 365 |
| relevante sí/no | 549/589 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 16 | 39 | 99 | 1 |
| MEDIA | 0 | 25 | 150 | 0 |
| BAJA | 0 | 9 | 168 | 19 |
| NINGUNA | 1 | 0 | 19 | 43 |

## Desde el inicio

Titulares comparados: 1046. Corridas: 154 (preguntas 1831, fallos 785). Latencia mediana 114 ms, p90 266 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 396/1046 (38 %) | 298/713 (42 %) | 12 | 321 | 347 | 366 |
| tema | 674/932 (72 %) | 637/838 (76 %) | 9 | 85 | 139 | 699 |
| sentimiento | 659/932 (71 %) | 573/773 (74 %) | 2 | 157 | 166 | 607 |
| relevante sí/no | 956/1046 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 24 | 68 | 223 | 6 |
| MEDIA | 2 | 36 | 249 | 3 |
| BAJA | 0 | 18 | 260 | 24 |
| NINGUNA | 1 | 1 | 55 | 76 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2027-01-02 | EE. UU. e Israel atacan de nuevo a Irán, que responde con represalias en Oriente Medio | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEGATIVO | 0.79 / 1.00 / 0.64 |
| 2027-01-02 | Israel lanza una nueva oleada de ataques contra misiles y sistemas de defensa de Irán | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEUTRO | 0.58 / 1.00 / 0.97 |
| 2027-01-02 | Inflación anual cierra en 7.46%: transporte y alimentos impulsaron las alzas | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEGATIVO | 0.86 / 1.00 / 0.75 |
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
