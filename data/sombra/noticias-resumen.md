# Sombra de clasificación de noticias

Generado 2026-12-18 15:34 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 353. Corridas: 13 (preguntas 353, fallos 0). Latencia mediana 103 ms, p90 208 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 116/353 (33 %) | 88/251 (35 %) | 6 | 96 | 109 | 142 |
| tema | 198/304 (65 %) | 187/267 (70 %) | 3 | 34 | 50 | 217 |
| sentimiento | 189/304 (62 %) | 155/246 (63 %) | 1 | 57 | 60 | 186 |
| relevante sí/no | 318/353 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 6 | 21 | 98 | 2 |
| MEDIA | 2 | 7 | 73 | 2 |
| BAJA | 0 | 8 | 74 | 3 |
| NINGUNA | 0 | 1 | 27 | 29 |

## Desde el inicio

Titulares comparados: 353. Corridas: 13 (preguntas 353, fallos 0). Latencia mediana 103 ms, p90 208 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 116/353 (33 %) | 88/251 (35 %) | 6 | 96 | 109 | 142 |
| tema | 198/304 (65 %) | 187/267 (70 %) | 3 | 34 | 50 | 217 |
| sentimiento | 189/304 (62 %) | 155/246 (63 %) | 1 | 57 | 60 | 186 |
| relevante sí/no | 318/353 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 6 | 21 | 98 | 2 |
| MEDIA | 2 | 7 | 73 | 2 |
| BAJA | 0 | 8 | 74 | 3 |
| NINGUNA | 0 | 1 | 27 | 29 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-18 | Bono FEN de S/200 casi listo para pagarse: MEF transfiere más de S/538 millones para apoyo | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.61 / 0.99 / 0.83 |
| 2026-12-18 | Perú aprueba Monto Único Consolidado 2027 para servidores y funcionarios públicos | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.94 / 1.00 / 0.99 |
| 2026-12-18 | Autorizan viaje de Carlos Espá a EE.UU. para conocer el proceso de fabricación de los F-1… | BAJA / Economía y fiscal / NEUTRO | BAJA / Mundo / NEUTRO | 0.86 / 0.95 / 0.97 |
| 2026-12-18 | Bono FEN de S/ 200: Gobierno destina S/ 538 millones para financiar ayuda económica | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.56 / 0.97 / 0.94 |
| 2026-12-18 | Presupuesto 2027 bajo observación: Consejo Fiscal señala rigidez del gasto y riesgos no e… | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.66 / 1.00 / 0.96 |
| 2026-12-18 | Wall Street enfrenta un ‘triple witching’ récord: ¿qué es y qué implica para el rally de … | ALTA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.95 / 0.99 / 1.00 |
| 2026-12-18 | Precio del dólar hoy en Perú: Así abrió el tipo de cambio este 18 de diciembre | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.75 / 1.00 / 1.00 |
| 2026-12-18 | Cálidda: Hay 40.000 usuarios de gas natural en Lima que podrían verse afectados por el fe… | MEDIA / Energía / NEGATIVO | BAJA / Energía / NEUTRO | 0.75 / 0.99 / 0.99 |
| 2026-12-18 | ¿Cuál es la cotización del dólar hoy viernes 18 de diciembre del 2026? | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.80 / 1.00 / 1.00 |
| 2026-12-18 | Perú y Corea firman memorándum para promover el intercambio comercial | MEDIA / Mundo / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.95 / 0.96 / 0.58 |
| 2026-12-18 | ¿Invertir en Nike? La acción se desploma más de 45% en el año y China amenaza su recupera… | MEDIA / Mundo / NEGATIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.82 / 1.00 / 0.99 |
| 2026-12-18 | Gobierno designa a nuevo presidente ejecutivo del Banco de la Nación | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.81 / 0.98 / 1.00 |
| 2026-12-18 | Bolsa de Valores de Lima presenta pérdidas mientras Wall Street inicia sesión subiendo | ALTA / Bolsa y empresas / NEUTRO | BAJA / Bolsa y empresas / NEGATIVO | 0.68 / 1.00 / 0.99 |
| 2026-12-18 | EE.UU. está uniendo a sus mayores vecinos, pero no de la manera que pretendía | MEDIA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.88 / 0.84 / 0.97 |
| 2026-12-18 | No solo es la papa: la lechuga también golpea a las pollerías, ¿cómo se están adaptando l… | MEDIA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.62 / 0.94 / 0.99 |
| 2026-12-18 | Bitcoin acumula pérdidas no realizadas de US$ 400,000 millones, ¿hay riesgo de más caídas? | ALTA / Mundo / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 0.81 / 0.95 |
| 2026-12-18 | Quiet ambition: 4 de cada 10 candidatos dudan antes de asumir una jefatura | BAJA / Economía y fiscal / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.91 / 0.95 / 1.00 |
| 2026-12-18 | Nvidia defiende compra de Hugging Face por US$13.000 millones en medio de escrutinio a Je… | ALTA / Mundo / POSITIVO | BAJA / Bolsa y empresas / NEUTRO | 0.69 / 1.00 / 1.00 |
| 2026-12-18 | Perú supera a Italia en consumo de panetón: cada persona consume 1.1 kilos al año | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.89 / 0.63 / 0.75 |
| 2026-12-18 | El Niño: se agilizará que concesionarias atiendan emergencia, pero solución enfrentaría r… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Energía / NEUTRO | 0.71 / 0.75 / 0.99 |
| 2026-12-18 | ¿Hay estrategia para facilitar la minería? Esto proponen los nuevos gobernadores regional… | ALTA / Minería y metales / POSITIVO | BAJA / Minería y metales / NEUTRO | 0.81 / 0.99 / 0.96 |
| 2026-12-18 | inDrive analiza el acceso a vehículos eléctricos para conductores en Perú | BAJA / Bolsa y empresas / POSITIVO | BAJA / Energía / NEUTRO | 0.80 / 0.50 / 1.00 |
| 2026-12-18 | ¿Más competencia para KFC y Popeyes? La marca estadounidense de pollo frito que mira al P… | BAJA / Bolsa y empresas / POSITIVO | BAJA / Bolsa y empresas / NEUTRO | 0.73 / 0.95 / 0.97 |
| 2026-12-18 | Rusia denuncia nuevo ataque ucraniano al puente de Crimea | MEDIA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.88 / 1.00 / 1.00 |
| 2026-12-18 | Mercados e indicadores – Hoy viernes 18 de diciembre | ALTA / Bolsa y empresas / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.87 / 0.84 / 1.00 |
