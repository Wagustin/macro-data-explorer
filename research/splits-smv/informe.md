# Saltos de precio en la serie mensual (medición)

Foto generada el 2026-12-22 con `medir.mjs` sobre `copia externa (perdata-dolar-pub)/data/history-120.json`.

**Los interruptores siguen apagados por defecto.** Activar `PERDATA_VALIDAR_POR_SIMBOLO` o `PERDATA_EXCLUIR_SALTOS` es decisión de Agustín; esta medición no cambia ninguna cifra publicada.

## Resumen

- Saltos con ratio > 2,5 o < 0,4 en toda la historia: 25 (24 en .LM; el resto es BZ=F, petróleo, que no es un split).
- Símbolos con algún salto en los últimos 24 cierres de su serie (quedarían excluidos con `PERDATA_EXCLUIR_SALTOS=1`): 4.
  `ATACOAC1.LM`, `IIDEI1.LM`, `INVCORI1.LM`, `INVFALC1.LM`
- No medible en este worktree: data/engine-rows.json no existe (lo genera scripts/precompute-engine.js en el workflow timesfm.yml). Re-ejecutar medir.mjs con un directorio que lo contenga para obtener el recuento de filas.

## Lista de saltos

| Símbolo | Fecha | Cierre anterior | Cierre actual | Ratio |
| --- | --- | --- | --- | --- |
| AIHC1.LM | 2018-09-01 | 2.8 | 1 | 0.3571 |
| AIHC1.LM | 2021-06-01 | 0.52 | 0.2 | 0.3846 |
| CHUCARC1.LM | 2018-08-01 | 3 | 11 | 3.6667 |
| CHUCARC1.LM | 2019-12-01 | 11 | 2.8 | 0.2545 |
| UNITEXI1.LM | 2017-05-01 | 0.04 | 0.13 | 3.25 |
| EGEPIBC1.LM | 2023-10-01 | 22.1 | 7.18 | 0.3249 |
| ENPACIC1.LM | 2019-02-01 | 1.38 | 0.27 | 0.1957 |
| ENPACII1.LM | 2019-01-01 | 1 | 0.2 | 0.2 |
| ETNAI1.LM | 2020-04-01 | 1.4 | 0.5 | 0.3571 |
| FOSSALC1.LM | 2021-08-01 | 0.05 | 0.25 | 5 |
| FOSSALC1.LM | 2021-10-01 | 0.25 | 1 | 4 |
| HIDROSI1.LM | 2024-05-01 | 0.35 | 1 | 2.8571 |
| PIURAC1.LM | 2018-06-01 | 0.2 | 0.04 | 0.2 |
| PIURAI1.LM | 2018-06-01 | 0.39 | 0.02 | 0.0513 |
| IIDEI1.LM | 2025-06-01 | 0.42 | 1.2 | 2.8571 |
| INVFALC1.LM | 2023-07-01 | 0.15 | 0.73 | 4.8667 |
| INVFALC1.LM | 2024-11-01 | 0.73 | 0.07 | 0.0959 |
| INVFALC1.LM | 2026-02-01 | 0.07 | 0.25 | 3.5714 |
| INVCORI1.LM | 2025-04-01 | 1 | 3 | 3 |
| IPCHAC1.LM | 2024-06-01 | 0.87 | 2.9 | 3.3333 |
| MICHEI1.LM | 2022-10-01 | 2.41 | 6.99 | 2.9004 |
| ATACOAC1.LM | 2026-01-01 | 0.09 | 0.5 | 5.5556 |
| PERENBC1.LM | 2018-02-01 | 1.34 | 14 | 10.4478 |
| SHPC1.LM | 2021-06-01 | 5.46 | 25 | 4.5788 |
| BZ=F | 2020-03-01 | 51.31 | 14.85 | 0.2894 |
