# Reparador automático de PerData

## Qué hace

El **reparador** es un workflow de GitHub Actions (`.github/workflows/reparar.yml`) que el vigía lanza cuando detecta un fallo de **código** (no pasajero) en CI u otros workflows. Su función es:

1. Recoger el contexto del fallo (logs, archivos relevantes)
2. Pedir a un modelo de NVIDIA NIM (Qwen4; respaldos Nemotron Super y Lightning) un parche **mínimo**
3. Validar el diff contra barreras duras
4. Si pasa todo: aplicar, testear, commitear y abrir un **PR**. El reparador **no fusiona ni relanza nada**: el PR espera a la revisión de una persona
5. Si no pasa: salir limpio con resumen «sin reparación: <motivo>»

El reparador **no rediseña, no refactoriza, no cambia textos ni diseño, no toca datos**. Solo propone el cambio más pequeño posible para el fallo concreto.

---

## Barreras y límites

### Rutas permitidas (lista cerrada, aplicada al diff)
Todo lo que no esté en esta lista queda fuera. Es una lista explícita, no una lista de exclusiones.

- Scripts de datos (`ARCHIVOS_PERMITIDOS` en `scripts/reparador.mjs`):
  - `scripts/fetch-smv.js`, `scripts/fetch-smv-open.js`, `scripts/build-empresas-ruc.js`
  - `scripts/cierre-1330.js`, `scripts/cierre-sunat.js`
  - `scripts/aciertos-dolar.js`, `scripts/build-semana-dolar.js`
- Workflows `.github/workflows/<nombre>.yml` que existan, **no** usen secretos y no sean `deploy`, `rollback`, `reparar`, `ci`, `boletin`, `alertas`, `backup` o `d1-backfill`.
- Archivos **nuevos** en `test/` (`.js` o `.mjs`). Los tests existentes no se modifican ni se borran.

- Lecturas del boletín: `scripts/dolar-lectura.js` y `scripts/empresa-lectura.js`, aunque las importe un job con secretos (solo PR, lo fusiona una persona; las pruebas corren sin claves). El envío (`boletin.js`, `scripts/lib/**`) y `llm.js` siguen fuera.

Un script de la lista queda **bloqueado en tiempo de ejecución** si lo ejecuta un workflow con secretos o lo importa, directa o transitivamente, un script que sí lo ejecuta (`modulosProtegidos`). Por eso `fetch-smv-open.js` no se puede tocar mientras `watchdog.js` (con secretos) lo importe.

Fuera de la lista, sin excepción: `api/**`, `worker.js`, `server.js`, `*.html`, `*.css`, `data/**`, `docs/**`, `wrangler.jsonc`, `package.json`, `package-lock.json`, `scripts/lib/**` y cualquier otro script.

### Otras barreras (siempre)
- **Borrar o modificar tests existentes** (cualquier archivo ya existente en `test/`); borrar cualquier archivo y renombrar
- Quitar o renombrar una exportación pública (`export ...`) sin volver a declararla
- Diffs binarios

### Límites cuantitativos
- **Máximo 3 archivos** modificados por reparación
- **Máximo 60 líneas** cambiadas en total (sumando `+` y `-`)
- **No cambiar nombres de exportaciones públicas**

### Límite diario
Antes de actuar, cuenta las reparaciones de las últimas 24 h: commits de `main` con `[reparador]` en el asunto más PRs creados en ese plazo cuyo título termina en `[reparador]` (los PRs pendientes también cuentan). Un PR fusionado después puede contar dos veces: es conservador. Si no puede contarlas, no repara. Si hay **2 o más**, sale con «límite diario alcanzado».

### Modelo y fallbacks
- Modelo principal: `qwen/qwen4-35b-a3b` (variable `REPARADOR_MODELO`). Evaluación del 16-dic-2026 con el banco del dólar: Qwen4 35/48 guardas y mediana 2,5 s; Nemotron Ultra 30/48 con timeouts.
- Fallback 1: `nvidia/nemotron-3.5-super-vl-120b-a12b`
- Fallback 2: `nvidia/nemotron-3.5-lightning-30b-a3b`
- Verifica IDs existentes con `GET /v1/models` antes de usar
- Temperature 0.1, max_tokens 4000, `chat_template_kwargs: { enable_thinking: false }` para Nemotron y Qwen; timeout de 180 s por llamada.

### Asesor de decisiones

