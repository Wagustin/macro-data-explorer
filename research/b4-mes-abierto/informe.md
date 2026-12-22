# B4: mes abierto frente a mes cerrado

Fecha del informe: 22-dic-2026. Último dato usado: PEN hasta 2026-12-21; COBRE, ORO, PLATA, ZINC y WTI hasta 2026-12-18 (fuente: `data/official/bcrp-daily.json`, series diarias BCRP).

Esto es solo una medición. No se ha cambiado el motor, las bandas, K, w ni nada que publique la web. Reproducible con `node research/b4-mes-abierto/medir.mjs [ruta-al-json]`, sin red.

## Qué se midió

- Para cada serie, los 179 meses completos de la historia (2012-01 a 2026-11). Se excluye 2026-12 porque es el mes en curso.
- Para cada día hábil con dato de esos meses: `r = ln(cierre_fin_de_mes / valor_d)`, con la fracción del mes transcurrida `f = (día - 1) / días_del_mes`, agrupada en deciles (0-10 %, ..., 90-100 %).
- `sigma_1` = desviación típica de los retornos mensuales completos `ln(cierre_t / cierre_t-1)` de la misma serie.
- Escenarios bajo paseo aleatorio, tal como se pidió: `sigma_h cerrado = sigma_1 * sqrt(h)` frente a `sigma_h abierto = sqrt(sigma_1^2 * h + var(r | f))`, con `var(r | f)` del decil que contiene f (f = 0,25, 0,5 y 0,75 caen en los deciles 20-30, 50-60 y 70-80 %).

## Conclusión medida

- **Para h = 1 importa mucho.** Si el precio de mitad de mes se trata como cierre, la desviación típica del horizonte sube entre un 8 % y un 34 % según la fracción del mes y la serie. Con f = 0,25 sube un 22 % a un 34 %; con f = 0,75, un 8 % a un 11 %.
- **Para h = 12 importa poco.** El aumento queda entre el 0,7 % y el 3,3 %.
- **Para h = 3** el efecto es intermedio: entre el 8 % y el 12 % con f = 0,25, y menos de un 4 % con f = 0,75.
- El ruido extra que mete un precio de mitad de mes disminuye con la fracción transcurrida: la desviación típica de r baja de unas 0,95-0,98 desviaciones mensuales al inicio del mes a unas 0,17-0,31 al final, en todas las series. Coincide con el patrón de un paseo aleatorio (sd ~ sigma_1 * sqrt(1 - f)).

## Límites de lo medido

- Las series son BCRP internacionales (cobre, oro, plata, zinc, WTI) y el PEN. No son las series que usa el motor (acciones SMV, por ejemplo). Son un proxy de la magnitud, no una prueba sobre el producto.
- La fórmula de escenarios es la especificada: aditiva, bajo paseo aleatorio y sin modelar el desplazamiento temporal del horizonte. Si el plazo real es h - f, o h + (1 - f) según la convención del motor, la diferencia no está medida aquí.
- Los días de un mismo mes están correlacionados entre sí, así que el `n` de cada decil sobrestima la información independiente. No se afirma significancia estadística.

## Opciones (no aplicadas)

Ninguna de estas opciones se ha aplicado. Decide Agustín.

a) **Etiquetar el objetivo como «cierre de mes».** Solo cambia la presentación: el usuario sabe que el objetivo es un cierre de mes. No cambia el cálculo.

b) **Usar solo meses cerrados como base.** El último punto del mes en curso no entra como base. Elimina el sesgo de f, a costa de perder hasta un mes de información reciente. Es la opción más directa para h = 1.

c) **Escalar la banda por la fracción de mes.** Ensanchar la banda según la varianza residual `var(r | f)` de la tabla anterior. Compensa el ruido extra, pero añade una fórmula que hay que validar contra los aciertos antes de usarla.

## Tablas por serie

