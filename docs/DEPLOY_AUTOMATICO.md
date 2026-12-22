# Despliegue automático del Worker

## Para qué sirve

Los workflows diarios regeneran `/dolar`, las fichas de empresa y las notas semanales y las suben a `main`, pero producción solo se actualizaba cuando el despliegue se ejecutaba a mano. El workflow «Despliegue del Worker» publica el Worker `perdata-cf` en Cloudflare tras cada corrida exitosa de «Datos oficiales (BCRP, EIA, Banco Mundial, SUNAT, Reserva Federal)», «Cotizaciones de Lima (SMV)» o «Boletín diario», y como respaldo de lunes a sábado a las 23:30 UTC.

## Crear el token en Cloudflare

1. En Cloudflare, ve a **Mi perfil → Tokens de API → Crear token**.
2. Elige la plantilla **«Editar Cloudflare Workers»**.
3. En **Permisos**, deja las entradas de la plantilla y, en **Recursos de cuenta**, limita el token a la cuenta de PerData y, en **Recursos de zona y otros**, al Worker `perdata-cf`.
4. Crea el token y cópialo en el momento (solo se muestra una vez).

## Guardarlo en GitHub

1. En el repositorio, ve a **Settings → Secrets and variables → Actions → New repository secret**.
2. Nombre: `CLOUDFLARE_API_TOKEN`. Valor: el token creado en Cloudflare.
3. Guarda el secreto. A partir de ahí, el workflow «Despliegue del Worker» desplegará el Worker tras cada workflow diario exitoso y ejecutará el smoke test contra `https://perdata.site` (el run falla si el smoke falla).

## Cómo probarlo

En el repositorio, ve a **Actions → Despliegue del Worker → Run workflow** y ejecútalo. Si el secreto existe, el run despliega y pasa el smoke; si no existe, se omite sin errores.

## Mientras el secreto no exista

Mientras no se guarde el secreto `CLOUDFLARE_API_TOKEN`, el workflow «Despliegue del Worker» se omite sin errores: escribe «Falta el secreto CLOUDFLARE_API_TOKEN: despliegue omitido» en el resumen del run y termina con éxito. Los cambios de producción siguen haciéndose con el despliegue manual.

## Puerta de CI, etiquetas y congelado (desde el 22-dic-2026)

- **CI verde obligatorio.** Antes de `wrangler deploy`, `scripts/deploy-gate.mjs` busca el último commit de `main` que toca código (todo lo que no sea `data/`, `empresa/`, `semana/`, `dolar.html`, `empresas.html`, `sitemap.xml` ni `.deploy-freeze`, que regeneran los bots con commits que no disparan CI) y exige que su corrida de CI haya terminado en verde. Si está en curso, espera hasta 15 minutos; si falló, no existe o no termina, el despliegue falla con el motivo en el resumen.
- **Versiones etiquetadas.** Cada despliegue lleva `--tag <sha12>` y el mensaje `deploy <sha12> code <code12>`. Wrangler está fijado por versión (`WRANGLER_VERSION` en el workflow); para actualizarlo, cambiarla en `deploy.yml` y `rollback.yml` a la vez.
- **Congelado.** Si en `main` existe el archivo `.deploy-freeze`, o la variable de repositorio `DEPLOY_FREEZE` vale `1` (Settings → Secrets and variables → Actions → Variables), el workflow no despliega y lo dice en el resumen (termina en verde). Para un despliegue puntual durante el congelado: Run workflow con `ignorar_congelado` marcado. Para reanudar: borrar `.deploy-freeze` de `main` y/o poner `DEPLOY_FREEZE` a `0`.

## Volver atrás (rollback.yml)

`rollback.yml` (lo dispara el vigía o una persona) busca con `scripts/rollback-target.mjs`, en la API de versiones de Cloudflare, la versión más reciente anterior a la activa cuyo commit de código sea distinto: volver a la inmediatamente anterior casi nunca sirve, porque suele ser el mismo código con datos de una hora antes. Si no hay versiones etiquetadas (las anteriores a este cambio), usa la anterior, como antes. Se puede forzar una versión con la entrada `version_id`.

Después del retroceso sube `.deploy-freeze` a `main` (entrada `congelar`, activa por defecto); si no, la siguiente corrida de datos volvería a desplegar el código retirado. Cuando el arreglo esté en `main` con CI verde, borrar `.deploy-freeze` en el mismo commit o en uno aparte: los despliegues automáticos se reanudan solos.
