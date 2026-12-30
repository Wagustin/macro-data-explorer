# Sombra de clasificación de noticias

Generado 2026-12-30 06:22 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 147. Corridas: 66 (preguntas 635, fallos 488). Latencia mediana 117 ms, p90 210 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 62/147 (42 %) | 52/102 (51 %) | 2 | 43 | 45 | 57 |
| tema | 112/135 (83 %) | 107/124 (86 %) | 0 | 11 | 18 | 106 |
| sentimiento | 105/135 (78 %) | 94/121 (78 %) | 0 | 14 | 14 | 107 |
| relevante sí/no | 134/147 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 3 | 4 | 25 | 0 |
| MEDIA | 0 | 5 | 39 | 0 |
| BAJA | 0 | 4 | 48 | 5 |
| NINGUNA | 1 | 0 | 7 | 6 |

## Desde el inicio

Titulares comparados: 604. Corridas: 126 (preguntas 1388, fallos 784). Latencia mediana 114 ms, p90 218 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 206/604 (34 %) | 160/419 (38 %) | 9 | 176 | 193 | 226 |
| tema | 372/532 (70 %) | 352/475 (74 %) | 4 | 53 | 80 | 395 |
| sentimiento | 349/532 (66 %) | 295/440 (67 %) | 1 | 91 | 91 | 349 |
| relevante sí/no | 541/604 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 11 | 33 | 149 | 5 |
| MEDIA | 2 | 16 | 138 | 3 |
| BAJA | 0 | 13 | 140 | 10 |
| NINGUNA | 1 | 1 | 43 | 39 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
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
| 2026-12-29 | Pasajeros pagarán más por usar el aeropuerto Jorge Chávez desde enero de 2027: ¿cuáles se… | MEDIA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.86 / 1.00 / 0.97 |
| 2026-12-29 | AlaCena apunta a duplicar el consumo per cápita de salsas envasadas hacia el 2028, ¿cuál … | BAJA / Bolsa y empresas / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.50 / 0.99 / 0.97 |
| 2026-12-29 | Respuesta de Cuba al bombardeo de EE.UU. en La Habana, ruptura de lazos y balance de Trump | ALTA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.97 / 1.00 / 1.00 |
| 2026-12-29 | Ministro Sheput descarta imponer cambios de horarios laborales al sector privado por emer… | BAJA / Economía y fiscal / NEUTRO | BAJA / Energía / NEUTRO | 0.97 / 0.98 / 0.99 |
