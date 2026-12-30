# Sombra de clasificación de noticias

Generado 2026-12-30 16:59 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 252. Corridas: 67 (preguntas 716, fallos 464). Latencia mediana 115 ms, p90 214 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 108/252 (43 %) | 79/160 (49 %) | 2 | 90 | 76 | 84 |
| tema | 178/231 (77 %) | 168/206 (82 %) | 3 | 22 | 34 | 172 |
| sentimiento | 182/231 (79 %) | 165/206 (80 %) | 0 | 25 | 33 | 173 |
| relevante sí/no | 231/252 (92 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 7 | 10 | 37 | 0 |
| MEDIA | 0 | 15 | 71 | 0 |
| BAJA | 0 | 5 | 72 | 10 |
| NINGUNA | 1 | 0 | 10 | 14 |

## Desde el inicio

Titulares comparados: 709. Corridas: 130 (preguntas 1493, fallos 784). Latencia mediana 114 ms, p90 218 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 252/709 (36 %) | 187/477 (39 %) | 9 | 223 | 224 | 253 |
| tema | 438/628 (70 %) | 413/557 (74 %) | 7 | 64 | 96 | 461 |
| sentimiento | 426/628 (68 %) | 366/525 (70 %) | 1 | 102 | 110 | 415 |
| relevante sí/no | 638/709 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 15 | 39 | 161 | 5 |
| MEDIA | 2 | 26 | 170 | 3 |
| BAJA | 0 | 14 | 164 | 15 |
| NINGUNA | 1 | 1 | 46 | 47 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-30 | Reglamentan pensión por consumo: Afiliados pagarían a las AFP una comisión adicional por … | MEDIA / Dólar y BCRP / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.72 / 1.00 / 0.99 |
| 2026-12-30 | Buenaventura y su plan por US$ 46.9 millones para La Zanja: los cambios en mina de oro | MEDIA / Minería y metales / POSITIVO | MEDIA / Minería y metales / NEUTRO | 0.84 / 0.98 / 0.94 |
| 2026-12-30 | SBS establece reglas para que aportes por consumo se administren con transparencia | MEDIA / Dólar y BCRP / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.96 / 0.99 / 0.99 |
| 2026-12-30 | ¿Por qué la plata se desploma un 40% y apunta a su peor año desde 1981? Estas son las pro… | ALTA / Minería y metales / NEGATIVO | BAJA / Minería y metales / NEUTRO | 0.76 / 1.00 / 0.91 |
| 2026-12-30 | Construcción 2027: este grupo moverá la aguja en el norte y un proyecto lo “acompañará” | BAJA / Economía y fiscal / NEUTRO | BAJA / Energía / NEUTRO | 0.86 / 0.70 / 0.83 |
| 2026-12-30 | Wall Street abre mixto, casi plano, a la espera de las actas de la Fed | ALTA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.97 / 0.97 / 1.00 |
| 2026-12-30 | China prepara represalias limitadas ante nuevas restricciones de EE.UU. a los chips | ALTA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.62 / 0.80 / 1.00 |
| 2026-12-30 | La paradoja de la IA, según BofA: tanto su éxito como su fracaso podrían sacudir los merc… | ALTA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.79 / 0.63 / 1.00 |
| 2026-12-30 | Ciberataques con IA a bancos: ¿cómo evitar quedarte sin medios de pago ante una falla dig… | MEDIA / Dólar y BCRP / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 0.96 / 0.98 |
| 2026-12-30 | Panamá Exporta llegará a Lima con empresas de Zona Libre de Colón para impulsar negocios | BAJA / Mundo / NEUTRO | BAJA / Bolsa y empresas / POSITIVO | 0.95 / 0.73 / 0.58 |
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
