# Sombra de clasificación de noticias

Generado 2027-01-02 19:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 648. Corridas: 66 (preguntas 886, fallos 238). Latencia mediana 116 ms, p90 953 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 275/648 (42 %) | 205/431 (48 %) | 9 | 208 | 216 | 215 |
| tema | 461/593 (78 %) | 437/538 (81 %) | 5 | 50 | 83 | 455 |
| sentimiento | 457/593 (77 %) | 408/501 (81 %) | 1 | 91 | 97 | 404 |
| relevante sí/no | 604/648 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 17 | 47 | 114 | 2 |
| MEDIA | 0 | 27 | 158 | 0 |
| BAJA | 0 | 10 | 187 | 22 |
| NINGUNA | 1 | 0 | 19 | 44 |

## Desde el inicio

Titulares comparados: 1105. Corridas: 158 (preguntas 1895, fallos 790). Latencia mediana 115 ms, p90 312 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 419/1105 (38 %) | 313/748 (42 %) | 16 | 341 | 364 | 384 |
| tema | 721/990 (73 %) | 682/889 (77 %) | 9 | 92 | 145 | 744 |
| sentimiento | 701/990 (71 %) | 609/820 (74 %) | 2 | 168 | 174 | 646 |
| relevante sí/no | 1011/1105 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 25 | 76 | 238 | 7 |
| MEDIA | 2 | 38 | 257 | 3 |
| BAJA | 0 | 19 | 279 | 27 |
| NINGUNA | 1 | 1 | 55 | 77 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2027-01-02 | Mojtaba Jameneí, líder supremo iraní, ordena que no cese el fuego contra EE.UU. e Israel,… | ALTA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.70 / 1.00 / 0.93 |
| 2027-01-02 | MEF proyecta brecha de S/20.945 millones para financiar el gasto público en 2028 y advier… | ALTA / Economía y fiscal / NEGATIVO | MEDIA / Economía y fiscal / NEUTRO | 0.58 / 1.00 / 0.64 |
| 2027-01-02 | Arabia Saudita afirma que la refinería de Ras Tanura fue atacada por Irán | ALTA / Energía / NEGATIVO | MEDIA / Mundo / NEUTRO | 0.95 / 0.53 / 0.96 |
| 2027-01-02 | Irán afirma haber atacado ocho buques en el golfo Pérsico y el de Omán | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEUTRO | 0.77 / 1.00 / 0.83 |
| 2027-01-02 | Perú inicia 2027 con cuotas pesqueras por más de 605,000 toneladas para ocho recursos | ALTA / Energía / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.77 / 0.99 / 0.53 |
| 2027-01-02 | Donald Trump asegura que el líder supremo iraní ha muerto a raíz de los ataques de EE.UU.… | ALTA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.47 / 1.00 / 0.78 |
| 2027-01-02 | Tres datos a tomar en cuenta antes de invertir en bolsa este 2027 | MEDIA / Bolsa y empresas / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.94 / 0.99 / 1.00 |
| 2027-01-02 | El pollo a la brasa sí terminó subiendo de precio, confirma el reporte de inflación del I… | MEDIA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 0.85 |
| 2027-01-02 | Trump afirma que el líder supremo de Irán, Mojtaba Khamenei, murió en un ataque aéreo | ALTA / Mundo / NEGATIVO | NINGUNA / Mundo / NEUTRO | 0.42 / 1.00 / 0.96 |
| 2027-01-02 | Suspenden servicio ferroviario entre Machu Picchu e Hidroeléctrica tras desborde del río … | BAJA / Mundo / NEUTRO | BAJA / Energía / NEGATIVO | 0.79 / 0.67 / 0.61 |
| 2027-01-02 | Waldo Mendoza: proyectos mineros y agrícolas pueden impulsar economía en próximos años | ALTA / Minería y metales / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.96 / 0.99 / 0.73 |
| 2027-01-02 | Economía peruana crecería 3% en 2027, pero avance se reduciría a 1,8% en el primer semest… | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.83 / 1.00 / 0.99 |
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
