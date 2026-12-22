# Sombra de clasificación de noticias

Generado 2026-12-22 04:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 457. Corridas: 48 (preguntas 657, fallos 200). Latencia mediana 111 ms, p90 225 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 144/457 (32 %) | 108/317 (34 %) | 7 | 133 | 148 | 169 |
| tema | 260/397 (65 %) | 245/351 (70 %) | 4 | 42 | 62 | 289 |
| sentimiento | 244/397 (61 %) | 201/319 (63 %) | 1 | 77 | 77 | 242 |
| relevante sí/no | 407/457 (89 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 8 | 29 | 124 | 5 |
| MEDIA | 2 | 11 | 99 | 3 |
| BAJA | 0 | 9 | 92 | 5 |
| NINGUNA | 0 | 1 | 36 | 33 |

## Desde el inicio

Titulares comparados: 457. Corridas: 48 (preguntas 657, fallos 200). Latencia mediana 111 ms, p90 225 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 144/457 (32 %) | 108/317 (34 %) | 7 | 133 | 148 | 169 |
| tema | 260/397 (65 %) | 245/351 (70 %) | 4 | 42 | 62 | 289 |
| sentimiento | 244/397 (61 %) | 201/319 (63 %) | 1 | 77 | 77 | 242 |
| relevante sí/no | 407/457 (89 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 8 | 29 | 124 | 5 |
| MEDIA | 2 | 11 | 99 | 3 |
| BAJA | 0 | 9 | 92 | 5 |
| NINGUNA | 0 | 1 | 36 | 33 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-19 | Este es el precio de la gasolina en Lima hoy | BAJA / Economía y fiscal / NEUTRO | BAJA / Energía / NEUTRO | 0.99 / 0.96 / 1.00 |
| 2026-12-19 | SBN recauda más de US$ 287 000 en subasta pública de cuatro terrenos estatales en Barranca | BAJA / Energía / NEUTRO | BAJA / Economía y fiscal / POSITIVO | 0.98 / 0.99 / 0.56 |
| 2026-12-19 | Precio del GNV, GLP, diésel y gasolina en Perú para hoy, sábado 19 de diciembre de 2026 | MEDIA / Economía y fiscal / NEGATIVO | BAJA / Energía / NEUTRO | 0.97 / 0.97 / 1.00 |
| 2026-12-19 | Rusia: mueren siete soldados rusos en un incendio en hospital militar | BAJA / Energía / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.88 / 1.00 / 1.00 |
| 2026-12-19 | Autorizan bono de S/500 para damnificados por el fenómeno El Niño: Se cobrará mensualment… | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.80 / 1.00 / 0.87 |
| 2026-12-19 | Aire acondicionado: demanda crece más de 900% por altas temperaturas | BAJA / Economía y fiscal / NEUTRO | BAJA / Energía / NEUTRO | 0.93 / 0.82 / 0.86 |
| 2026-12-19 | Explosivo detona frente a una óptica en el Centro de Lima y afecta viviendas de un edific… | ALTA / Minería y metales / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.99 / 1.00 / 0.59 |
| 2026-12-19 | Cobre y oro: tras vaivenes en los precios, ¿qué se espera para el 2027? Esto dice el BCRP | MEDIA / Economía y fiscal / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.82 / 1.00 / 1.00 |
| 2026-12-19 | Perú cerraría el año con la mayor subida de precios desde el 2022 | NINGUNA / - / - | BAJA / Economía y fiscal / NEGATIVO | 0.83 / 1.00 / 0.78 |
| 2026-12-19 | Produce destina S/ 7,8 millones para reforzar 24 infraestructuras pesqueras ante FEN | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 0.99 / 0.72 |
| 2026-12-19 | El Niño extraordinario le restaría 2.3 puntos al crecimiento del Perú en 2026 y 2027 | ALTA / Economía y fiscal / NEGATIVO | MEDIA / Economía y fiscal / NEGATIVO | 0.70 / 1.00 / 1.00 |
| 2026-12-19 | China advierte sobre los riesgos de una carrera sin control por la inteligencia artificial | MEDIA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.98 / 0.90 / 1.00 |
| 2026-12-19 | Dejemos de alimentar al monstruo de la ocupación informal del territorio: la vivienda for… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / POSITIVO | 0.92 / 1.00 / 0.64 |
| 2026-12-19 | Chancay y el desafío de industrializar las regiones | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.68 / 1.00 / 0.98 |
| 2026-12-19 | Créditos: ¿las empresas afectadas por El Niño necesitarán de un nuevo ‘Reactiva’? | MEDIA / Economía y fiscal / NEUTRO | MEDIA / Bolsa y empresas / NEUTRO | 0.91 / 0.58 / 1.00 |
| 2026-12-19 | Ladrillos Pirámide prepara planta ante El Niño y sienta bases para internacionalización | BAJA / Bolsa y empresas / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.62 / 0.88 / 0.95 |
| 2026-12-19 | Hogares peruanos moderan sus gastos con tarjeta, ¿qué compras se redujeron? | MEDIA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 0.99 |
| 2026-12-19 | ¿El sueño americano terminó? No pasaba desde la Gran Depresión: más personas salen de EE.… | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 0.90 / 0.99 |
| 2026-12-19 | Precio del dólar hoy en Perú, sábado 19 de diciembre: revisa el tipo de cambio en bancos … | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.89 / 0.99 / 1.00 |
| 2026-12-19 | Minedu promete internet en colegios a nivel nacional en 2027, pero 6 mil instituciones aú… | BAJA / Economía y fiscal / NEUTRO | BAJA / Energía / NEUTRO | 0.99 / 0.95 / 1.00 |
| 2026-12-19 | Navidad impulsaría las ventas de centros comerciales y superarían los S/ 8.000 millones | BAJA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / POSITIVO | 0.73 / 0.98 / 0.97 |
| 2026-12-19 | Defensoría del Pueblo solicitó al TC intervenir como amicus curiae en demanda competencia… | MEDIA / Economía y fiscal / POSITIVO | NINGUNA / Economía y fiscal / NEUTRO | 0.84 / 0.61 / 1.00 |
| 2026-12-19 | Ministro Shinno: “Ley MAPE establece reglas claras para la formalización minera” | NINGUNA / - / - | BAJA / Minería y metales / NEUTRO | 0.93 / 1.00 / 0.96 |
| 2026-12-19 | El Niño: MEF autoriza transferencia de S/ 176 millones para créditos a mypes | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.77 / 1.00 / 0.81 |
| 2026-12-19 | Minem: cuatro proyectos eléctricos fortalecerán suministro en La Libertad y Piura | MEDIA / Energía / POSITIVO | BAJA / Energía / POSITIVO | 0.97 / 1.00 / 0.58 |
