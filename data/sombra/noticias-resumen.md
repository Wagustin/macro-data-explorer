# Sombra de clasificación de noticias

Generado 2026-12-31 02:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 318. Corridas: 66 (preguntas 742, fallos 424). Latencia mediana 114 ms, p90 217 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 135/318 (42 %) | 101/213 (47 %) | 2 | 103 | 107 | 106 |
| tema | 216/289 (75 %) | 206/263 (78 %) | 3 | 23 | 42 | 221 |
| sentimiento | 225/289 (78 %) | 204/253 (81 %) | 1 | 35 | 49 | 204 |
| relevante sí/no | 292/318 (92 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 9 | 16 | 54 | 0 |
| MEDIA | 0 | 18 | 82 | 0 |
| BAJA | 0 | 5 | 87 | 12 |
| NINGUNA | 1 | 0 | 13 | 21 |

## Desde el inicio

Titulares comparados: 775. Corridas: 134 (preguntas 1559, fallos 784). Latencia mediana 114 ms, p90 221 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 279/775 (36 %) | 209/530 (39 %) | 9 | 236 | 255 | 275 |
| tema | 476/686 (69 %) | 451/614 (73 %) | 7 | 65 | 104 | 510 |
| sentimiento | 469/686 (68 %) | 405/572 (71 %) | 2 | 112 | 126 | 446 |
| relevante sí/no | 699/775 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 17 | 45 | 178 | 5 |
| MEDIA | 2 | 29 | 181 | 3 |
| BAJA | 0 | 14 | 179 | 17 |
| NINGUNA | 1 | 1 | 49 | 54 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-31 | Bolsas asiáticas caen en la última jornada del año ante señales de una Fed más restrictiva | ALTA / Mundo / NEGATIVO | BAJA / Bolsa y empresas / NEGATIVO | 0.83 / 0.99 / 0.64 |
| 2026-12-31 | Glencore invierte en PPX y retomará el 9.99% en minera que impulsa proyecto en Perú | ALTA / Minería y metales / POSITIVO | MEDIA / Minería y metales / NEUTRO | 0.94 / 0.86 / 0.81 |
| 2026-12-31 | Servir y ONP culminan programa de prácticas para jóvenes 2026 | BAJA / Economía y fiscal / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.84 / 0.84 / 1.00 |
| 2026-12-31 | Agrobanco obtiene por primera vez certificación Great Place to Work | BAJA / Economía y fiscal / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.83 / 1.00 / 0.99 |
| 2026-12-30 | Andino Global presenta solicitud para listar sus acciones en la Bolsa de Valores de Lima | ALTA / Bolsa y empresas / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.93 / 1.00 / 0.82 |
| 2026-12-30 | Volodímir Zelenski aseguró que Rusia lanzó misiles norcoreanos contra Ucrania este miérco… | ALTA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.92 / 1.00 / 1.00 |
| 2026-12-30 | Bono Preventivo FEN de S/ 200: MEF habilitó recursos para más de 1.3 millones de personas | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.83 / 1.00 / 0.94 |
| 2026-12-30 | El 64,9% de los hogares tuvo servicio de Internet en el tercer trimestre de 2026 | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 1.00 / 0.93 / 0.97 |
| 2026-12-30 | Moody’s Local advierte que El Niño extraordinario podría recortar hasta 45% la producción… | ALTA / Minería y metales / NEGATIVO | MEDIA / Economía y fiscal / NEGATIVO | 0.83 / 0.99 / 0.99 |
| 2026-12-30 | El dólar retrocede por debajo de los S/3,50 y el sol destaca entre las monedas de la regi… | ALTA / Dólar y BCRP / NEUTRO | ALTA / Dólar y BCRP / POSITIVO | 0.97 / 0.96 / 0.90 |
| 2026-12-30 | Ministro de Trabajo presenta balance en base a diálogo, alianzas y respaldo a trabajadores | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.96 / 0.97 / 1.00 |
| 2026-12-30 | Perú no superará cifra de turistas internacionales prepandemia, según el IPE: las razones | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEGATIVO | 0.91 / 1.00 / 0.53 |
| 2026-12-30 | Producción de cobre de Codelco cae 21% y exige acelerar el ritmo en diciembre para cumpli… | ALTA / Minería y metales / NEGATIVO | BAJA / Minería y metales / NEGATIVO | 0.66 / 1.00 / 0.93 |
| 2026-12-30 | Trump envía una carta al Congreso para notificar el ataque a Cuba del pasado lunes | ALTA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.56 / 1.00 / 1.00 |
| 2026-12-30 | Tumbes: Minsa cierra el banco de sangre del Hospital Regional por no subsanar fallas dete… | BAJA / Mundo / NEUTRO | NINGUNA / Economía y fiscal / NEUTRO | 0.62 / 0.68 / 1.00 |
| 2026-12-30 | Gobierno posterga hasta 2031 la reducción del déficit fiscal al 1% y amplía margen para g… | ALTA / Economía y fiscal / NEUTRO | MEDIA / Economía y fiscal / NEUTRO | 0.87 / 1.00 / 0.49 |
| 2026-12-30 | Dólar cierra por debajo de S/ 3.50 y sol destaca en la región | ALTA / Dólar y BCRP / NEUTRO | ALTA / Dólar y BCRP / POSITIVO | 0.83 / 0.99 / 0.83 |
| 2026-12-30 | MEF habilita recursos para que 1,3 millones cobren 200 soles de Bono Preventivo FEN 2026-… | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.73 / 1.00 / 0.92 |
| 2026-12-30 | Latam suspenderá ruta Lima-Rosario: ¿cuántos destinos al exterior ha retirado desde Perú? | MEDIA / Economía y fiscal / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.52 / 0.95 / 0.81 |
| 2026-12-30 | Conoce las medidas prioritarias de ahorro y eficiencia energética ante altas temperaturas | ALTA / Economía y fiscal / NEUTRO | BAJA / Energía / NEUTRO | 0.89 / 1.00 / 1.00 |
| 2026-12-30 | Bono Moto 200: ¿cómo saber si eres beneficiario y dónde consultar con tu DNI? | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.95 / 1.00 / 0.99 |
| 2026-12-30 | Ministerio de Energía y Minas descarta alza de tarifas eléctricas ante fenómeno El Niño | ALTA / Economía y fiscal / NEUTRO | BAJA / Energía / NEUTRO | 0.86 / 1.00 / 0.77 |
| 2026-12-30 | Produce: operaciones de factoring crecieron 16% y superaron los S/ 54,000 millones | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / POSITIVO | 0.92 / 0.99 / 0.62 |
| 2026-12-30 | Wall Street cierra en rojo arrastrado por las tecnológicas | ALTA / Mundo / NEGATIVO | BAJA / Bolsa y empresas / NEUTRO | 0.84 / 0.98 / 0.65 |
| 2026-12-30 | Grupo Gloria concreta compra del 55% de Cemix Ecuador por US$ 13.5 millones | ALTA / Minería y metales / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.84 / 1.00 / 0.99 |
