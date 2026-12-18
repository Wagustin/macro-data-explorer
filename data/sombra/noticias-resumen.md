# Sombra de clasificación de noticias

Generado 2026-12-18 09:32 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 308. Corridas: 11 (preguntas 308, fallos 0). Latencia mediana 107.5 ms, p90 210 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 99/308 (32 %) | 74/220 (34 %) | 6 | 82 | 90 | 130 |
| tema | 174/268 (65 %) | 164/234 (70 %) | 2 | 32 | 43 | 191 |
| sentimiento | 168/268 (63 %) | 135/214 (63 %) | 1 | 53 | 56 | 158 |
| relevante sí/no | 276/308 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 5 | 21 | 86 | 2 |
| MEDIA | 2 | 6 | 61 | 1 |
| BAJA | 0 | 7 | 66 | 3 |
| NINGUNA | 0 | 1 | 25 | 22 |

## Desde el inicio

Titulares comparados: 308. Corridas: 11 (preguntas 308, fallos 0). Latencia mediana 107.5 ms, p90 210 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 99/308 (32 %) | 74/220 (34 %) | 6 | 82 | 90 | 130 |
| tema | 174/268 (65 %) | 164/234 (70 %) | 2 | 32 | 43 | 191 |
| sentimiento | 168/268 (63 %) | 135/214 (63 %) | 1 | 53 | 56 | 158 |
| relevante sí/no | 276/308 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 5 | 21 | 86 | 2 |
| MEDIA | 2 | 6 | 61 | 1 |
| BAJA | 0 | 7 | 66 | 3 |
| NINGUNA | 0 | 1 | 25 | 22 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-18 | El oro cae tras nueva subida de tasas del Banco de Japón y se encamina a segunda pérdida … | ALTA / Mundo / NEGATIVO | BAJA / Minería y metales / NEUTRO | 0.50 / 1.00 / 0.98 |
| 2026-12-18 | Población ocupada aumentó 6,7% en Lima Metropolitana entre los meses de setiembre a novie… | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.98 / 1.00 / 0.96 |
| 2026-12-18 | INEI: Importaciones crecieron 7,3% y exportaciones disminuyeron 8,0% en setiembre de 2026 | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEGATIVO | 0.74 / 1.00 / 0.58 |
| 2026-12-18 | Mercado asegurador creció 8.6% a octubre impulsado por seguros de vida y fianzas | MEDIA / Bolsa y empresas / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.98 / 0.99 / 0.95 |
| 2026-12-18 | 54 de cada 100 municipalidades provinciales y distritales del país tienen conformado el C… | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.99 / 0.64 / 1.00 |
| 2026-12-18 | INEI: En el tercer trimestre 2026 la población ocupada del país totalizó 17 millones 973 … | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 0.95 |
| 2026-12-18 | INEI: Población ocupada de Lima Metropolitana aumentó 6,2% entre agosto y octubre de 2026 | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.99 / 1.00 / 0.90 |
| 2026-12-18 | Movimiento de vehículos a nivel nacional creció 3,2% en setiembre 2026 | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.99 / 1.00 / 0.59 |
| 2026-12-18 | INEI: Producción nacional creció 2,43% en setiembre de 2026 | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.96 / 1.00 / 0.83 |
| 2026-12-18 | INEI: Actividad de restaurantes aumentó 2,94% en setiembre 2026 | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.99 / 1.00 / 0.77 |
| 2026-12-18 | INEI: Actividad comercial creció 6,29% en setiembre de 2026 | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.97 / 1.00 / 0.96 |
| 2026-12-18 | INEI: Sector servicios prestados a empresas aumentó 3,47% en setiembre 2026 | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.98 / 1.00 / 0.52 |
| 2026-12-18 | INEI: Producto Bruto Interno creció 3,1% en el tercer trimestre de 2026 impulsado por el … | NINGUNA / - / - | BAJA / Economía y fiscal / POSITIVO | 0.73 / 1.00 / 0.98 |
| 2026-12-18 | INEI: A nivel nacional la producción de uva se incrementó 121,2% en setiembre de 2026 | NINGUNA / - / - | BAJA / Economía y fiscal / POSITIVO | 0.99 / 1.00 / 0.64 |
| 2026-12-18 | INEI inaugura Sala de Capacitación en Informática Estadística con apoyo de Corea del Sur | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.90 / 0.73 / 0.98 |
| 2026-12-18 | Durante el mes de octubre de 2026 San Borja y Ate reportaron altos niveles de contaminaci… | NINGUNA / - / - | BAJA / Energía / NEUTRO | 0.94 / 0.88 / 0.99 |
| 2026-12-18 | INEI y CONCYTEC articulan esfuerzos para impulsar la ciencia, la tecnología y la innovaci… | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.99 / 0.99 / 0.96 |
| 2026-12-18 | INEI: Precios al consumidor de Lima Metropolitana subieron 1,08% en noviembre de 2026, im… | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 1.00 / 0.96 |
| 2026-12-18 | INEI: Subsector electricidad creció 6,70% en octubre de 2026 | ALTA / Economía y fiscal / NEGATIVO | BAJA / Energía / POSITIVO | 0.99 / 0.85 / 0.65 |
| 2026-12-18 | Más de 90 mil empresas fueron creadas o reactivadas en el Perú entre julio y setiembre de… | MEDIA / Economía y fiscal / POSITIVO | BAJA / Bolsa y empresas / POSITIVO | 0.79 / 0.83 / 0.97 |
| 2026-12-18 | Volumen importado subió 8,0% y exportado disminuyó 9,8% en octubre de 2026 | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEGATIVO | 0.89 / 1.00 / 0.59 |
| 2026-12-18 | Producción nacional creció 1,58% en octubre de 2026 | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.98 / 1.00 / 0.81 |
| 2026-12-18 | INEI: Producción de 19 departamentos registraron comportamiento positivo en el tercer tri… | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.99 / 1.00 / 0.73 |
| 2026-12-18 | III Club del Talento: El nuevo orden del trabajo hacia el 2027 | ALTA / Bolsa y empresas / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.95 / 0.79 / 1.00 |
| 2026-12-18 | Energía renovable 24/7: el nuevo estándar en la descarbonización industrial | BAJA / Mundo / NEUTRO | BAJA / Energía / NEUTRO | 0.81 / 1.00 / 0.98 |
