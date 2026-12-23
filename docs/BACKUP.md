# Copias de seguridad

El Worker guarda cada día las tablas no regenerables (`users`, `boletin_suscriptores`, `seguimiento`, `trial_tarjetas`, `alertas_enviadas`, `etiquetas_noticias`, `boletin_envios`, `sentimiento_diario`) junto con la tabla `interes_funciones` de D1 (`d1_interes_funciones`, cuando el binding está disponible) en el bucket R2 `kathy-vault`, bajo `backups/AAAA-MM-DD.json.enc`. Si alguna tabla aún no existe en Supabase o D1 (HTTP 404 o relación inexistente), se omite sin romper el respaldo. Las copias se cifran antes de subirlas y se conservan durante 14 días.

El respaldo corre en su propio cron (`15,45 * * * *`) porque el plan gratuito permite 50 peticiones por invocación. `forecast_history` se guarda aparte, un archivo por día en `backups/historial/AAAA-MM-DD.json.enc`, que no caduca y se restaura con el mismo `restore-backup.mjs`. Lo que no cabe en una pasada se completa en la siguiente; una copia diaria incompleta se rehace. Si el historial se atrasa más de 4 días, `/api/status` lo marca en `backup.incompletas`.

Cada tabla de Supabase se pide con `order` por clave primaria (`PRIMARY_KEYS` en `api/_lib/backup.js`), así las páginas no repiten ni saltan filas. Se leen como máximo 60 páginas de 1.000 filas (60.000 filas) por tabla. Si una tabla llega a ese tope, queda marcada como incompleta: la copia la lista en `incompletas` dentro del JSON cifrado, en los metadatos del objeto R2 (`customMetadata.incompletas`) y en la respuesta de `/api/status` (campo `backup.incompletas`). El Worker también lo registra con `console.error`.

La tabla `auth_users` contiene `id`, `email`, `phone`, fechas de creación, actualización, último acceso y confirmación, `banned_until`, `role`, `aud`, `app_metadata`, `user_metadata` y las identidades (`provider`, `identity_id`, `user_id`, `created_at`). No incluye `encrypted_password` ni otros hashes de contraseñas. Se obtiene con la API admin de Supabase usando la misma `SUPABASE_SERVICE_KEY`. Si esa API responde 401, 403 o 404, la copia se guarda igualmente sin `auth_users` y se añade a `incompletas`. Para desactivarla, define `BACKUP_AUTH_USERS=0` (activa por defecto; cualquier otro valor la mantiene).

El workflow `backup.yml` (`scripts/backup.sh`) es un método manual alternativo en formato OpenSSL (`backups/AAAA-MM-DD/backup.tar.gz.enc`). No sustituye la copia `.json.enc` de `api/_lib/backup.js` ni se descifra con `scripts/restore-backup.mjs`. En GitHub no existen los secretos `BACKUP_KEY`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` ni `R2_ENDPOINT`, así que ese workflow no puede ejecutarse hasta que se configuren. Respalda las tablas de Supabase más `forecasts` y `cotizaciones_smv` (también tolera tablas inexistentes) y requiere `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ENDPOINT` y `BACKUP_KEY`.

Para restaurar o inspeccionar una copia, descarga el archivo y ejecuta:

```sh
BACKUP_KEY=... node scripts/restore-backup.mjs archivo.json.enc
```

El resultado descifrado se escribe por stdout.

Para hacer un simulacro sin tocar ninguna base de datos, usa `--verificar`:

```sh
BACKUP_KEY=... node scripts/restore-backup.mjs --verificar archivo.json.enc
```

Descifra la copia, comprueba que existe `fecha`, que cada tabla es un array y que no hay filas duplicadas por clave primaria (`auth_users` se compara por `id`). Imprime filas y duplicados por tabla, y las `incompletas` si las hay. Termina con código 1 si hay duplicados, tablas incompletas o errores de estructura. La clave de cifrado es `BACKUP_KEY` (mínimo 32 caracteres) y debe configurarse como secreto del Worker. En el servidor, guarda una copia en `~/kathy_workspace/infra/backup_key.txt` con permisos `600`. Si se rota, las copias antiguas solo se pueden abrir con el valor anterior. Sin la clave, los datos son irrecuperables.
