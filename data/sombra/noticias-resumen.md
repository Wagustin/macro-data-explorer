# Sombra de clasificación de noticias

Generado 2026-12-30 23:37 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 306. Corridas: 66 (preguntas 738, fallos 432). Latencia mediana 114 ms, p90 216 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 126/306 (41 %) | 94/203 (46 %) | 2 | 101 | 100 | 103 |
| tema | 209/279 (75 %) | 199/253 (79 %) | 3 | 23 | 39 | 214 |
| sentimiento | 216/279 (77 %) | 196/244 (80 %) | 1 | 34 | 48 | 196 |
| relevante sí/no | 281/306 (92 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 9 | 15 | 53 | 0 |
| MEDIA | 0 | 18 | 82 | 0 |
| BAJA | 0 | 5 | 81 | 11 |
| NINGUNA | 1 | 0 | 13 | 18 |

## Desde el inicio

Titulares comparados: 763. Corridas: 133 (preguntas 1547, fallos 784). Latencia mediana 114 ms, p90 221 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 270/763 (35 %) | 202/520 (39 %) | 9 | 234 | 248 | 272 |
| tema | 469/676 (69 %) | 444/604 (74 %) | 7 | 65 | 101 | 503 |
| sentimiento | 460/676 (68 %) | 397/563 (71 %) | 2 | 111 | 125 | 438 |
| relevante sí/no | 688/763 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 17 | 44 | 177 | 5 |
| MEDIA | 2 | 29 | 181 | 3 |
| BAJA | 0 | 14 | 173 | 16 |
| NINGUNA | 1 | 1 | 49 | 51 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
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
| 2026-12-30 | SNMPE: no se prevé un racionamiento generalizado de electricidad en el país | ALTA / Energía / NEUTRO | BAJA / Energía / POSITIVO | 0.98 / 1.00 / 0.61 |
| 2026-12-30 | Reforma previsional desde enero: AFP crearán cuentas especiales para aportes por consumo | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.68 / 1.00 / 1.00 |
| 2026-12-30 | Casas de apuestas con bono de bienvenida en Perú: 7 bonos comparados | NINGUNA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.89 / 0.87 / 1.00 |
| 2026-12-30 | Bono FEN de S/200 y S/500: Los beneficiarios que pueden recibir ambos pagos y los requisi… | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 1.00 / 0.92 |
