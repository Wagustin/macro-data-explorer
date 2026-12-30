# Sombra de clasificación de noticias

Generado 2026-12-30 02:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 135. Corridas: 66 (preguntas 639, fallos 504). Latencia mediana 116 ms, p90 208 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 59/135 (44 %) | 50/93 (54 %) | 2 | 40 | 41 | 52 |
| tema | 104/126 (83 %) | 99/115 (86 %) | 0 | 11 | 15 | 100 |
| sentimiento | 98/126 (78 %) | 87/112 (78 %) | 0 | 14 | 14 | 98 |
| relevante sí/no | 125/135 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 3 | 4 | 22 | 0 |
| MEDIA | 0 | 5 | 36 | 0 |
| BAJA | 0 | 4 | 47 | 3 |
| NINGUNA | 1 | 0 | 6 | 4 |

## Desde el inicio

Titulares comparados: 592. Corridas: 124 (preguntas 1376, fallos 784). Latencia mediana 114 ms, p90 217 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 203/592 (34 %) | 158/410 (39 %) | 9 | 173 | 189 | 221 |
| tema | 364/523 (70 %) | 344/466 (74 %) | 4 | 53 | 77 | 389 |
| sentimiento | 342/523 (65 %) | 288/431 (67 %) | 1 | 91 | 91 | 340 |
| relevante sí/no | 532/592 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 11 | 33 | 146 | 5 |
| MEDIA | 2 | 16 | 135 | 3 |
| BAJA | 0 | 13 | 139 | 8 |
| NINGUNA | 1 | 1 | 42 | 37 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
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
| 2026-12-29 | Los hitos de negocio del 2026: compra de Entel, inversiones en cartera y decisiones que m… | ALTA / Economía y fiscal / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.68 / 0.90 / 1.00 |
| 2026-12-29 | Bombardeo de Trump a Cuba pone a prueba el dominio de EE.UU. y divide a América Latina | BAJA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.94 / 1.00 / 0.99 |
| 2026-12-29 | Gobierno permite que empresas eléctricas cobren a usuarios gastos adicionales por el FEN … | ALTA / Energía / NEGATIVO | BAJA / Energía / NEUTRO | 0.58 / 0.98 / 0.96 |
| 2026-12-29 | El oro rebota por encima de US$3.600 mientras el dólar retrocede tras los ataques de EE.U… | ALTA / Minería y metales / POSITIVO | ALTA / Minería y metales / NEUTRO | 0.98 / 0.99 / 0.99 |
| 2026-12-29 | Canadá, Brasil y México ponen a prueba su alianza regional tras el ataque de EE.UU. a Cuba | MEDIA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.98 / 1.00 / 1.00 |
| 2026-12-29 | Agua contaminada en Chile expone los riesgos ambientales de la minería del cobre | BAJA / Mundo / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.96 / 0.99 / 0.99 |
