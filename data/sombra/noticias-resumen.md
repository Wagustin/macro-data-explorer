# Sombra de clasificación de noticias

Generado 2026-12-30 12:32 UTC. Modelo en sombra: nvidia/nemotron-3.5-decision-8b. Datos desde 2026-12-17.
Acuerdo con producción, no precisión: producción no es la verdad. Para decidir, revisar a mano una muestra de los desacuerdos.

## Últimos 7 días

Titulares comparados: 202. Corridas: 66 (preguntas 674, fallos 472). Latencia mediana 116 ms, p90 214 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 87/202 (43 %) | 65/130 (50 %) | 2 | 70 | 57 | 73 |
| tema | 146/185 (79 %) | 140/169 (83 %) | 1 | 15 | 34 | 135 |
| sentimiento | 144/185 (78 %) | 129/164 (79 %) | 0 | 21 | 23 | 141 |
| relevante sí/no | 182/202 (90 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 4 | 7 | 31 | 0 |
| MEDIA | 0 | 11 | 53 | 0 |
| BAJA | 0 | 4 | 64 | 9 |
| NINGUNA | 1 | 0 | 10 | 8 |

## Desde el inicio

Titulares comparados: 659. Corridas: 128 (preguntas 1443, fallos 784). Latencia mediana 114 ms, p90 222 ms.

| Campo | Acuerdo | Con confianza >= 0,8 | <0,5 | 0,5-0,8 | 0,8-0,95 | >=0,95 |
|---|---|---|---|---|---|---|
| relevancia | 231/659 (35 %) | 173/447 (39 %) | 9 | 203 | 205 | 242 |
| tema | 406/582 (70 %) | 385/520 (74 %) | 5 | 57 | 96 | 424 |
| sentimiento | 388/582 (67 %) | 330/483 (68 %) | 1 | 98 | 100 | 383 |
| relevante sí/no | 589/659 (89 %) | | | | | |

Relevancia (filas: producción; columnas: sombra)

| | ALTA | MEDIA | BAJA | NINGUNA |
|---|---|---|---|---|
| ALTA | 12 | 36 | 155 | 5 |
| MEDIA | 2 | 22 | 152 | 3 |
| BAJA | 0 | 13 | 156 | 14 |
| NINGUNA | 1 | 1 | 46 | 41 |

## Desacuerdos recientes (máx. 25)

| Fecha | Titular | Producción (rel / tema / sent.) | Sombra (rel / tema / sent.) | Confianza |
|---|---|---|---|---|
| 2026-12-30 | Construcción crecería por debajo del 10% por tercer mes, pero aún es el que más “brilla” | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.94 / 1.00 / 0.65 |
| 2026-12-30 | Puerto de Chancay se aleja cada vez más de Paita y se “aferra” al segundo lugar | BAJA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.76 / 0.88 / 0.83 |
| 2026-12-30 | Sector público con nuevo horario: laborará de 7 de la mañana a 3 de la tarde desde 2027 | NINGUNA / - / - | BAJA / Economía y fiscal / NEUTRO | 0.96 / 0.99 / 1.00 |
| 2026-12-30 | Empresas de construcción mantienen optimismo, pero un grupo resalta: ¿se mantendrá en 202… | MEDIA / Economía y fiscal / POSITIVO | BAJA / Bolsa y empresas / NEUTRO | 0.64 / 0.96 / 0.89 |
| 2026-12-30 | Bonos para ejecutivos de AFP dependerán de rentabilidad de fondos: ¿puede haber recortes? | MEDIA / Economía y fiscal / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.92 / 0.58 / 1.00 |
| 2026-12-30 | Aeropuertos Andinos acelerará ejecución de su plan de modernización: la ruta del 2027 | MEDIA / Bolsa y empresas / POSITIVO | BAJA / Bolsa y empresas / NEUTRO | 0.53 / 0.94 / 0.62 |
| 2026-12-30 | Shadow AI: trabajadores en Perú usan IA con cuentas personales y nadie sabe qué datos sub… | BAJA / Mundo / NEUTRO | BAJA / Bolsa y empresas / NEUTRO | 0.96 / 0.57 / 0.99 |
| 2026-12-30 | Tras Torre Rosales y la ciudad aeropuerto, Grupo Flesan busca nuevos sectores para crecer… | MEDIA / Bolsa y empresas / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.59 / 1.00 / 0.95 |
| 2026-12-30 | Nuevo mall en Lima Norte: Los Olivos tendrá centro comercial de S/ 300 millones en 2027 | MEDIA / Bolsa y empresas / POSITIVO | BAJA / Bolsa y empresas / POSITIVO | 0.95 / 0.53 / 0.74 |
| 2026-12-30 | Laive compra el 100% de la fabricante de Musa y Don Rolo: lo que se sabe de la operación | MEDIA / Bolsa y empresas / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.88 / 1.00 / 0.99 |
| 2026-12-30 | Chile concentra el 60% de las exportaciones peruanas de trusas: ¿cuánto se vendió en 2026? | MEDIA / Mundo / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.97 / 0.83 / 0.99 |
| 2026-12-30 | OxI “Exprés” movería más de S/ 1,000 millones en 2027, pero necesitaría estos cambios | MEDIA / Bolsa y empresas / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.58 / 0.85 / 0.89 |
| 2026-12-30 | El Niño abre la puerta a “nuevo” agro, pero no con cultivos distintos: la apuesta | MEDIA / Economía y fiscal / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.74 / 1.00 / 0.89 |
| 2026-12-30 | Perupetro aprobó cuatro contratos para lotes este año: tres esperan decreto que los gatil… | ALTA / Energía / POSITIVO | MEDIA / Energía / NEUTRO | 0.61 / 0.98 / 0.97 |
| 2026-12-30 | ¿Vuelve el horario de verano a Perú? proponen adelantar los relojes por 60 minutos | NINGUNA / - / - | BAJA / Energía / NEUTRO | 0.80 / 0.87 / 1.00 |
| 2026-12-30 | Delta busca extender sus alas en Perú: ¿qué rutas podría ampliar en 2027? | MEDIA / Bolsa y empresas / POSITIVO | MEDIA / Bolsa y empresas / NEUTRO | 0.55 / 0.82 / 0.87 |
| 2026-12-30 | Venta de acceso anticipado a publicaciones de Donald Trump sería ilegal, según juez de EE… | BAJA / Mundo / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.66 / 0.85 / 1.00 |
| 2026-12-30 | ¿Buscas empleo? Avisos que exigen competencias en IA se triplican y estas áreas son la cl… | MEDIA / Economía y fiscal / POSITIVO | BAJA / Economía y fiscal / NEUTRO | 0.99 / 0.88 / 0.98 |
| 2026-12-30 | La australiana de lentes de sol que mira más allá de las ópticas: ¿qué ve en Perú? | BAJA / Bolsa y empresas / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.98 / 0.85 / 0.99 |
| 2026-12-30 | Lluvias por “El Niño” despiertan la alerta en Gamarra, Mesa Redonda y Jirón de la Unión | BAJA / Economía y fiscal / NEUTRO | NINGUNA / Mundo / NEUTRO | 0.98 / 0.90 / 0.98 |
| 2026-12-30 | Mercados e indicadores – Hoy miércoles 30 de diciembre | ALTA / Dólar y BCRP / NEUTRO | BAJA / Economía y fiscal / NEUTRO | 0.90 / 0.83 / 1.00 |
| 2026-12-30 | Argentina: dólar blue hoy a cuánto cotiza este miércoles 30 de diciembre | MEDIA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.99 / 0.94 / 1.00 |
| 2026-12-30 | Minam y su nueva apuesta: creará ranking de consultoras ambientales para advertir a empre… | BAJA / Economía y fiscal / NEUTRO | BAJA / Minería y metales / NEUTRO | 0.94 / 0.34 / 0.99 |
| 2026-12-30 | Precio del dólar Perú y tipo de cambio hoy 30 de diciembre del 2026 | ALTA / Dólar y BCRP / NEUTRO | BAJA / Dólar y BCRP / NEUTRO | 0.91 / 1.00 / 1.00 |
| 2026-12-30 | China está a un paso de cumplir su compromiso de compra de soja estadounidense para 2026 | ALTA / Mundo / NEUTRO | MEDIA / Economía y fiscal / NEUTRO | 0.57 / 0.79 / 0.86 |