Cada serie tiene: la desviación típica de r y la media de |r| por decil, la razón con sigma_1, y los escenarios por horizonte (h = 1, 3, 12) y fracción (f = 0,25, 0,5, 0,75).


### PEN  (meses completos: 179, 2012-01 a 2026-11; último dato: 2026-12-21; sigma_1 = 0.0164)
| Fracción del mes | n | desv. r | media abs. r | desv. r / sigma_1 |
|---|---|---|---|---|
| 0-10 % | 408 | 0.0156 | 0.0117 | 0.950 |
| 10-20 % | 380 | 0.0142 | 0.0110 | 0.867 |
| 20-30 % | 354 | 0.0146 | 0.0111 | 0.891 |
| 30-40 % | 384 | 0.0125 | 0.0094 | 0.759 |
| 40-50 % | 371 | 0.0125 | 0.0093 | 0.761 |
| 50-60 % | 374 | 0.0109 | 0.0085 | 0.665 |
| 60-70 % | 385 | 0.0096 | 0.0071 | 0.587 |
| 70-80 % | 363 | 0.0081 | 0.0058 | 0.491 |
| 80-90 % | 367 | 0.0057 | 0.0037 | 0.345 |
| 90-100 % | 326 | 0.0028 | 0.0013 | 0.171 |
| h | f | sigma_h cerrado | sigma_h abierto | diferencia % |
|---|---|---|---|---|
| 1 | 0.25 | 0.0164 | 0.0220 | 33.96 |
| 3 | 0.25 | 0.0284 | 0.0320 | 12.47 |
| 12 | 0.25 | 0.0568 | 0.0587 | 3.26 |
| 1 | 0.5 | 0.0164 | 0.0197 | 20.07 |
| 3 | 0.5 | 0.0284 | 0.0304 | 7.11 |
| 12 | 0.5 | 0.0568 | 0.0579 | 1.82 |
| 1 | 0.75 | 0.0164 | 0.0183 | 11.41 |
| 3 | 0.75 | 0.0284 | 0.0295 | 3.94 |
| 12 | 0.75 | 0.0568 | 0.0574 | 1.00 |

### COBRE  (meses completos: 179, 2012-01 a 2026-11; último dato: 2026-12-18; sigma_1 = 0.0552)
| Fracción del mes | n | desv. r | media abs. r | desv. r / sigma_1 |
|---|---|---|---|---|
| 0-10 % | 452 | 0.0531 | 0.0405 | 0.963 |
| 10-20 % | 386 | 0.0494 | 0.0372 | 0.895 |
| 20-30 % | 379 | 0.0454 | 0.0343 | 0.822 |
| 30-40 % | 386 | 0.0415 | 0.0316 | 0.752 |
| 40-50 % | 376 | 0.0371 | 0.0285 | 0.671 |
| 50-60 % | 380 | 0.0330 | 0.0265 | 0.598 |
| 60-70 % | 385 | 0.0285 | 0.0220 | 0.517 |
| 70-80 % | 380 | 0.0219 | 0.0175 | 0.398 |
| 80-90 % | 384 | 0.0154 | 0.0117 | 0.280 |
| 90-100 % | 372 | 0.0100 | 0.0052 | 0.182 |
| h | f | sigma_h cerrado | sigma_h abierto | diferencia % |
|---|---|---|---|---|
| 1 | 0.25 | 0.0552 | 0.0714 | 29.47 |
| 3 | 0.25 | 0.0956 | 0.1058 | 10.70 |
| 12 | 0.25 | 0.1912 | 0.1965 | 2.78 |
| 1 | 0.5 | 0.0552 | 0.0643 | 16.49 |
| 3 | 0.5 | 0.0956 | 0.1011 | 5.78 |
| 12 | 0.5 | 0.1912 | 0.1940 | 1.48 |
| 1 | 0.75 | 0.0552 | 0.0594 | 7.62 |
| 3 | 0.75 | 0.0956 | 0.0981 | 2.60 |
| 12 | 0.75 | 0.1912 | 0.1924 | 0.66 |

