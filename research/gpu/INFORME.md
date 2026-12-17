# Refinar el PerData Engine: validación fuera de muestra (CPU) y modelos en GPU (Kaggle)

Fecha: 2026-12-17/18. Solo investigación: el modelo publicado, `api/_lib/engine-params.json` y el boletín no cambian.
Tablas completas: `resultados/OOS.md` (fuera de muestra, por grupo, con IC 95 %) y `resultados/INFORME-evaluate.md`
(tabla clásica de `scripts/backtest-evaluate.js`).

## 0. Línea base reproducida

- Con los artefactos del run del 28-oct (61 activos), `backtest-evaluate.js` da exactamente los MAPE y k80 del informe
  de ese día para naive, v3, TimesFM, Chronos-2, TiRex y las mezclas. La columna «engine» cambia (5,5 → 5,4 a 1 mes,
  17,1 → 15,7 a 6 meses) porque el motor se simplificó el 30-oct (`00dfec53`): ahora el centro es el último cierre más
  TimesFM con `w = min(1, h/36)`.
- Los fallos de octubre de `backtest.yml`: el del 28-oct era `chronos2_epu` (columna `item_id`, ya corregido) y el del
  29-oct era el paso «Evaluar» (`blendEngine` del motor anterior devolvía `null`), resuelto por la simplificación del
  30-oct. El run de hoy (50045910231) pasó entero. No hubo que tocar el workflow.
- El historial de hoy tiene **157 activos** (120 de Lima), no 61: los K vigentes se calibraron con 28 acciones de Lima.
- TimesFM y Chronos-2 corridos en la T4 de Kaggle coinciden con los de GitHub Actions (diferencia máxima 4e-5 de la
  escala de la serie en los 2002 cortes).

## 1. Etapa 1 (CPU): ¿aguantan w y K fuera de muestra?

Método (`scripts/backtest-oos.js`): en cada corte, w y K se ajustan solo con filas cuyo objetivo ya se conocía en ese
origen (ventana creciente). Además, validación por bloques de activos (5 grupos, todo el periodo). IC 95 % por
bootstrap de activos (1000 réplicas). Motor = regla del Engine v6 sobre TimesFM.

| Grupo | Meses | n | MAPE naive | Δ MAPE motor vs naive (IC 95 %) | Δ con w reajustado | Cob. K de hoy | Cob. K temporal | Cob. K bloques |
|---|---|---|---|---|---|---|---|---|
| Lima | 1 | 1490 | 4,1 | 0 (w = 0) | 0 | 85 | 79 | 80 |
| Lima | 12 | 1170 | 19,9 | 0 | 0 | 74 | 82 | 80 |
| Lima | 24 | 727 | 30,6 | 0 | 0,1 | 72 | 86 | 80 |
| Lima | 36 | 275 | 33,8 | 0 | 0 | 69 | 85 | 80 |
| Commodities | 3 | 247 | 11,9 | −0,9 [−1,3; −0,5] | −2,3 | 79 | 86 | 76 |
| Commodities | 6 | 233 | 16,8 | −1,5 [−2,6; −0,3] | +1,1 | 82 | 88 | 77 |
| Commodities | 12 | 195 | 23,2 | −5,3 [−8,7; −2,0] | −1,8 | 85 | 90 | 76 |
| Commodities | 24 | 119 | 31,1 | −17,4 [−29,8; −4,4] | −9,9 | 88 | 90 | 74 |
| Commodities | 36 | 43 | 35,5 | −17,9 [−36,0; −1,6] | −17,9 | 72 | 79 | 75 |
| Divisas | 3 | 143 | 2,7 | 0,0 [−0,5; 0,6] | +3,7 | 87 | 90 | 86 |
| Divisas | 12 | 121 | 5,4 | +0,2 [−4,0; 4,4] | +5,9 | 93 | 97 | 84 |
| Divisas | 24 | 77 | 6,0 | +10,7 [−4,7; 27,7] | +12,7 | 94 | 99 | 86 |
| Divisas | 36 | 33 | 6,5 | +24,2 [−14,8; 65,1] | +24,2 | 94 | 97 | 86 |

48 meses no tiene filas con calibración temporal previa (el primer objetivo a 48 meses es de 2023). Hallazgos:

1. **El centro sí aporta en commodities**: −5 % a 12 meses y −17 % a 24-36 meses frente al último cierre, con IC que
   excluye 0. En Lima el último cierre es correcto (ningún modelo lo bate; Toto-2 22m apenas lo iguala a 24 meses). En divisas ningún modelo
   bate al último cierre a ningún plazo; a 24-36 meses el motor es peor (+11 % y +24 %), pero el IC incluye 0.
2. **Reajustar w por datos no sirve**: el w ajustado fuera de muestra empeora o empata con la regla fija `min(1, h/36)`.
   Se queda la regla.
3. **Las bandas de Lima están mal con el historial actual**: con 120 acciones, el K de hoy cubre 85 % a 1 mes y solo
   69-74 % a 12-36 meses. Un K de Lima recalibrado (`resultados/propuesta-k-lima.json`) cubre 78-83 % en los tres
   periodos de origen (antes de 2022, 2022-23, desde 2023-07) entre 75 y 83 % a 12-48 meses; con el de hoy, 57-77 %. Es la mejora más
   clara y más barata de toda la revisión.
