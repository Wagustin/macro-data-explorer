# Sombra de clasificación de noticias

Generado 2026-12-30 09:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 153. Corridas: 66 (preguntas 633, fallos 480). Latencia mediana 117 ms, p90 215 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 64/153 (42 %) | 54/104 (52 %) | 2 | 47 | 45 | 59 |
| tema | 116/141 (82 %) | 111/130 (85 %) | 0 | 11 | 19 | 111 |
| sentimiento | 110/141 (78 %) | 99/126 (79 %) | 0 | 15 | 14 | 112 |
| relevante sí/no | 140/153 (92 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 3 | 4 | 28 | 0 |
| MEDIA | 0 | 5 | 40 | 0 |
| BAJA | 0 | 4 | 50 | 5 |
| NINGUNA | 1 | 0 | 7 | 6 |

## Desde el inicio

Titulares comparados: 610. Corridas: 127 (preguntas 1394, fallos 784). Latencia mediana 115 ms, p90 222 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 208/610 (34 %) | 162/421 (38 %) | 9 | 180 | 193 | 228 |
| tema | 376/538 (70 %) | 356/481 (74 %) | 4 | 53 | 81 | 400 |
| sentimiento | 354/538 (66 %) | 300/445 (67 %) | 1 | 92 | 91 | 354 |
| relevante sí/no | 547/610 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 11 | 33 | 152 | 5 |
| MEDIA | 2 | 16 | 139 | 3 |
| BAJA | 0 | 13 | 142 | 10 |
| NINGUNA | 1 | 1 | 43 | 39 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-30 | El oro se encamina a su cuarta caída mensual ante repunte de rendimientos de bonos en EE.… | ALTA / Mundo / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.71 / 1.00 / 0.97 |
| 2026-12-30 | Las materias primas ganadoras y perdedoras en un 2026 convulso para el petróleo, oro, cob… | ALTA / Mundo / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.72 / 0.93 / 1.00 |
| 2026-12-30 | Trump bromea sobre el Canal de Panamá y Mulino responde durante cumbre de líderes latinoa… | MEDIA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.78 / 1.00 / 1.00 |
| 2026-12-30 | El aluminio cae a mínimo de 18 meses ante expectativas de mayor oferta y dudas sobre la IA | ALTA / Minería y metales / NEGATIVO | BAJA / Minería y metales / NEUTRO | 0.67 / 1.00 / 0.79 |
| 2026-12-30 | De Gaulle, Echeverría, Uribe… ¿Fujimori? | NINGUNA / - / - | BAJA / Mundo / NEUTRO | 0.88 / 0.95 / 0.99 |
| 2026-12-30 | Trump ante presidentes de América Latina: "Utilizaremos todos los medios necesarios para … | ALTA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.95 / 1.00 / 0.97 |
| 2026-12-30 | Mapfre: “Proyectamos que el mercado de seguros de vida crezca más de 20% [en 2027]” | MEDIA / Bolsa y empresas / POSITIVO | BAJA / Bolsa y empresas / NEUTRO | 0.93 / 0.87 / 0.96 |
| 2026-12-30 | Cobalto, níquel y otros recursos naturales: ¿la riqueza que persigue Trump en Cuba? | MEDIA / Mundo / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.99 / 0.99 / 1.00 |
| 2026-12-30 | ProInversión prevé firmar en enero adenda para tren Lima–Chosica | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.82 / 0.92 / 0.98 |
| 2026-12-30 | Mongolia entroniza a niño de 11 años nacido en EE. UU. como máximo líder budista y reaviv… | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.81 / 1.00 / 1.00 |
| 2026-12-30 | Miles protestan en embajada de EE. UU. en Argentina por ataque a Cuba y aval de Milei a T… | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.53 / 1.00 / 1.00 |
| 2026-12-30 | Honduras sopesa los resultados de su relación con China mientras Taiwán espera un acercam… | MEDIA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.99 / 0.99 / 1.00 |
| 2026-12-30 | Precio del dólar hoy en Perú, miércoles 30 de diciembre: revisa el tipo de cambio en banc… | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.80 / 0.99 / 1.00 |
| 2026-12-30 | Pluz Energía sobre emergencia eléctrica por El Niño: “Donde antes había casas, hoy en una… | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.81 / 1.00 / 0.95 |
| 2026-12-30 | Luz del Sur sobre emergencia eléctrica por El Niño: “Los cortes programados están en aume… | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.78 / 1.00 / 0.97 |
| 2026-12-30 | Minem admite posible cobro adicional en recibos de luz por uso de generadores, pero estim… | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.95 / 0.99 / 0.99 |
| 2026-12-30 | Tacna registra largas colas por escasez de GLP: bloqueo de carreteras impide el ingreso d… | BAJA / Energía / NEUTRO | BAJA / Energía / NEGATIVO | 0.97 / 1.00 / 0.83 |
| 2026-12-30 | Inundaciones en La Libertad: Indeci moviliza ayuda humanitaria para familias que perdiero… | NINGUNA / - / - | BAJA / Mundo / NEUTRO | 0.51 / 0.87 / 0.99 |
| 2026-12-30 | Trump enfrenta divisiones entre sus aliados latinoamericanos por el ataque de EE.UU. a Cu… | MEDIA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.97 / 1.00 / 1.00 |
| 2026-12-30 | Marco Rubio habla con nieto de Raúl Castro sobre una posible negociación política tras at… | MEDIA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.81 / 1.00 / 1.00 |
| 2026-12-30 | Minem: cobre, estaño y plomo registran caídas en cotización internacional de metales | ALTA / Minería y metales / NEGATIVO | BAJA / Minería y metales / NEGATIVO | 0.63 / 1.00 / 0.72 |
| 2026-12-30 | Precio del dólar en Perú y tipo del cambio para el miércoles 30 de diciembre de 2026 | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.75 / 1.00 / 1.00 |
| 2026-12-30 | Ministerio de Vivienda entrega título de propiedad número 45,000 a familia arequipeña | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.58 / 0.94 / 0.98 |
| 2026-12-29 | Elecciones 2027 en Argentina: fechas del calendario electoral, qué se vota y qué miran lo… | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 0.94 / 1.00 |
| 2026-12-29 | Milei vuelve a viajar a Estados Unidos tras sus críticas al régimen cubano y al socialismo | MEDIA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.88 / 1.00 / 1.00 |