### ORO  (meses completos: 179, 2012-01 a 2026-11; último dato: 2026-12-18; sigma_1 = 0.0460)
| Fracción del mes | n | desv. r | media abs. r | desv. r / sigma_1 |
|---|---|---|---|---|
| 0-10 % | 451 | 0.0426 | 0.0328 | 0.926 |
| 10-20 % | 386 | 0.0423 | 0.0324 | 0.918 |
| 20-30 % | 379 | 0.0364 | 0.0284 | 0.791 |
| 30-40 % | 386 | 0.0342 | 0.0265 | 0.742 |
| 40-50 % | 376 | 0.0301 | 0.0229 | 0.654 |
| 50-60 % | 380 | 0.0280 | 0.0207 | 0.608 |
| 60-70 % | 385 | 0.0240 | 0.0175 | 0.521 |
| 70-80 % | 380 | 0.0187 | 0.0139 | 0.406 |
| 80-90 % | 384 | 0.0168 | 0.0119 | 0.365 |
| 90-100 % | 372 | 0.0091 | 0.0043 | 0.198 |
| h | f | sigma_h cerrado | sigma_h abierto | diferencia % |
|---|---|---|---|---|
| 1 | 0.25 | 0.0460 | 0.0587 | 27.48 |
| 3 | 0.25 | 0.0798 | 0.0877 | 9.93 |
| 12 | 0.25 | 0.1595 | 0.1636 | 2.57 |
| 1 | 0.5 | 0.0460 | 0.0539 | 17.01 |
| 3 | 0.5 | 0.0798 | 0.0845 | 5.98 |
| 12 | 0.5 | 0.1595 | 0.1619 | 1.53 |
| 1 | 0.75 | 0.0460 | 0.0497 | 7.92 |
| 3 | 0.75 | 0.0798 | 0.0819 | 2.71 |
| 12 | 0.75 | 0.1595 | 0.1606 | 0.68 |

### PLATA  (meses completos: 179, 2012-01 a 2026-11; último dato: 2026-12-18; sigma_1 = 0.0843)
| Fracción del mes | n | desv. r | media abs. r | desv. r / sigma_1 |
|---|---|---|---|---|
| 0-10 % | 452 | 0.0805 | 0.0618 | 0.955 |
| 10-20 % | 386 | 0.0778 | 0.0588 | 0.923 |
| 20-30 % | 379 | 0.0713 | 0.0545 | 0.846 |
| 30-40 % | 386 | 0.0657 | 0.0520 | 0.779 |
| 40-50 % | 376 | 0.0574 | 0.0432 | 0.680 |
| 50-60 % | 379 | 0.0531 | 0.0389 | 0.629 |
| 60-70 % | 383 | 0.0463 | 0.0334 | 0.549 |
| 70-80 % | 380 | 0.0337 | 0.0248 | 0.400 |
| 80-90 % | 384 | 0.0372 | 0.0224 | 0.442 |
| 90-100 % | 372 | 0.0219 | 0.0082 | 0.259 |
| h | f | sigma_h cerrado | sigma_h abierto | diferencia % |
|---|---|---|---|---|
| 1 | 0.25 | 0.0843 | 0.1105 | 30.99 |
| 3 | 0.25 | 0.1461 | 0.1625 | 11.29 |
| 12 | 0.25 | 0.2921 | 0.3007 | 2.94 |
| 1 | 0.5 | 0.0843 | 0.0996 | 18.16 |
| 3 | 0.5 | 0.1461 | 0.1554 | 6.40 |
| 12 | 0.5 | 0.2921 | 0.2969 | 1.64 |
| 1 | 0.75 | 0.0843 | 0.0908 | 7.69 |
| 3 | 0.75 | 0.1461 | 0.1499 | 2.63 |
| 12 | 0.75 | 0.2921 | 0.2940 | 0.66 |