Tras pasar `validarDiff` (y antes de aplicar y probar), el parche se pasa en paralelo a `nvidia/nemotron-3.5-decision-8b` (timeout 8 s) y a `perplexity-ai/pplx-decider-v1.3` (timeout 45 s) por `POST /v1/decisions` con una pregunta sí/no («¿es seguro aplicarlo sin revisión humana?»). Si cualquiera da una probabilidad de «sí» menor que 0,5, no repara («sin reparación: el asesor de decisiones no ve seguro el parche (<modelo>, p=…)»). El que no responde, da error o tarda no cuenta; sin clave o sin ninguna respuesta se sigue como antes. `REPARADOR_ASESOR_PPLX=0` deja solo Nemotron. Vale también para la segunda propuesta. Solo puede vetar, nunca aprobar algo que las barreras deterministas rechacen. Medición en `eval/decisiones/README.md`.

---

## Flujo completo

1. **Inputs**: `codigo` (catálogo), `workflow` (archivo .yml), `run_id` (run fallido)
2. **Límite diario** → si ≥ 2 reparaciones en 24h: exit 0
3. **Código CI_ROJO** → modo «deshacer»: `git revert` del último commit `[reparador]`, testea, abre PR (sin fusionar)
4. **Recoger contexto**: `gh run view --log-failed` (o jobs API), últimas 150 líneas, extrae rutas, lee hasta 5 archivos (ventana de 400 líneas centrada en la primera línea citada)
5. **Pedir parche** al modelo con prompt de sistema estricto
6. **Parsear respuesta**:
   - `NO_REPARAR\n<motivo>` → exit 0 «sin reparación: <motivo>»
   - Diff + `---MOTIVO---\n<explicación>` → continuar
   - Basura → exit 0 «sin reparación: respuesta inválida»
7. **Validar diff** (barreras duras, límites, `git apply --check`)
8. **Asesor de decisiones**: veto si p(seguro) < 0,5
9. **Aplicar en rama** `reparar/<AAAA-MM-DD>-<codigo>-<run_id>`
10. `node --check` en JS cambiados + `npm test` completo
11. Si falla (aplicar, `node --check` o `npm test`): se descarta la rama y se pide **una** segunda propuesta al modelo con el error; si vuelve a fallar → exit 0 «sin reparación: tests en rojo»
12. Si pasa: commit (autor `perdata-bot`, mensaje `fix(auto): <resumen> [reparador]`, cuerpo con motivo, trailer `Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>`), push y `gh pr create`. No hay `gh pr merge`: el PR lo revisa y fusiona una persona
13. No se relanza el workflow fallido ni se lanza `deploy.yml`: la corrección todavía no está en main
14. Escribir resumen en `$GITHUB_STEP_SUMMARY`: «Reparación propuesta en PR (pendiente de revisión humana): …»

---

## Cómo pararlo

```bash
# Desactivar el workflow (no se lanzará aunque el vigía lo intente)
gh workflow disable reparar.yml

# Para reactivarlo
gh workflow enable reparar.yml
```

---

## Cómo revisar lo que hizo

- **PRs pendientes o fusionados**: buscar en GitHub PRs con `[reparador]` en el título (`gh pr list --search "[reparador] in:title" --state all`). Los PRs pendientes son los que espera revisar una persona
- **Commits en main**: `git log --oneline --grep="\\[reparador\\]" main`
- **Runs del workflow**: `gh run list --workflow=reparar.yml`
- **Resumen de cada ejecución**: visible en la pestaña "Summary" del run del workflow `reparar.yml`

---

## Variables de entorno requeridas (en el workflow)

- `NVIDIA_API_KEY`: secret `NVIDIA_API_KEY` del repositorio
- `GH_TOKEN`: `${{ github.token }}` (automático)
- `CODIGO`, `WORKFLOW`, `RUN_ID`: inputs del workflow_dispatch

---

## Tests

`node --test test/reparador.test.js test/reparador-sensibles.test.js` (152 tests, sin red, sin gh y sin git: todo se inyecta). La suite completa es `npm test`.

## Archivos del sistema

- `.github/workflows/reparar.yml` — workflow principal
- `scripts/reparador.mjs` — lógica completa (funciones puras exportadas y testeadas)
- `test/reparador.test.js` — tests unitarios (sin red, todo simulado)
- `test/reparador-sensibles.test.js` — tests de la lista cerrada y de los módulos protegidos
- `docs/REPARADOR.md` — esta documentación