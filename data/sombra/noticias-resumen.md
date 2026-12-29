# Sombra de clasificación de noticias

Generado 2026-12-29 23:36 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 119. Corridas: 66 (preguntas 631, fallos 512). Latencia mediana 116 ms, p90 167 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 52/119 (44 %) | 44/83 (53 %) | 2 | 34 | 38 | 45 |
| tema | 91/113 (81 %) | 86/102 (84 %) | 0 | 11 | 13 | 89 |
| sentimiento | 86/113 (76 %) | 76/100 (76 %) | 0 | 13 | 10 | 90 |
| relevante sí/no | 111/119 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 3 | 4 | 20 | 0 |
| MEDIA | 0 | 5 | 31 | 0 |
| BAJA | 0 | 4 | 41 | 3 |
| NINGUNA | 1 | 0 | 4 | 3 |

## Desde el inicio

Titulares comparados: 576. Corridas: 123 (preguntas 1360, fallos 784). Latencia mediana 114 ms, p90 215 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 196/576 (34 %) | 152/400 (38 %) | 9 | 167 | 186 | 214 |
| tema | 351/510 (69 %) | 331/453 (73 %) | 4 | 53 | 75 | 378 |
| sentimiento | 330/510 (65 %) | 277/419 (66 %) | 1 | 90 | 87 | 332 |
| relevante sí/no | 518/576 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 11 | 33 | 144 | 5 |
| MEDIA | 2 | 16 | 130 | 3 |
| BAJA | 0 | 13 | 133 | 8 |
| NINGUNA | 1 | 1 | 40 | 36 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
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
| 2026-12-29 | Ataque de Trump a Cuba abre un nuevo frente en su estrategia para América Latina | ALTA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.96 / 1.00 / 1.00 |
| 2026-12-29 | Precio del dólar Perú y tipo de cambio hoy 29 de diciembre del 2026 | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.91 / 0.99 / 1.00 |
| 2026-12-29 | Precio del dólar hoy en Perú, martes 29 de diciembre: revisa el tipo de cambio en bancos … | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.77 / 0.99 / 1.00 |
| 2026-12-29 | Trump pone a prueba su real poder en Cuba: qué puede pasar y hasta dónde llegará la presi… | MEDIA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.96 / 1.00 / 1.00 |
| 2026-12-29 | BCR emite monedas de plata de la XIV serie denominada “Patrimonio Iberoamericano” | NINGUNA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.98 / 0.81 / 1.00 |
| 2026-12-29 | Año Nuevo: viajeros pueden verificar cobertura móvil con aplicativo de Osiptel | BAJA / Bolsa y empresas / NEUTRO | BAJA / Energía / NEUTRO | 0.53 / 0.65 / 1.00 |
| 2026-12-29 | Ataque de EE.UU. a Cuba desafía el regreso del rally de Santa Claus a Wall Street | ALTA / Mundo / NEGATIVO | BAJA / Bolsa y empresas / NEUTRO | 0.94 / 0.88 / 0.97 |
| 2026-12-29 | EE.UU. retira a fabricante china de chips CXMT de la lista negra del Pentágono | MEDIA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.91 / 0.76 / 1.00 |
| 2026-12-29 | Caudal del río Tumbes creció 1156,1% en noviembre de 2026 | NINGUNA / - / - | BAJA / Energía / NEUTRO | 0.61 / 0.89 / 0.97 |
| 2026-12-29 | MEF aprobó operación de endeudamiento por US$ 77 millones con el BIRF | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.58 / 0.99 / 0.99 |
