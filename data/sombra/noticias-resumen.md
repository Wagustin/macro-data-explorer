# Sombra de clasificación de noticias

Generado 2026-12-30 05:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 143. Corridas: 66 (preguntas 639, fallos 496). Latencia mediana 116 ms, p90 210 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 61/143 (43 %) | 52/99 (53 %) | 2 | 42 | 43 | 56 |
| tema | 109/132 (83 %) | 104/121 (86 %) | 0 | 11 | 16 | 105 |
| sentimiento | 103/132 (78 %) | 92/118 (78 %) | 0 | 14 | 14 | 104 |
| relevante sí/no | 131/143 (92 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 3 | 4 | 24 | 0 |
| MEDIA | 0 | 5 | 38 | 0 |
| BAJA | 0 | 4 | 47 | 5 |
| NINGUNA | 1 | 0 | 6 | 6 |

## Desde el inicio

Titulares comparados: 600. Corridas: 125 (preguntas 1384, fallos 784). Latencia mediana 114 ms, p90 218 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 205/600 (34 %) | 160/416 (38 %) | 9 | 175 | 191 | 225 |
| tema | 369/529 (70 %) | 349/472 (74 %) | 4 | 53 | 78 | 394 |
| sentimiento | 347/529 (66 %) | 293/437 (67 %) | 1 | 91 | 91 | 346 |
| relevante sí/no | 538/600 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 11 | 33 | 148 | 5 |
| MEDIA | 2 | 16 | 137 | 3 |
| BAJA | 0 | 13 | 139 | 10 |
| NINGUNA | 1 | 1 | 42 | 39 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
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
| 2026-12-29 | Sheput anuncia que decreto laboral por emergencia eléctrica regirá hasta el 31 de marzo y… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Energía / NEUTRO | 0.66 / 0.94 / 1.00 |
| 2026-12-29 | ¿Qué pasó en Cuba hoy, 28 de diciembre tras bombardeo de EE.UU.? | ALTA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.67 / 1.00 / 1.00 |
| 2026-12-29 | Jorge Toyama, abogado laboralista, analiza las medidas de protección a trabajadores ante … | BAJA / Energía / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.96 / 1.00 / 1.00 |
