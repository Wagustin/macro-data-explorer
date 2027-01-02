# Sombra de clasificación de noticias

Generado 2027-01-02 12:01 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 599. Corridas: 66 (preguntas 858, fallos 259). Latencia mediana 115 ms, p90 612 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 256/599 (43 %) | 191/400 (48 %) | 5 | 194 | 202 | 198 |
| tema | 422/545 (77 %) | 399/495 (81 %) | 5 | 45 | 80 | 415 |
| sentimiento | 425/545 (78 %) | 381/463 (82 %) | 1 | 81 | 89 | 374 |
| relevante sí/no | 557/599 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 16 | 39 | 101 | 1 |
| MEDIA | 0 | 26 | 151 | 0 |
| BAJA | 0 | 10 | 171 | 21 |
| NINGUNA | 1 | 0 | 19 | 43 |

## Desde el inicio

Titulares comparados: 1056. Corridas: 155 (preguntas 1843, fallos 787). Latencia mediana 114 ms, p90 271 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 400/1056 (38 %) | 299/717 (42 %) | 12 | 327 | 350 | 367 |
| tema | 682/942 (72 %) | 644/846 (76 %) | 9 | 87 | 142 | 704 |
| sentimiento | 669/942 (71 %) | 582/782 (74 %) | 2 | 158 | 166 | 616 |
| relevante sí/no | 964/1056 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 24 | 68 | 225 | 6 |
| MEDIA | 2 | 37 | 250 | 3 |
| BAJA | 0 | 19 | 263 | 26 |
| NINGUNA | 1 | 1 | 55 | 76 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2027-01-02 | Precio del dólar hoy en Perú, sábado 2 de enero: revisa el tipo de cambio en bancos y cas… | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.85 / 1.00 / 1.00 |
| 2027-01-02 | Inmobiliaria chilena invertiría hasta US$ 250 millones en Lima con cinco proyectos multif… | MEDIA / Bolsa y empresas / POSITIVO | BAJA / Bolsa y empresas / POSITIVO | 0.53 / 0.88 / 0.95 |
| 2027-01-02 | Backus frente a empresario: la disputa por Oktoberfest que llegó a Indecopi, ¿quién ganó? | BAJA / Bolsa y empresas / NEUTRO | NINGUNA / Bolsa y empresas / NEUTRO | 0.57 / 0.99 / 1.00 |
| 2027-01-02 | Empresas refuerzan sus sistemas de agua ante El Niño: ¿cuánto invierten? | BAJA / Energía / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.66 / 0.76 / 0.99 |
| 2027-01-02 | Texfina redobla apuesta por el Callao: el plan para ganar capacidad en planta de tejido | BAJA / Bolsa y empresas / NEUTRO | MEDIA / Bolsa y empresas / NEUTRO | 0.84 / 0.99 / 0.64 |
| 2027-01-02 | Jeanette Alonzo marca distancia sobre el papel de Rafael López Aliaga: “Yo soy la que va … | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.99 / 0.93 / 1.00 |
| 2027-01-02 | Cooperativas agrarias: nuevo cálculo del drawback abre oportunidades para pequeños agroex… | MEDIA / Minería y metales / POSITIVO | MEDIA / Economía y fiscal / POSITIVO | 0.59 / 1.00 / 0.96 |
| 2027-01-02 | Al menos 58 muertos, entre ellos nueve menores, en ataques de EE.UU. e Israel contra Irán | ALTA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.50 / 1.00 / 0.97 |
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