### ZINC  (meses completos: 179, 2012-01 a 2026-11; último dato: 2026-12-18; sigma_1 = 0.0665)
| Fracción del mes | n | desv. r | media abs. r | desv. r / sigma_1 |
|---|---|---|---|---|
| 0-10 % | 451 | 0.0635 | 0.0512 | 0.955 |
| 10-20 % | 386 | 0.0583 | 0.0474 | 0.877 |
| 20-30 % | 379 | 0.0526 | 0.0420 | 0.791 |
| 30-40 % | 386 | 0.0489 | 0.0396 | 0.736 |
| 40-50 % | 376 | 0.0494 | 0.0403 | 0.742 |
| 50-60 % | 380 | 0.0404 | 0.0334 | 0.608 |
| 60-70 % | 385 | 0.0378 | 0.0304 | 0.569 |
| 70-80 % | 380 | 0.0302 | 0.0248 | 0.454 |
| 80-90 % | 384 | 0.0225 | 0.0179 | 0.339 |
| 90-100 % | 372 | 0.0139 | 0.0076 | 0.208 |
| h | f | sigma_h cerrado | sigma_h abierto | diferencia % |
|---|---|---|---|---|
| 1 | 0.25 | 0.0665 | 0.0848 | 27.50 |
| 3 | 0.25 | 0.1152 | 0.1267 | 9.93 |
| 12 | 0.25 | 0.2304 | 0.2363 | 2.57 |
| 1 | 0.5 | 0.0665 | 0.0778 | 17.01 |
| 3 | 0.5 | 0.1152 | 0.1221 | 5.97 |
| 12 | 0.5 | 0.2304 | 0.2339 | 1.53 |
| 1 | 0.75 | 0.0665 | 0.0731 | 9.83 |
| 3 | 0.75 | 0.1152 | 0.1191 | 3.38 |
| 12 | 0.75 | 0.2304 | 0.2324 | 0.86 |

### WTI  (meses completos: 179, 2012-01 a 2026-11; último dato: 2026-12-18; sigma_1 = 0.1225)
| Fracción del mes | n | desv. r | media abs. r | desv. r / sigma_1 |
|---|---|---|---|---|
| 0-10 % | 451 | 0.1198 | 0.0781 | 0.978 |
| 10-20 % | 386 | 0.1042 | 0.0687 | 0.851 |
| 20-30 % | 379 | 0.0862 | 0.0617 | 0.704 |
| 30-40 % | 386 | 0.0856 | 0.0579 | 0.699 |
| 40-50 % | 376 | 0.0669 | 0.0498 | 0.546 |
| 50-60 % | 379 | 0.0646 | 0.0476 | 0.527 |
| 60-70 % | 383 | 0.0703 | 0.0438 | 0.574 |
| 70-80 % | 380 | 0.0549 | 0.0361 | 0.448 |
| 80-90 % | 384 | 0.0484 | 0.0282 | 0.395 |
| 90-100 % | 372 | 0.0375 | 0.0124 | 0.306 |
| h | f | sigma_h cerrado | sigma_h abierto | diferencia % |
|---|---|---|---|---|
| 1 | 0.25 | 0.1225 | 0.1498 | 22.29 |
| 3 | 0.25 | 0.2122 | 0.2291 | 7.94 |
| 12 | 0.25 | 0.4244 | 0.4331 | 2.04 |
| 1 | 0.5 | 0.1225 | 0.1385 | 13.05 |
| 3 | 0.5 | 0.2122 | 0.2218 | 4.53 |
| 12 | 0.5 | 0.4244 | 0.4293 | 1.15 |
| 1 | 0.75 | 0.1225 | 0.1343 | 9.58 |
| 3 | 0.75 | 0.2122 | 0.2192 | 3.29 |
| 12 | 0.75 | 0.4244 | 0.4280 | 0.83 |
