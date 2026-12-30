# Sombra de clasificación de noticias

Generado 2026-12-30 20:01 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 281. Corridas: 67 (preguntas 737, fallos 456). Latencia mediana 114 ms, p90 214 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 119/281 (42 %) | 87/183 (48 %) | 2 | 96 | 87 | 96 |
| tema | 195/255 (76 %) | 185/230 (80 %) | 3 | 22 | 37 | 193 |
| sentimiento | 202/255 (79 %) | 184/226 (81 %) | 0 | 29 | 40 | 186 |
| relevante sí/no | 257/281 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 7 | 11 | 44 | 0 |
| MEDIA | 0 | 18 | 78 | 0 |
| BAJA | 0 | 5 | 77 | 10 |
| NINGUNA | 1 | 0 | 13 | 17 |

## Desde el inicio

Titulares comparados: 738. Corridas: 131 (preguntas 1522, fallos 784). Latencia mediana 113 ms, p90 218 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 263/738 (36 %) | 195/500 (39 %) | 9 | 229 | 235 | 265 |
| tema | 455/652 (70 %) | 430/581 (74 %) | 7 | 64 | 99 | 482 |
| sentimiento | 446/652 (68 %) | 385/545 (71 %) | 1 | 106 | 117 | 428 |
| relevante sí/no | 664/738 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 15 | 40 | 168 | 5 |
| MEDIA | 2 | 29 | 177 | 3 |
| BAJA | 0 | 14 | 169 | 15 |
| NINGUNA | 1 | 1 | 49 | 50 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-30 | Reforma previsional desde enero: AFP crearán cuentas especiales para aportes por consumo | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.68 / 1.00 / 1.00 |
| 2026-12-30 | Casas de apuestas con bono de bienvenida en Perú: 7 bonos comparados | NINGUNA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.89 / 0.87 / 1.00 |
| 2026-12-30 | Bono FEN de S/200 y S/500: Los beneficiarios que pueden recibir ambos pagos y los requisi… | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 1.00 / 0.92 |
| 2026-12-30 | Bono FEN de S/200 comenzó a pagarse: revisa con tu DNI si eres beneficiario | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.94 / 1.00 / 0.83 |
| 2026-12-30 | SNMPE descarta un racionamiento generalizado de electricidad en el país | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.96 / 1.00 / 0.52 |
| 2026-12-30 | Bono FEN de S/200: Gobierno inicia pagos por Interbank y Yape, ¿cómo saber si eres benefi… | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.90 / 1.00 / 0.88 |
| 2026-12-30 | Anthropic restringe el acceso de SpaceX y Tesla a sus modelos de IA tras uso encubierto, … | MEDIA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.66 / 1.00 / 1.00 |
| 2026-12-30 | China suma otro país en su ruta para inundar de cierres el mercado peruano: Sri Lanka | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEGATIVO | 0.86 / 0.82 / 0.64 |
| 2026-12-30 | Vladímir Putin y Donald Trump hablaron por teléfono tras el ataque de EE.UU. a Cuba: esto… | ALTA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.98 / 1.00 / 1.00 |
| 2026-12-30 | Feriado de Año Nuevo: conoce cómo calcular el pago adicional si te corresponde trabajar | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.95 / 1.00 / 1.00 |
| 2026-12-30 | Casinos con bono sin depósito en Perú 2027 | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.93 / 0.86 / 0.99 |
| 2026-12-30 | Proyectos eléctricos en el Perú: 75 iniciativas tienen problemas de ejecución por más de … | ALTA / Energía / NEUTRO | MEDIA / Energía / NEGATIVO | 0.56 / 1.00 / 0.94 |
| 2026-12-30 | SBS establece reglas para que los aportes por consumo se administren con transparencia y … | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 0.99 / 0.99 |
| 2026-12-30 | Trabajadores peruanos bajaron sus pretensiones salariales en noviembre: Este es el monto … | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 0.96 |
| 2026-12-30 | Tesla se encamina a su primera caída anual desde 2022 ante el enfriamiento del entusiasmo… | MEDIA / Mundo / NEUTRO | MEDIA / Bolsa y empresas / NEUTRO | 0.72 / 1.00 / 1.00 |
| 2026-12-30 | MEF habilitó recursos a entidades financieras para que más de 1.3 millones de beneficiari… | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.89 / 1.00 / 0.89 |
| 2026-12-30 | Aeropuerto Jorge Chávez: cuestionan reciente alza de tarifas, ¿qué responde Ositrán? | MEDIA / Energía / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.89 / 0.98 / 1.00 |
| 2026-12-30 | Cajas Municipales anuncian que a partir del 1 de enero sus tarjetas de débito ya no se po… | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.94 / 0.99 / 0.99 |
| 2026-12-30 | Sistema eléctrico peruano se encuentra en capacidad de afrontar los efectos de El Niño | MEDIA / Energía / NEUTRO | BAJA / Energía / POSITIVO | 0.98 / 1.00 / 0.61 |
| 2026-12-30 | Bono FEN de S/ 200: MEF habilitó recursos para que cobren más de 1.3 millones de personas | ALTA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.81 / 1.00 / 0.87 |
| 2026-12-30 | El Niño pondrá a prueba la resiliencia financiera de agroexportadores de palta en 2027 | MEDIA / Minería y metales / NEUTRO | MEDIA / Economía y fiscal / NEGATIVO | 0.90 / 0.89 / 0.53 |
| 2026-12-30 | Reglamentan pensión por consumo: Afiliados pagarían a las AFP una comisión adicional por … | MEDIA / Dólar y BCRP / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.72 / 1.00 / 0.99 |
| 2026-12-30 | Buenaventura y su plan por US$ 46.9 millones para La Zanja: los cambios en mina de oro | MEDIA / Minería y metales / POSITIVO | MEDIA / Minería y metales / NEUTRO | 0.84 / 0.98 / 0.94 |
| 2026-12-30 | SBS establece reglas para que aportes por consumo se administren con transparencia | MEDIA / Dólar y BCRP / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.96 / 0.99 / 0.99 |
| 2026-12-30 | ¿Por qué la plata se desploma un 40% y apunta a su peor año desde 1981? Estas son las pro… | ALTA / Minería y metales / NEGATIVO | BAJA / Minería y metales / NEUTRO | 0.76 / 1.00 / 0.91 |