4. **K depende del régimen**: calibrado solo con el pasado, K sale de la volatilidad 2020-22 y sobrecubre después
   (85-99 % a 6-36 meses en commodities y divisas). La cobertura por periodo de commodities va de 63-71 % (antes de
   2022) a 85-94 % (después) con el K de hoy y con uno recalibrado. No propongo cambiar K de commodities ni divisas.

## 2. Etapa 2 (GPU Kaggle): candidatos zero-shot y fine-tuning

Corridas (Tesla T4, cuota medida por sesión): zero-shot de 6 modelos en 2002 cortes, 240 s de script (5 min de reloj);
fine-tuning de 3 variantes x 3 pliegues, 660 s (12 min). Total ≈ 17 min de sesión GPU. Las pruebas de código se hicieron
en kernels de CPU (sin gastar GPU). El CLI no informa la cuota restante.

MAPE del modelo solo (sin la regla del motor) en las filas fuera de muestra; en negrita lo que mejora al último cierre:

| Grupo | Meses | naive | TimesFM | Chronos-2 | Bolt-base | TiRex-2 | Toto-2 22m | Toto-2 313m |
|---|---|---|---|---|---|---|---|---|
| Lima | 12 | 19,9 | 21,6 | 21,7 | 22,3 | 21,1 | 20,4 | 20,8 |
| Lima | 24 | 30,6 | 32,4 | 32,4 | 34,3 | 32,8 | **30,2** | 30,5 |
| Commodities | 6 | 16,8 | **16,3** | 17,4 | 17,5 | **16,0** | **16,6** | 17,0 |
| Commodities | 12 | 23,2 | **20,7** | 23,7 | 23,6 | **20,8** | **22,5** | **22,5** |
| Commodities | 24 | 31,1 | **24,8** | **27,8** | **28,2** | **25,8** | **27,4** | **28,0** |
| Commodities | 36 | 35,5 | **29,2** | **33,1** | **33,3** | **32,3** | **33,7** | **35,0** |
| Divisas | 12 | 5,4 | 5,9 | 6,0 | 5,9 | 5,7 | 5,6 | 5,7 |
| Divisas | 24 | 6,0 | 7,2 | 7,4 | 6,5 | 6,7 | 6,8 | 6,7 |

Con la regla del motor y los mismos cortes, **ningún candidato pasa la regla de adopción frente a TimesFM** (ni 1-12 ni
12-48 meses, en ningún grupo). Toto-2 tiene el mejor MAPE crudo global a 24-48 meses, pero lo gana en Lima, donde el
motor no usa modelo; en commodities es peor que TimesFM (MAPE mediano +1 a +19 % a 12-36 meses; IC del MAPE medio sobre 0).

Fine-tuning (pliegues 2022-01 / 2023-07 / 2025-01, parada temprana con 24 meses retenidos). Dentro de cada pliegue la
pérdida de validación sí bajó (TimesFM: 0,218 → 0,212, 0,273 → 0,247 y 0,173 → 0,167), pero eso no se tradujo en
mejores pronósticos fuera de muestra:

| Afinado vs base, mismos 1370 cortes | Dentro del motor (commodities, 12-36 m) | Modelo solo | Veredicto |
|---|---|---|---|
| Chronos-2 LoRA | +0,1 a +2 % MAPE mediano (+13 % a 48 m); peor a 36 m (IC [0,3; 5,0]) | mejora 4-12 % en Lima a 6-12 meses (se acerca al último cierre) | no |
| Chronos-2 completo | −2 a +5 %; peor a 36 m (IC [0,9; 6,8]) | peor a 1 mes (+18 %, IC sobre 0) | no |
| TimesFM LoRA | +6 a +14 %; peor a 12 y 36 m (IC sobre 0) | mejora 6-8 % a 3-6 meses en Lima, peor en commodities | no |

El afinado aprende sobre todo «no cambiar» en acciones ilíquidas de Lima, justo donde el motor ya usa el último cierre;
donde el modelo importa (commodities a largo plazo) empeora. **El fine-tuning no mejora fuera de muestra.** En divisas a
24-48 meses TimesFM LoRA mejora la mediana pero empeora la media, con 11 activos: ruido.

## 3. Recomendación para la Etapa 3 (sombra), si Agustín la aprueba

1. **Llevar a sombra**: el K de Lima recalibrado con el historial de 157 activos (`resultados/propuesta-k-lima.json`),
   detrás de un interruptor apagado, durante unas semanas, comparando cobertura real con la de hoy. Commodities y
   divisas siguen con su K.
2. **Pregunta abierta**: `w = 0` para divisas (como Lima). La evidencia va en esa dirección pero el IC incluye 0; con más
   meses de datos se puede decidir.
3. **Descartar**: fine-tuning de Chronos-2 y TimesFM; Chronos-Bolt, TiRex-2 y Toto-2 como sustitutos de TimesFM;
   reajustar w por datos. Sundial, Cisco TSM y Granite TTM no corrieron (ver README).
4. Repetir este backtest cada trimestre: con un K que depende del régimen, la calibración vieja se degrada.

## Preguntas para Agustín

- ¿Apruebas la sombra del K de Lima (punto 1)?
- La web nombra «TimesFM» en `index.html:1127` y `metodologia.html:294-298`, aunque una regla anotada decía no nombrarlo.
  ¿Cuál es la regla vigente? No lo toqué.
