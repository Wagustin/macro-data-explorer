# Sombra de clasificación de noticias

Generado 2026-12-31 17:11 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 423. Corridas: 66 (preguntas 808, fallos 385). Latencia mediana 114 ms, p90 228 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 180/423 (43 %) | 139/295 (47 %) | 3 | 125 | 146 | 149 |
| tema | 291/382 (76 %) | 276/345 (80 %) | 5 | 32 | 56 | 289 |
| sentimiento | 297/382 (78 %) | 270/336 (80 %) | 1 | 45 | 68 | 268 |
| relevante sí/no | 393/423 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 13 | 19 | 72 | 0 |
| MEDIA | 0 | 19 | 113 | 0 |
| BAJA | 0 | 9 | 115 | 14 |
| NINGUNA | 1 | 0 | 15 | 33 |

## Desde el inicio

Titulares comparados: 880. Corridas: 139 (preguntas 1665, fallos 785). Latencia mediana 113 ms, p90 225 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 324/880 (37 %) | 247/612 (40 %) | 10 | 258 | 294 | 318 |
| tema | 551/779 (71 %) | 521/696 (75 %) | 9 | 74 | 118 | 578 |
| sentimiento | 541/779 (69 %) | 471/655 (72 %) | 2 | 122 | 145 | 510 |
| relevante sí/no | 800/880 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 21 | 48 | 196 | 5 |
| MEDIA | 2 | 30 | 212 | 3 |
| BAJA | 0 | 18 | 207 | 19 |
| NINGUNA | 1 | 1 | 51 | 66 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-31 | Desde mañana rige Ley MAPE: quien efectúe práctica minera ilegal será sujeto de denuncia | MEDIA / Minería y metales / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.85 / 1.00 / 0.97 |
| 2026-12-31 | Nativo con capital para planta de oro en Arequipa: recibe desembolso de Chancery Royalty | MEDIA / Minería y metales / POSITIVO | BAJA / Minería y metales / NEUTRO | 0.89 / 0.98 / 0.74 |
| 2026-12-31 | Perú: Minem anuncia próximos cambios a Ley de Hidrocarburos para atraer inversiones | ALTA / Energía / POSITIVO | MEDIA / Energía / NEUTRO | 0.50 / 0.96 / 0.83 |
| 2026-12-31 | Ministro de Energía y Minas descarta elevación de tarifas eléctricas y cargos adicionales | ALTA / Energía / POSITIVO | BAJA / Energía / NEUTRO | 0.90 / 0.99 / 0.82 |
| 2026-12-31 | Midis publica cronograma de pagos del Bono FEN de S/200 por Yape e Interbank: ¿quiénes co… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.93 / 1.00 / 0.99 |
| 2026-12-31 | UIT 2027: trabajadores con este nivel de ingresos no pagarán Impuesto a la Renta | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.94 / 1.00 / 0.97 |
| 2026-12-31 | Wall Street abre en rojo el último día de 2026, pero se encamina a cerrar año en positivo | ALTA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.80 / 0.94 / 0.98 |
| 2026-12-31 | Aumento de UIT para el 2027 genera mayores ingresos para trabajadores formales | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.87 / 1.00 / 0.77 |
| 2026-12-31 | Bancos en Perú: ¿habrá atención presencial el viernes 1 de enero por Año Nuevo? | BAJA / Dólar y BCRP / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 0.99 / 1.00 |
| 2026-12-31 | Ni el oro fue refugio, ni la IA una garantía: ocho lecciones de 2026 para invertir en 2027 | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 0.56 / 1.00 |
| 2026-12-31 | “Los ordeñamos como a vacas”, la polémica frase sobre sus clientes más exclusivos que gol… | BAJA / Mundo / NEUTRO | MEDIA / Bolsa y empresas / NEUTRO | 0.89 / 0.99 / 1.00 |
| 2026-12-31 | ¿Abrirán los supermercados el 1 de enero de 2027? Estos son los horarios de atención por … | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.95 / 0.72 / 1.00 |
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
