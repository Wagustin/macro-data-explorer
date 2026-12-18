# Sombra de clasificación de noticias

Generado 2026-12-18 06:32 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 281. Corridas: 10 (preguntas 281, fallos 0). Latencia mediana 101 ms, p90 199 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 95/281 (34 %) | 70/197 (36 %) | 5 | 79 | 86 | 111 |
| tema | 158/248 (64 %) | 148/214 (69 %) | 2 | 32 | 39 | 175 |
| sentimiento | 152/248 (61 %) | 125/201 (62 %) | 1 | 46 | 53 | 148 |
| relevante sí/no | 255/281 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 5 | 21 | 72 | 2 |
| MEDIA | 2 | 6 | 58 | 1 |
| BAJA | 0 | 7 | 63 | 3 |
| NINGUNA | 0 | 1 | 19 | 21 |

## Desde el inicio

Titulares comparados: 281. Corridas: 10 (preguntas 281, fallos 0). Latencia mediana 101 ms, p90 199 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 95/281 (34 %) | 70/197 (36 %) | 5 | 79 | 86 | 111 |
| tema | 158/248 (64 %) | 148/214 (69 %) | 2 | 32 | 39 | 175 |
| sentimiento | 152/248 (61 %) | 125/201 (62 %) | 1 | 46 | 53 | 148 |
| relevante sí/no | 255/281 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 5 | 21 | 72 | 2 |
| MEDIA | 2 | 6 | 58 | 1 |
| BAJA | 0 | 7 | 63 | 3 |
| NINGUNA | 0 | 1 | 19 | 21 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-18 | III Club del Talento: El nuevo orden del trabajo hacia el 2027 | ALTA / Bolsa y empresas / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.95 / 0.79 / 1.00 |
| 2026-12-18 | Energía renovable 24/7: el nuevo estándar en la descarbonización industrial | BAJA / Mundo / NEUTRO | BAJA / Energía / NEUTRO | 0.81 / 1.00 / 0.98 |
| 2026-12-18 | ProInversión firma concesión de PTAR Cajamarca para recuperar sus ríos | ALTA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.87 / 0.60 / 0.95 |
| 2026-12-18 | Consejo Fiscal alerta sobre riesgos para la consolidación fiscal y cuestiona la credibili… | MEDIA / Bolsa y empresas / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.74 / 1.00 / 0.77 |
| 2026-12-18 | III AI &amp; Tech Sessions 2026: La nueva fase de la IA | MEDIA / Energía / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 0.82 / 1.00 |
| 2026-12-18 | Global66: “El primer año tendremos 25,000 clientes transaccionando en la bolsa de Nueva Y… | BAJA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.91 / 1.00 / 0.97 |
| 2026-12-18 | Precio del dólar hoy en Perú, viernes 18 de diciembre: revisa el tipo de cambio en bancos… | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.85 / 0.99 / 1.00 |
| 2026-12-18 | El cobre apunta a cerrar la semana al alza tras repunte de acciones de IA y toma de ganan… | ALTA / Minería y metales / POSITIVO | BAJA / Minería y metales / POSITIVO | 0.66 / 1.00 / 0.64 |
| 2026-12-18 | Netflix ofrecerá acceso gratuito al Mundial 2030 y 2034 en bares y restaurantes de EE.UU. | NINGUNA / Mundo / NEUTRO | NINGUNA / Bolsa y empresas / NEUTRO | 0.79 / 0.84 / 0.99 |
| 2026-12-18 | Defensoría del Pueblo alerta deficiencias en concesión del Metropolitano que afectan a pa… | BAJA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.85 / 0.60 / 1.00 |
| 2026-12-18 | Precio del dólar del viernes 18 de diciembre: conoce cuál fue el tipo de cambio | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.95 / 1.00 / 1.00 |
| 2026-12-18 | Gas natural llegará a 20 mil hogares del sur del Perú a fines de 2028: Cusco, Puno y Huan… | MEDIA / Energía / POSITIVO | BAJA / Energía / POSITIVO | 0.95 / 1.00 / 0.56 |
| 2026-12-18 | Contraloría investiga contratos ‘a dedo’ por casi S/94 millones del GORE Piura a empresa … | BAJA / Bolsa y empresas / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.77 / 0.87 / 0.97 |
| 2026-12-18 | China enfrentará a un Congreso de EE.UU. más agresivo pese a la tregua comercial entre Xi… | ALTA / Mundo / NEGATIVO | BAJA / Mundo / NEUTRO | 0.86 / 0.80 / 0.99 |
| 2026-12-18 | La stablecoin de la familia Trump pierde un tercio de su oferta en circulación en solo un… | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 0.64 / 1.00 |
| 2026-12-18 | Perú y Corea suscriben memorándum sobre cooperación para promoción del comercio | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 0.92 / 0.65 |
| 2026-12-18 | Certificación y previsión presupuestaria para gastos corrientes e inversiones | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.76 / 1.00 / 1.00 |
| 2026-12-18 | MEF impulsará una reforma para acelerar los trámites e impulsar el crecimiento de la inve… | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.70 / 1.00 / 0.95 |
| 2026-12-18 | Gobierno dará bonos de S/200 y S/500 para proteger a las familias frente al fenómeno El N… | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.74 / 1.00 / 0.90 |
| 2026-12-18 | Fondo CRECER adjudica S/520,7 millones en garantías para las MYPE en sus primeras subastas | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.78 / 0.99 / 0.77 |
| 2026-12-18 | Perú fortalece su agenda de inversiones y reformas económicas en encuentro de alto nivel … | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 0.99 / 0.55 |
| 2026-12-18 | Gobierno articula acciones con autoridades electas para hacer frente al fenómeno El Niño … | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 0.99 / 1.00 |
| 2026-12-18 | Ministro de Economía y Finanzas: “La inclusión social está en la agenda del MEF” | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 0.99 |
| 2026-12-18 | MEF: Autorizan créditos suplementarios y transferencias por más de S/1 154 millones para … | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.65 / 1.00 / 0.96 |
| 2026-12-18 | MEF compartió en la OCDE experiencia peruana sobre financiamiento de desarrollo sostenible | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 1.00 / 0.99 / 0.99 |
