# Sombra de clasificación de noticias

Generado 2026-12-19 11:02 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 442. Corridas: 21 (preguntas 442, fallos 0). Latencia mediana 111 ms, p90 225 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 140/442 (32 %) | 104/305 (34 %) | 7 | 130 | 142 | 163 |
| tema | 254/384 (66 %) | 239/338 (71 %) | 4 | 42 | 60 | 278 |
| sentimiento | 234/384 (61 %) | 193/310 (62 %) | 1 | 73 | 76 | 234 |
| relevante sí/no | 396/442 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 8 | 28 | 124 | 4 |
| MEDIA | 2 | 11 | 93 | 3 |
| BAJA | 0 | 9 | 88 | 4 |
| NINGUNA | 0 | 1 | 34 | 33 |

## Desde el inicio

Titulares comparados: 442. Corridas: 21 (preguntas 442, fallos 0). Latencia mediana 111 ms, p90 225 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 140/442 (32 %) | 104/305 (34 %) | 7 | 130 | 142 | 163 |
| tema | 254/384 (66 %) | 239/338 (71 %) | 4 | 42 | 60 | 278 |
| sentimiento | 234/384 (61 %) | 193/310 (62 %) | 1 | 73 | 76 | 234 |
| relevante sí/no | 396/442 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 8 | 28 | 124 | 4 |
| MEDIA | 2 | 11 | 93 | 3 |
| BAJA | 0 | 9 | 88 | 4 |
| NINGUNA | 0 | 1 | 34 | 33 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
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
| 2026-12-19 | Precio del dólar revisa el tipo de cambio del sábado 19 de diciembre de 2026 | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.89 / 1.00 / 1.00 |
| 2026-12-19 | Sunat puede fiscalizar a contribuyentes que no justifiquen sus compras, inversiones y gas… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.92 / 1.00 / 0.98 |
| 2026-12-19 | Backus invertirá US$ 425 millones en Perú: ¿a qué destinará los recursos? | ALTA / Bolsa y empresas / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.91 / 0.87 / 0.74 |
| 2026-12-19 | Unión retira panetones por moho: Indecopi le exige explicar cómo evitará que se consuman | BAJA / Bolsa y empresas / NEGATIVO | BAJA / Bolsa y empresas / NEUTRO | 0.95 / 0.95 / 0.99 |
| 2026-12-19 | Gobierno aprueba contrato para explotar petróleo en Piura por 30 años: nuevo operador del… | ALTA / Energía / POSITIVO | MEDIA / Energía / POSITIVO | 0.93 / 1.00 / 0.82 |
| 2026-12-19 | Tipo de cambio hoy en el Perú: ¿en cuánto cerró el dólar este viernes 18 de diciembre? | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.55 / 0.99 / 1.00 |
| 2026-12-19 | Ley MAPE: Gobierno promulga norma que cierra el Reinfo y da un año para completar la form… | ALTA / Minería y metales / POSITIVO | MEDIA / Economía y fiscal / NEUTRO | 0.79 / 1.00 / 0.91 |
| 2026-12-19 | Wall Street cierra en verde y Anthropic supera los 2 billones de dólares en capitalización | ALTA / Mundo / POSITIVO | BAJA / Bolsa y empresas / NEUTRO | 0.60 / 1.00 / 0.99 |
| 2026-12-19 | Perupetro suscribe contrato del Lote 207 que prevé inversiones por US$ 400 millones | ALTA / Energía / POSITIVO | MEDIA / Energía / POSITIVO | 0.88 / 0.96 / 0.77 |
| 2026-12-19 | Guillermo Shinno tras promulgar Ley MAPE: "desde el 1 de enero toda minería ilegal va a s… | ALTA / Minería y metales / POSITIVO | BAJA / Minería y metales / NEUTRO | 0.54 / 1.00 / 0.82 |
| 2026-12-19 | Microsoft busca proteger sus sistemas del avance de la IA con cifrado poscuántico para 20… | MEDIA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.82 / 0.99 / 1.00 |
| 2026-12-19 | Donald Trump aseguró que algo "muy dramático" ocurrirá en Cuba antes de dos años | NINGUNA / - / - | BAJA / Mundo / NEUTRO | 0.96 / 1.00 / 1.00 |
| 2026-12-19 | Ecuador cambia las reglas para portar armas en 2027: requisitos, permisos, plazos y sanci… | NINGUNA / - / - | BAJA / Mundo / NEUTRO | 0.75 / 0.97 / 1.00 |
| 2026-12-19 | Gobierno tras firma de la Ley Mape: "El que elija seguir en la ilegalidad tiene una sola … | ALTA / Minería y metales / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.85 / 0.83 / 0.97 |
