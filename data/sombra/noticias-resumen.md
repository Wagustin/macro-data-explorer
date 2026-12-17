# Sombra de clasificación de noticias

Generado 2026-12-17 12:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 120. Corridas: 2 (preguntas 120, fallos 0). Latencia mediana 92 ms, p90 134 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 43/120 (36 %) | 25/74 (34 %) | 5 | 41 | 38 | 36 |
| tema | 56/109 (51 %) | 53/92 (58 %) | 0 | 17 | 22 | 70 |
| sentimiento | 64/109 (59 %) | 55/92 (60 %) | 1 | 16 | 31 | 61 |
| relevante sí/no | 112/120 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 2 | 10 | 24 | 0 |
| MEDIA | 1 | 5 | 30 | 1 |
| BAJA | 0 | 4 | 30 | 0 |
| NINGUNA | 0 | 0 | 7 | 6 |

## Desde el inicio

Titulares comparados: 120. Corridas: 2 (preguntas 120, fallos 0). Latencia mediana 92 ms, p90 134 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 43/120 (36 %) | 25/74 (34 %) | 5 | 41 | 38 | 36 |
| tema | 56/109 (51 %) | 53/92 (58 %) | 0 | 17 | 22 | 70 |
| sentimiento | 64/109 (59 %) | 55/92 (60 %) | 1 | 16 | 31 | 61 |
| relevante sí/no | 112/120 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 2 | 10 | 24 | 0 |
| MEDIA | 1 | 5 | 30 | 1 |
| BAJA | 0 | 4 | 30 | 0 |
| NINGUNA | 0 | 0 | 7 | 6 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-17 | El Niño: más de 350 autoridades reciben asistencia de OECE para agilizar contrataciones | ALTA / Minería y metales / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.92 / 0.94 / 0.99 |
| 2026-12-17 | Mercados e indicadores – Hoy miércoles 16 de diciembre | ALTA / Bolsa y empresas / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.88 / 0.82 / 1.00 |
| 2026-12-17 | Tambo alcanza las 1,000 tiendas en Perú: ¿cuánto creció su red de locales en 2026? | ALTA / Economía y fiscal / NEGATIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.68 / 1.00 / 0.75 |
| 2026-12-17 | Anthropic negocia financiación por US$17.000 millones para comprar chips de Nvidia | BAJA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.62 / 1.00 / 1.00 |
| 2026-12-17 | Nvidia y sus 8 grandes derrumbes bursátiles: cómo fue cada caída y cuánto tardó en recupe… | NINGUNA / - / - | BAJA / Bolsa y empresas / NEUTRO | 0.75 / 1.00 / 1.00 |
| 2026-12-17 | SBS interviene cooperativa de ahorro y crédito La Fabril en Callao | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.64 / 0.97 / 0.90 |
| 2026-12-17 | Gratificación: consejos de González Izquierdo para mejor uso del dinero al cierre de año | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 1.00 |
| 2026-12-17 | El dólar cierra en S/3,47 tras revertir su caída inicial ante la debilidad del cobre | MEDIA / Economía y fiscal / NEGATIVO | ALTA / Dólar y BCRP / NEUTRO | 0.95 / 1.00 / 0.95 |
| 2026-12-17 | Argentina entra en recesión técnica con menor contracción a la esperada | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 0.98 |
| 2026-12-17 | ¿Cobre y oro ante “paradoja”? Producción minera en caída, pero recaudación rompe récord | ALTA / Minería y metales / POSITIVO | MEDIA / Minería y metales / NEUTRO | 0.60 / 1.00 / 0.96 |
| 2026-12-17 | El Niño más fuerte en camino: ¿cuánto tardarían el agro y la pesca en recuperarse? | ALTA / Economía y fiscal / NEGATIVO | MEDIA / Economía y fiscal / NEUTRO | 0.79 / 0.95 / 0.99 |
| 2026-12-17 | Fenómeno El Niño: más de 120 alimentos subieron de precio entre octubre y noviembre, ¿qué… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.96 / 1.00 / 0.58 |
| 2026-12-17 | SNI: 39% de empresas mantuvo su producción y 33% la incrementó en noviembre | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 0.90 / 0.84 |
| 2026-12-17 | Del campo al mercado: ¿cómo afecta El Niño a las cosechas y al precio de los alimentos en… | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.55 / 1.00 / 1.00 |
| 2026-12-17 | Precio del dólar en Perú: cuál fue el cierre del tipo de cambio del miércoles 16 de dicie… | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.88 / 1.00 / 1.00 |
| 2026-12-17 | PASO: Gobierno de Milei logra suspender elecciones primarias de 2027 tras votación en Dip… | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.88 / 0.89 / 0.99 |
| 2026-12-17 | Sandvik acuerda compra de empresa peruana de software minero y reforzará su operación | MEDIA / Bolsa y empresas / NEGATIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.78 / 0.91 / 0.88 |
| 2026-12-17 | México y EE.UU. estiran las negociaciones al último minuto del año para llegar a un acuer… | BAJA / Energía / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.73 / 0.94 / 1.00 |
| 2026-12-17 | ChatGPT gana acceso a más sitios web para comprar y reservar por usted, pero Amazon y eBa… | BAJA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.93 / 0.63 / 1.00 |
| 2026-12-17 | Unos 92 productos alimenticios subieron de precio la última semana: ¿Cuáles tuvieron mayo… | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 0.91 |
| 2026-12-17 | Observatorio de precios de alimentos: consulta cuánto cuesta hoy la canasta básica en Lima | MEDIA / Minería y metales / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 1.00 / 1.00 / 1.00 |
| 2026-12-17 | First Majestic Silver adquiere la totalidad de las acciones de Endeavour Silver por US$2.… | ALTA / Mundo / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.73 / 0.73 / 0.99 |
| 2026-12-17 | “Enchufados” al cambio: esta es la ruta de 5 empresas para impulsar la electromovilidad | ALTA / Bolsa y empresas / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.64 / 0.70 / 0.90 |
| 2026-12-17 | De Nvidia a la robótica: los dos nuevos ETF para invertir en inteligencia artificial desd… | ALTA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.98 / 1.00 / 0.99 |
| 2026-12-17 | Sueldo en Lima: ingreso promedio llegó a S/ 2,328.4, pero así fue golpe del alza de preci… | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 0.96 |
