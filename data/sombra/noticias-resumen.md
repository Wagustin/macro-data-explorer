# Sombra de clasificación de noticias

Generado 2026-12-17 16:03 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 166. Corridas: 4 (preguntas 166, fallos 0). Latencia mediana 95 ms, p90 196 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 54/166 (33 %) | 35/111 (32 %) | 5 | 50 | 50 | 61 |
| tema | 82/146 (56 %) | 79/126 (63 %) | 1 | 19 | 26 | 100 |
| sentimiento | 86/146 (59 %) | 74/123 (60 %) | 1 | 22 | 36 | 87 |
| relevante sí/no | 147/166 (89 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 3 | 16 | 39 | 2 |
| MEDIA | 1 | 6 | 33 | 1 |
| BAJA | 0 | 4 | 35 | 3 |
| NINGUNA | 0 | 1 | 12 | 10 |

## Desde el inicio

Titulares comparados: 166. Corridas: 4 (preguntas 166, fallos 0). Latencia mediana 95 ms, p90 196 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 54/166 (33 %) | 35/111 (32 %) | 5 | 50 | 50 | 61 |
| tema | 82/146 (56 %) | 79/126 (63 %) | 1 | 19 | 26 | 100 |
| sentimiento | 86/146 (59 %) | 74/123 (60 %) | 1 | 22 | 36 | 87 |
| relevante sí/no | 147/166 (89 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 3 | 16 | 39 | 2 |
| MEDIA | 1 | 6 | 33 | 1 |
| BAJA | 0 | 4 | 35 | 3 |
| NINGUNA | 0 | 1 | 12 | 10 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-17 | Banco de la Nación sobre suspensión de Págalo.pe: “Se detectó un incidente de ciberseguri… | MEDIA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.66 / 0.86 / 0.98 |
| 2026-12-17 | ¿Cuál es la cotización del dólar hoy jueves 17 de diciembre del 2026? | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.76 / 1.00 / 1.00 |
| 2026-12-17 | Cronograma de pago del Reintegro 6 del Fonavi empieza hoy: Las fechas, según el Banco de … | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 1.00 / 0.98 |
| 2026-12-17 | El Niño le restaría velocidad a la inversión privada, ¿pero cuándo retomará impulso? | ALTA / Economía y fiscal / NEGATIVO | MEDIA / Economía y fiscal / NEUTRO | 0.88 / 0.99 / 0.65 |
| 2026-12-17 | Precio del euro hoy en Perú: cotización de apertura del 17 de diciembre | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.99 / 0.94 / 1.00 |
| 2026-12-17 | El mercado asegurador supera los S/ 21.390 millones y crece por los seguros de vida: ¿qué… | ALTA / Bolsa y empresas / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.97 / 0.99 / 0.53 |
| 2026-12-17 | Petroperú logra financiamiento de hasta US$ 2 000 millones de la banca internacional para… | ALTA / Energía / POSITIVO | MEDIA / Economía y fiscal / POSITIVO | 0.89 / 0.47 / 0.59 |
| 2026-12-17 | Oro vs. bitcoin: la amenaza de la IA puede favorecer al metal precioso, según Citi | ALTA / Minería y metales / POSITIVO | BAJA / Minería y metales / NEUTRO | 0.98 / 0.94 / 1.00 |
| 2026-12-17 | ¿Cómo cobrar el Reintegro 6 del Fonavi? Los pasos para acercarse hoy al Banco de la Nación | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 1.00 |
| 2026-12-17 | ¿Es momento de salir de Wall Street? UBS responde con 100 años de historia | ALTA / Bolsa y empresas / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.91 / 0.99 / 1.00 |
| 2026-12-17 | Bono FEN de S/200: La consulta con DNI para beneficiarios se activaría esta semana | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.94 / 1.00 / 0.94 |
| 2026-12-17 | Los papeles de Epstein por desclasificar incluyen informes sobre Trump, según The New Yor… | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.96 / 1.00 / 1.00 |
| 2026-12-17 | Irán dice que tres petroleros chocaron con minas en Ormuz y que derribó un dron de EE. UU. | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEUTRO | 0.75 / 0.98 / 0.97 |
| 2026-12-17 | Uber cierra sus oficinas en Perú: empresa de transporte tiene una fuerte competencia en e… | MEDIA / Bolsa y empresas / NEGATIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.58 / 0.99 / 0.80 |
| 2026-12-17 | Bono Preventivo FEN de S/200: ¿Cuándo se pagará y quiénes son beneficiarios? | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.86 / 1.00 / 0.94 |
| 2026-12-17 | Bolsa de Valores de Lima presenta índices positivos en sintonía con Wall Street | ALTA / Bolsa y empresas / POSITIVO | BAJA / Bolsa y empresas / POSITIVO | 0.93 / 1.00 / 1.00 |
| 2026-12-17 | Heineken denunció a Backus ante Indecopi: ¿Se destapa una disputa entre cerveceras? Clave… | ALTA / Bolsa y empresas / NEGATIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.72 / 0.98 / 1.00 |
| 2026-12-17 | Precio del dólar hoy en Perú: Así se cotiza el tipo de cambio este 17 de diciembre | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.82 / 1.00 / 1.00 |
| 2026-12-17 | Navidad 2026: cuatro de cada 10 limeños gastarán menos de S/ 200 en regalos | MEDIA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 1.00 / 0.94 |
| 2026-12-17 | Fonavi: estos son los requisitos para que herederos de fallecidos puedan cobrar aportes | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 1.00 / 1.00 |
| 2026-12-17 | Perú: exportaciones mineras rompen récord histórico a setiembre y crecen 47.9% | ALTA / Minería y metales / POSITIVO | MEDIA / Minería y metales / POSITIVO | 0.58 / 0.97 / 1.00 |
| 2026-12-17 | Diez datos clave de la relación comercial entre Colombia y Estados Unidos | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 0.94 / 1.00 |
| 2026-12-17 | Estados Unidos acusa a miembros del Cártel Jalisco Nueva Generación de tráfico y fraude | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.82 / 1.00 / 1.00 |
| 2026-12-17 | Las altas temperaturas cambian las preferencias de vestimenta y plantean retos al sector … | ALTA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.58 / 0.98 / 0.97 |
| 2026-12-17 | Chofer de la empresa Nuevo Perú fue asesinado en Pachacámac: años atrás se presentó a Yo … | ALTA / Economía y fiscal / NEUTRO | NINGUNA / Bolsa y empresas / NEUTRO | 1.00 / 0.75 / 0.99 |
