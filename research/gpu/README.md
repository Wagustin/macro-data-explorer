# research/gpu: backtest de modelos en GPUs de Kaggle

Investigación, no producción. Nada de aquí cambia el modelo publicado.

## Qué hay

- `backtest_gpu.py`: el script que corre en Kaggle. Tres tareas:
  - `sonda`: instala paquetes candidatos e imprime versiones, licencias (API de Hugging Face) y ejemplos de uso.
  - `zeroshot`: pronostica todos los cortes del backtest con cada modelo (un proceso por modelo).
  - `finetune`: afina Chronos-2 (LoRA y completo, API `fit` oficial) y TimesFM 2.5 (LoRA propio sobre una copia diferenciable del decode de producción, comprobada contra `forecast` en cada pliegue) en 3 pliegues temporales.
- `lanzar.mjs`: sube el historial a un dataset privado de Kaggle, empuja el kernel con una T4, espera, descarga, valida contra el contrato y copia a `data/backtest/` (ignorado por git).
- `validar.mjs`: contrato de `data/backtest/<modelo>.json` (el mismo de `scripts/backtest_models.py`).

## Uso

```bash
node scripts/refresh-history.js            # o el artefacto "history" de backtest.yml
node research/gpu/lanzar.mjs zeroshot --modelos timesfm,chronos2,tirex2,toto2_22m,toto2_313m
node research/gpu/lanzar.mjs finetune --modelos chronos2_ft_lora,chronos2_ft_full,timesfm_ft_lora --sin-subir-datos
node scripts/backtest-evaluate.js          # tabla clásica (modelos completos)
node scripts/backtest-oos.js               # fuera de muestra, por grupo, con bootstrap
```

Para probar código sin gastar GPU: `--cpu --limite 12` (y `--pasos 4 --cada 2` en `finetune`).
El CLI de Kaggle vive en `~/kaggle-venv` con el token en `~/.kaggle` (fuera del repo). La GPU solo se activa con
`--accelerator NvidiaTeslaT4` en `kaggle kernels push`; `enable_gpu` en el metadata no basta.

## Datos y licencias

- El historial mensual incluye precios de la SMV y del BCRP (licencia por revisar): solo va al dataset **privado**
  `perdata-historial`, nunca al repo ni a un dataset público. Las salidas tampoco se suben al repo.
- Modelos con licencia comercial permisiva verificada en la API de Hugging Face el 2026-12-17: TimesFM 2.5,
  Chronos-2, Chronos-Bolt, TiRex-2, Toto-2.0 y Sundial (Apache-2.0), VisionTS++ (MIT).
  TiRex 1.0 (`tirex` en los informes) es solo referencia: licencia NXAI Community, fuera de producción.
- No probados: Sundial (su código remoto exige transformers 4.40, cuyo tokenizers no compila en el Python 3.13 de
  Kaggle; con 4.46 falla la máscara de atención), Cisco TSM (depende de TimesFM 1.x y está pensado para datos por minuto),
  Granite TTM (contexto mínimo mayor que nuestros 36 meses y sin ejemplo de cuantiles).

## Pliegues del fine-tuning

Cortes en 2022-01, 2023-07 y 2025-01. El pliegue k entrena solo con cierres anteriores a su corte (los últimos
24 meses de ese tramo quedan para la parada temprana) y pronostica solo los orígenes entre su corte y el siguiente.
Ningún objetivo puntuado es anterior a lo que el modelo vio. Por eso los afinados cubren 1370 de 2002 cortes y se
comparan con su modelo base en esos mismos cortes (`scripts/backtest-oos.js`).
