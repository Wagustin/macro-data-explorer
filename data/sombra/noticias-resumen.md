# Sombra de clasificación de noticias

Generado 2026-12-30 15:31 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 238. Corridas: 66 (preguntas 702, fallos 464). Latencia mediana 115 ms, p90 210 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 101/238 (42 %) | 72/150 (48 %) | 2 | 86 | 71 | 79 |
| tema | 171/217 (79 %) | 164/198 (83 %) | 2 | 17 | 34 | 164 |
| sentimiento | 171/217 (79 %) | 154/193 (80 %) | 0 | 24 | 29 | 164 |
| relevante sí/no | 217/238 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 7 | 10 | 33 | 0 |
| MEDIA | 0 | 14 | 68 | 0 |
| BAJA | 0 | 5 | 67 | 10 |
| NINGUNA | 1 | 0 | 10 | 13 |

## Desde el inicio

Titulares comparados: 695. Corridas: 129 (preguntas 1479, fallos 784). Latencia mediana 114 ms, p90 218 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 245/695 (35 %) | 180/467 (39 %) | 9 | 219 | 219 | 248 |
| tema | 431/614 (70 %) | 409/549 (74 %) | 6 | 59 | 96 | 453 |
| sentimiento | 415/614 (68 %) | 355/512 (69 %) | 1 | 101 | 106 | 406 |
| relevante sí/no | 624/695 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 15 | 39 | 157 | 5 |
| MEDIA | 2 | 25 | 167 | 3 |
| BAJA | 0 | 14 | 159 | 15 |
| NINGUNA | 1 | 1 | 46 | 46 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-30 | Fonafe designa a nuevos presidentes de Electroperú y Egemsa | MEDIA / Energía / NEUTRO | MEDIA / Bolsa y empresas / NEUTRO | 0.61 / 0.52 / 1.00 |
| 2026-12-30 | Oficializan cambio de reglas fiscales peruanas: El límite del déficit fiscal para el 2027… | ALTA / Economía y fiscal / NEUTRO | MEDIA / Economía y fiscal / NEUTRO | 0.89 / 1.00 / 0.87 |
| 2026-12-30 | Emergencia del sistema eléctrico: ¿qué impacto tendrá realmente el sobrecosto de las dist… | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.75 / 0.99 / 0.99 |
| 2026-12-30 | Gobierno sube valor de la UIT a S/ 5,700 para este 2027, ¿qué implica esto? | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.69 / 1.00 / 0.98 |
| 2026-12-30 | Samsung registra su peor trimestre bursátil desde el año 2000 por las dudas sobre la IA | MEDIA / Mundo / NEGATIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.65 / 1.00 / 0.99 |
| 2026-12-30 | Afiliados podrán trasladarse de las AFP a la ONP y viceversa este 2027 | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.74 / 1.00 / 0.99 |
| 2026-12-30 | Divemotor alista taller para Quellaveco y va por US$ 230 millones en buses y vans | BAJA / Bolsa y empresas / NEUTRO | MEDIA / Bolsa y empresas / NEUTRO | 0.58 / 1.00 / 0.87 |
| 2026-12-30 | UIT sube a S/5,700: Trabajadores pagarán menos impuestos, pero también aumentarán las mul… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.89 / 1.00 / 1.00 |
| 2026-12-30 | China concentra 43.6% de las exportaciones peruanas de mariscos: ¿cuánto se vendió en 202… | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.87 / 1.00 / 0.99 |
| 2026-12-30 | Gobierno oficializa aplazamiento de la meta de déficit fiscal de 1% del PBI hasta 2031 | ALTA / Economía y fiscal / NEUTRO | MEDIA / Economía y fiscal / NEUTRO | 0.62 / 1.00 / 0.81 |
| 2026-12-30 | MEF transfiere S/ 103 millones para sectores de Defensa, Interior y Desarrollo Agrario | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 1.00 / 1.00 |
| 2026-12-30 | Nueva ley de sociedades anónimas permitiría a empresas reducir impuestos al adelantar pag… | MEDIA / Economía y fiscal / POSITIVO | MEDIA / Economía y fiscal / NEUTRO | 0.70 / 0.99 / 0.89 |
| 2026-12-30 | UIT se incrementa a S/5,700 para el 2027: ¿Cuáles serán sus efectos? | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.59 / 1.00 / 0.99 |
| 2026-12-30 | Desde qué fecha rige la emergencia eléctrica en Perú, hasta cuándo y qué electrodoméstico… | MEDIA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.94 / 1.00 / 0.97 |
| 2026-12-30 | Perú modifica reglas macrofiscales con nuevos límites de déficit hasta el 2031 | ALTA / Economía y fiscal / NEUTRO | MEDIA / Economía y fiscal / NEUTRO | 0.78 / 1.00 / 1.00 |
| 2026-12-30 | Puerto de Arica amplía almacenes para captar más carga peruana: creció 154% en 10 años | MEDIA / Energía / NEUTRO | BAJA / Economía y fiscal / POSITIVO | 0.91 / 0.97 / 0.77 |
| 2026-12-30 | Gobierno aprueba en S/5700 el valor de la Unidad Impositiva Tributaria (UIT) para el año … | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.95 / 1.00 / 0.99 |
| 2026-12-30 | ¿Cuál es la cotización del dólar hoy miércoles 30 de diciembre del 2026? | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.84 / 1.00 / 1.00 |
| 2026-12-30 | Megaoperativo en San Miguel: Detienen a cuatro sospechosos por robos de lingotes de oro e… | NINGUNA / Mundo / NEUTRO | NINGUNA / Minería y metales / NEUTRO | 0.98 / 0.99 / 0.86 |
| 2026-12-30 | Indecopi inicia procedimiento antidumping sobre las importaciones de cierres y sus partes… | MEDIA / Mundo / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.84 / 0.99 / 0.96 |
| 2026-12-30 | Trabajadores tendrán más dinero en el bolsillo en 2027, pagando menor impuesto a la renta… | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.85 / 1.00 / 0.53 |
| 2026-12-30 | Bolsa de Valores de Lima presenta ganancias en sintonía con avance de Wall Street | ALTA / Bolsa y empresas / POSITIVO | BAJA / Bolsa y empresas / POSITIVO | 0.88 / 1.00 / 1.00 |
| 2026-12-30 | Conoce aquí los efectos que tendrá el nuevo valor de la UIT para este 2027 | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.70 / 1.00 / 1.00 |
| 2026-12-30 | Alcalde de Talara confirma apoyo de las FF.AA. con un puente aéreo por colapso del puente… | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.63 / 0.56 / 0.99 |
| 2026-12-30 | UIT sube a S/5.700 para 2027: trabajadores podrán descontar más ingresos y cambiarán las … | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.89 / 1.00 / 0.99 |
