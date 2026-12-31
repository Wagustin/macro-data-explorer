# Sombra de clasificación de noticias

Generado 2026-12-31 15:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 407. Corridas: 66 (preguntas 800, fallos 393). Latencia mediana 113 ms, p90 223 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 175/407 (43 %) | 134/281 (48 %) | 2 | 124 | 138 | 143 |
| tema | 280/367 (76 %) | 265/331 (80 %) | 5 | 31 | 54 | 277 |
| sentimiento | 287/367 (78 %) | 261/324 (81 %) | 1 | 42 | 66 | 258 |
| relevante sí/no | 378/407 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 12 | 18 | 70 | 0 |
| MEDIA | 0 | 19 | 107 | 0 |
| BAJA | 0 | 8 | 111 | 14 |
| NINGUNA | 1 | 0 | 14 | 33 |

## Desde el inicio

Titulares comparados: 864. Corridas: 138 (preguntas 1649, fallos 785). Latencia mediana 113 ms, p90 223 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 319/864 (37 %) | 242/598 (40 %) | 9 | 257 | 286 | 312 |
| tema | 540/764 (71 %) | 510/682 (75 %) | 9 | 73 | 116 | 566 |
| sentimiento | 531/764 (70 %) | 462/643 (72 %) | 2 | 119 | 143 | 500 |
| relevante sí/no | 785/864 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 20 | 47 | 194 | 5 |
| MEDIA | 2 | 30 | 206 | 3 |
| BAJA | 0 | 17 | 203 | 19 |
| NINGUNA | 1 | 1 | 50 | 66 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-31 | Miguel Ángel Torres defiende la Ley MAPE y anticipa resultados en la formalización minera… | MEDIA / Minería y metales / POSITIVO | BAJA / Minería y metales / NEUTRO | 0.89 / 0.93 / 0.94 |
| 2026-12-31 | Perú eleva 50% su cuota en el FMI y pasa de USD 1.807 millones a USD 2.710 millones desde… | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.94 / 1.00 / 0.95 |
| 2026-12-31 | Donald Trump firmó la ley que restringe vehículos chinos en EE.UU. durante quince años [F… | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEUTRO | 0.65 / 0.85 / 0.99 |
| 2026-12-31 | La CIA concluyó que los drones cubanos no podían alcanzar territorio de EE.UU., según med… | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.90 / 1.00 / 1.00 |
| 2026-12-31 | Telefonía móvil: usuarios consumieron en promedio 26.70 GB al mes en tercer trimestre 2026 | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 1.00 / 0.93 / 1.00 |
| 2026-12-31 | Gobierno oficializa horario de 7 a.m. a 3 p.m. para el sector público en zonas de 14 regi… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.89 / 1.00 / 0.99 |
| 2026-12-31 | Nuevo horario laboral de 7 a. m. a 3 p. m. por el FEN es oficial, incluye Lima Metropolit… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.62 / 0.99 / 0.98 |
| 2026-12-31 | Un grupo armado asalta en 70 segundos una joyería y se lleva piezas de oro y plata por S/… | NINGUNA / Mundo / NEUTRO | NINGUNA / Minería y metales / NEUTRO | 0.97 / 0.88 / 0.61 |
| 2026-12-31 | Dicta medidas sobre atención de entidades y entrega de ayuda ante El Niño: los detalles | BAJA / Economía y fiscal / NEUTRO | BAJA / Mundo / NEUTRO | 0.88 / 0.60 / 1.00 |
| 2026-12-31 | Precio del euro hoy en Perú: cotización de apertura del 31 de diciembre | MEDIA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.99 / 0.92 / 1.00 |
| 2026-12-31 | Aprueban nueva escala para trabajadores de la Sunat luego de 13 años: Sueldos alcanzan lo… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.96 / 1.00 / 0.97 |
| 2026-12-31 | Pota y langostinos lideran las exportaciones de mariscos entre enero y octubre en el Perú | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 1.00 / 0.93 |
| 2026-12-31 | Desde mañana rige Ley MAPE: quien efectúe práctica ilegal minera será sujeto de denuncia | MEDIA / Minería y metales / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.83 / 1.00 / 0.96 |
| 2026-12-31 | PedidosYa y una logística a prueba ante El Niño: medidas y nuevos proveedores | BAJA / Bolsa y empresas / NEUTRO | MEDIA / Bolsa y empresas / NEUTRO | 0.59 / 0.99 / 1.00 |
| 2026-12-31 | Arancel de Trump del 15% al cobre refinado sacude los mercados de metales | ALTA / Minería y metales / POSITIVO | ALTA / Minería y metales / NEUTRO | 0.92 / 0.99 / 0.77 |
| 2026-12-31 | Gobierno oficializa nuevo horario laboral y programar vacaciones en el sector público: ri… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.96 / 1.00 / 1.00 |
| 2026-12-31 | Sunat fija nuevos plazos para declarar la renta anual 2026: ¿personas naturales y MYPE vu… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.96 / 1.00 / 1.00 |
| 2026-12-31 | Impuesto a la Renta 2026: Sunat fija fechas para presentar la declaración anual y pagar t… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.92 / 1.00 / 1.00 |
| 2026-12-31 | Perú mantendrá en 2027 los aranceles aplicados al arroz pese a reclamos de productores po… | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.84 / 1.00 / 0.99 |
| 2026-12-31 | Indecopi: ante lluvias e interrupción de vías los pasajeros aéreos deben tomar medidas ex… | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.95 / 0.92 / 0.99 |
| 2026-12-31 | Wall Street cae en la última sesión de 2026 tras la disparada del cobre y el petróleo | ALTA / Mundo / POSITIVO | BAJA / Bolsa y empresas / NEUTRO | 0.80 / 0.99 / 0.97 |
| 2026-12-31 | MEF aprueba el bono de S/300 para trabajadores de Educación: Destinan más de S/11 millones | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.87 / 1.00 / 0.94 |
| 2026-12-31 | ¿Cuál es la cotización del dólar hoy jueves 31 de diciembre del 2026? | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.76 / 1.00 / 1.00 |
| 2026-12-31 | Xi Jinping reivindica la "histórica" cumbre con Donald Trump y Vladímir Putin en su discu… | ALTA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.98 / 1.00 / 1.00 |
| 2026-12-31 | Bolsa de Valores de Lima presenta ganancias mientras cae Wall Street en última sesión 2026 | ALTA / Bolsa y empresas / POSITIVO | BAJA / Bolsa y empresas / POSITIVO | 0.55 / 1.00 / 0.99 |
