# Sombra de clasificación de noticias

Generado 2027-01-02 16:32 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 631. Corridas: 66 (preguntas 877, fallos 246). Latencia mediana 116 ms, p90 956 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 269/631 (43 %) | 202/423 (48 %) | 7 | 201 | 212 | 211 |
| tema | 448/576 (78 %) | 424/523 (81 %) | 5 | 48 | 83 | 440 |
| sentimiento | 448/576 (78 %) | 402/490 (82 %) | 1 | 85 | 94 | 396 |
| relevante sí/no | 588/631 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 16 | 44 | 109 | 1 |
| MEDIA | 0 | 27 | 156 | 0 |
| BAJA | 0 | 10 | 182 | 22 |
| NINGUNA | 1 | 0 | 19 | 44 |

## Desde el inicio

Titulares comparados: 1088. Corridas: 157 (preguntas 1878, fallos 790). Latencia mediana 114.5 ms, p90 313 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 413/1088 (38 %) | 310/740 (42 %) | 14 | 334 | 360 | 380 |
| tema | 708/973 (73 %) | 669/874 (77 %) | 9 | 90 | 145 | 729 |
| sentimiento | 692/973 (71 %) | 603/809 (75 %) | 2 | 162 | 171 | 638 |
| relevante sí/no | 995/1088 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 24 | 73 | 233 | 6 |
| MEDIA | 2 | 38 | 255 | 3 |
| BAJA | 0 | 19 | 274 | 27 |
| NINGUNA | 1 | 1 | 55 | 77 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2027-01-02 | Nuevo valor de la UIT en 2027 sirve de parámetro para considerar a una empresa como mype | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.96 / 0.79 / 1.00 |
| 2027-01-02 | Hambre cero al 2040, la ambiciosa apuesta de la minería formal | BAJA / Minería y metales / POSITIVO | BAJA / Minería y metales / NEUTRO | 0.97 / 0.99 / 0.86 |
| 2027-01-02 | Inflación en Perú cerró el 2026 en 7,46%, su nivel más alto desde mayo de 2023: ¿qué fact… | ALTA / Economía y fiscal / NEGATIVO | MEDIA / Economía y fiscal / NEGATIVO | 0.56 / 1.00 / 0.93 |
| 2027-01-02 | Guerra en Medio Oriente: EE.UU. vuelve a atacar a Irán y Teherán responde con represalias… | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEGATIVO | 0.84 / 1.00 / 0.79 |
| 2027-01-02 | Guerra en Medio Oriente: ¿cómo podría afectar al Perú la ofensiva de EE.UU. e Israel cont… | ALTA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.63 / 0.99 / 1.00 |
| 2027-01-02 | Retiro de AFP en 2027: Tres bancadas ya presionan a la Comisión de Economía para aprobar … | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.58 / 1.00 / 0.98 |
| 2027-01-02 | Inflación en 2026 subió más por alza de pasajes del transporte público, costo de taxis y … | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.94 / 1.00 / 0.79 |
| 2027-01-02 | El tráfico marítimo en el estrecho de Ormuz se vuelve a interrumpir al reavivarse el ries… | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEGATIVO | 0.96 / 0.84 / 0.79 |
| 2027-01-02 | Trump defiende los nuevos ataques contra Irán y arremete contra los demócratas | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEUTRO | 0.51 / 1.00 / 0.92 |
| 2027-01-02 | Minem aprueba nuevo plan estratégico para orientar su gestión hasta el 2030 | BAJA / Energía / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.95 / 0.98 / 1.00 |
| 2027-01-02 | Director de la CIA asegura que Irán estaba desarrollando misiles cargados con carfentanilo | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.91 / 1.00 / 1.00 |
| 2027-01-02 | Estados Unidos lanza su bomba no nuclear más potente en el marco de la escalada del confl… | ALTA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.49 / 0.99 / 0.95 |
| 2027-01-02 | PCM autoriza poner demanda contra la Ley de la homologación del incentivo del CAFAE, a pe… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.86 / 1.00 / 0.99 |
| 2027-01-02 | Mincetur presenta guía para llevar los servicios de las mipymes al mundo | BAJA / Economía y fiscal / NEUTRO | BAJA / Bolsa y empresas / POSITIVO | 0.95 / 0.60 / 0.79 |
| 2027-01-02 | El Niño: SBS flexibiliza el pago de seguros y permite adelantar indemnizaciones por daños | MEDIA / Dólar y BCRP / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.83 / 1.00 / 0.97 |
| 2027-01-02 | Presupuesto 2026: ¿cuánto dinero para obras se dejó de invertir y quiénes gastaron menos? | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.96 / 1.00 / 1.00 |
| 2027-01-02 | Remediación ambiental entra en discusión del Congreso: dos proyectos buscan “destrabar” f… | MEDIA / Minería y metales / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 0.84 / 1.00 |
| 2027-01-02 | Chavimochic, una oportunidad para el Perú | MEDIA / Economía y fiscal / POSITIVO | BAJA / Energía / POSITIVO | 0.52 / 0.55 / 0.90 |
| 2027-01-02 | ¿Cuánto crecerá la economía peruana en el quinquenio? Miremos más allá de los próximos 12… | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.94 / 1.00 / 1.00 |
| 2027-01-02 | Irán responde con ataques en todo el Golfo tras una nueva ola de bombardeos de EE.UU. e I… | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEUTRO | 0.93 / 1.00 / 0.87 |
| 2027-01-02 | Inversión pública: OCDE identifica margen de mejora de hasta 40% en su eficiencia | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 0.99 / 1.00 |
| 2027-01-02 | Al menos 97 muertos en los ataques de EE.UU. e Israel contra Irán, según el balance ofici… | ALTA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.73 / 1.00 / 0.98 |
| 2027-01-02 | Precio del dólar hoy en Perú, sábado 2 de enero: revisa el tipo de cambio en bancos y cas… | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.85 / 1.00 / 1.00 |
| 2027-01-02 | Inmobiliaria chilena invertiría hasta US$ 250 millones en Lima con cinco proyectos multif… | MEDIA / Bolsa y empresas / POSITIVO | BAJA / Bolsa y empresas / POSITIVO | 0.53 / 0.88 / 0.95 |
| 2027-01-02 | Backus frente a empresario: la disputa por Oktoberfest que llegó a Indecopi, ¿quién ganó? | BAJA / Bolsa y empresas / NEUTRO | NINGUNA / Bolsa y empresas / NEUTRO | 0.57 / 0.99 / 1.00 |
