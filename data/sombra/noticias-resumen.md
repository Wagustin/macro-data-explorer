# Sombra de clasificación de noticias

Generado 2027-01-02 13:41 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 607. Corridas: 66 (preguntas 861, fallos 254). Latencia mediana 115 ms, p90 819 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 259/607 (43 %) | 193/405 (48 %) | 6 | 196 | 205 | 200 |
| tema | 429/553 (78 %) | 406/502 (81 %) | 5 | 46 | 80 | 422 |
| sentimiento | 431/553 (78 %) | 387/471 (82 %) | 1 | 81 | 91 | 380 |
| relevante sí/no | 565/607 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 16 | 40 | 104 | 1 |
| MEDIA | 0 | 27 | 152 | 0 |
| BAJA | 0 | 10 | 173 | 21 |
| NINGUNA | 1 | 0 | 19 | 43 |

## Desde el inicio

Titulares comparados: 1064. Corridas: 156 (preguntas 1854, fallos 790). Latencia mediana 114 ms, p90 278 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 403/1064 (38 %) | 301/722 (42 %) | 13 | 329 | 353 | 369 |
| tema | 689/950 (73 %) | 651/853 (76 %) | 9 | 88 | 142 | 711 |
| sentimiento | 675/950 (71 %) | 588/790 (74 %) | 2 | 158 | 168 | 622 |
| relevante sí/no | 972/1064 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 24 | 69 | 228 | 6 |
| MEDIA | 2 | 38 | 251 | 3 |
| BAJA | 0 | 19 | 265 | 26 |
| NINGUNA | 1 | 1 | 55 | 76 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2027-01-02 | Chavimochic, una oportunidad para el Perú | MEDIA / Economía y fiscal / POSITIVO | BAJA / Energía / POSITIVO | 0.52 / 0.55 / 0.90 |
| 2027-01-02 | ¿Cuánto crecerá la economía peruana en el quinquenio? Miremos más allá de los próximos 12… | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.94 / 1.00 / 1.00 |
| 2027-01-02 | Irán responde con ataques en todo el Golfo tras una nueva ola de bombardeos de EE.UU. e I… | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEUTRO | 0.93 / 1.00 / 0.87 |
| 2027-01-02 | Inversión pública: OCDE identifica margen de mejora de hasta 40% en su eficiencia | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 0.99 / 1.00 |
| 2027-01-02 | Al menos 97 muertos en los ataques de EE.UU. e Israel contra Irán, según el balance ofici… | ALTA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.73 / 1.00 / 0.98 |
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
