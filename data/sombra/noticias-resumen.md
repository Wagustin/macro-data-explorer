# Sombra de clasificación de noticias

Generado 2027-01-01 13:01 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 511. Corridas: 67 (preguntas 840, fallos 329). Latencia mediana 113 ms, p90 240 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 223/511 (44 %) | 167/353 (47 %) | 3 | 155 | 178 | 175 |
| tema | 349/458 (76 %) | 328/412 (80 %) | 5 | 41 | 69 | 343 |
| sentimiento | 355/458 (78 %) | 321/397 (81 %) | 1 | 60 | 75 | 322 |
| relevante sí/no | 474/511 (93 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 15 | 25 | 82 | 1 |
| MEDIA | 0 | 24 | 135 | 0 |
| BAJA | 0 | 9 | 142 | 16 |
| NINGUNA | 1 | 0 | 19 | 42 |

## Desde el inicio

Titulares comparados: 968. Corridas: 147 (preguntas 1753, fallos 785). Latencia mediana 112.5 ms, p90 232 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 367/968 (38 %) | 275/670 (41 %) | 10 | 288 | 326 | 344 |
| tema | 609/855 (71 %) | 573/763 (75 %) | 9 | 83 | 131 | 632 |
| sentimiento | 599/855 (70 %) | 522/716 (73 %) | 2 | 137 | 152 | 564 |
| relevante sí/no | 881/968 (91 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 23 | 54 | 206 | 6 |
| MEDIA | 2 | 35 | 234 | 3 |
| BAJA | 0 | 18 | 234 | 21 |
| NINGUNA | 1 | 1 | 55 | 75 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2027-01-01 | AAP: Comercio automotor creció 24.34% de enero a octubre de 2026 | MEDIA / Bolsa y empresas / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.82 / 1.00 / 0.95 |
| 2027-01-01 | El Niño: ¿cuándo pueden las empresas incumplir contratos sin pagar penalidades? | MEDIA / Economía y fiscal / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.85 / 0.92 / 0.99 |
| 2027-01-01 | Medicinas y días sin trabajar: ¿cuánto le cuesta a una familia enfermarse de dengue? | BAJA / Economía y fiscal / NEGATIVO | BAJA / Economía y fiscal / NEUTRO | 0.98 / 1.00 / 0.99 |
| 2027-01-01 | 7 claves que marcarán el rumbo de la economía peruana en 2027 | ALTA / Economía y fiscal / NEUTRO | MEDIA / Economía y fiscal / NEUTRO | 0.56 / 1.00 / 1.00 |
| 2027-01-01 | Covisol y nuevas obras en Autopista del Sol: S/ 29.7 millones por ejecutar, ¿qué cambiará? | BAJA / Bolsa y empresas / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.68 / 0.98 / 0.97 |
| 2027-01-01 | Servicios es el protagonista: sector llega a 2.4 millones de empleos, ¿qué rubro destacó? | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.97 / 1.00 / 0.80 |
| 2027-01-01 | Civa proyecta crecer 15% este 2027 y evalúa nuevas rutas pese al impacto de El Niño | MEDIA / Bolsa y empresas / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.67 / 0.97 / 0.59 |
| 2027-01-01 | Precio del dólar Perú y tipo de cambio hoy 01 de enero del 2027 | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.81 / 0.99 / 1.00 |
| 2027-01-01 | Argentina: dólar blue hoy a cuánto cotiza este viernes 01 de enero | MEDIA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.99 / 0.92 / 1.00 |
| 2027-01-01 | Hugo Perea, economista jefe para Perú del BBVA Research: “Anticipamos solo un ajuste del … | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.94 / 0.52 / 1.00 |
| 2027-01-01 | En su primera misa del 2027, el papa León XIV pide desarmar la tecnología y prevenir los … | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.89 / 1.00 / 1.00 |
| 2027-01-01 | Pistas regionales | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.96 / 1.00 / 1.00 |
| 2027-01-01 | Bonos del Fondo Mivivienda aumentarán en el 2027 con nuevo valor de la UIT | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.75 / 1.00 / 0.98 |
| 2027-01-01 | AAP: comercio automotor creció 24.34% entre enero y octubre de 2026 | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / POSITIVO | 0.75 / 1.00 / 0.96 |
| 2027-01-01 | Cinco claves para preparar tu negocio ante los desafíos de los próximos meses | BAJA / Economía y fiscal / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.61 / 0.67 / 1.00 |
| 2027-01-01 | Donald Trump prohíbe el ingreso de vehículos chinos a Estados Unidos hasta 2042: Pekín ad… | ALTA / Mundo / NEGATIVO | MEDIA / Mundo / NEUTRO | 0.73 / 0.65 / 0.99 |
| 2027-01-01 | CMP reporta que el dengue en médicos se duplicó en diciembre, alerta 4 casos graves y exi… | NINGUNA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.86 / 0.95 / 0.99 |
| 2027-01-01 | Minem aprueba Plan de Transmisión Eléctrica 2027-2036 con 17 proyectos vinculantes | ALTA / Energía / NEUTRO | BAJA / Energía / NEUTRO | 0.91 / 1.00 / 0.91 |
| 2027-01-01 | La IA ampliará la automatización, pero las fábricas sin humanos aún están lejos: Siemens | BAJA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.93 / 0.85 / 1.00 |
| 2027-01-01 | Precio del dólar hoy en Perú, viernes 1 de enero: revisa el tipo de cambio en bancos y ca… | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.85 / 1.00 / 1.00 |
| 2027-01-01 | Precio del dólar en Perú del viernes 1 de enero: revisa el tipo de cambio | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.84 / 1.00 / 1.00 |
| 2027-01-01 | Año Nuevo 2027: ¿qué centros comerciales de Lima abrirán el 1 de enero y cuáles serán sus… | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.74 / 0.60 / 0.99 |
| 2027-01-01 | Cementos Pacasmayo formaliza ante la SEC su salida de la Bolsa de Nueva York | ALTA / Bolsa y empresas / NEUTRO | MEDIA / Bolsa y empresas / NEUTRO | 0.61 / 1.00 / 1.00 |
| 2027-01-01 | “No es peligroso mientras lo sepamos”: Trump confirmó alerta de Israel por posibles ataqu… | ALTA / Mundo / NEGATIVO | NINGUNA / Mundo / NEUTRO | 0.68 / 1.00 / 1.00 |
| 2027-01-01 | Miguel Díaz-Canel cree que las "contradicciones" con EE. UU. podrían abordarse desde el "… | ALTA / Mundo / NEUTRO | BAJA / Mundo / NEUTRO | 0.98 / 1.00 / 1.00 |
