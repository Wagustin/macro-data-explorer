#!/usr/bin/env bash
# Plan B de la SMV: si GitHub Actions no puede bajar la SMV (HTTP 418), el servidor descarga las
# cotizaciones y lanza los workflows que hacen el resto. Cron del servidor: 02:40 UTC (21:40 Lima).
# Uso manual: bash scripts/smv-plan-b.sh
# Variables: REPO (clon con .env); PLANB_SECO=1 no lanza ningún workflow; PLANB_FORZAR=1 salta el
# chequeo de runs recientes (pruebas manuales).
set -euo pipefail

if ! command -v node >/dev/null 2>&1; then
  NODE_BIN=$(ls -d "$HOME"/.nvm/versions/node/*/bin 2>/dev/null | sort -V | tail -n 1 || true)
  if [ -n "${NODE_BIN:-}" ]; then
    export PATH="$NODE_BIN:$PATH"
  fi
fi
REPO="${REPO:-/home/wagustin/macro-data-explorer}"
GH_REPO="Wagustin/macro-data-explorer"
STATE="$HOME/.local/state"
LOG="$STATE/smv-plan-b.log"
LOCK="$STATE/smv-plan-b.lock"
mkdir -p "$STATE"

if [ -f "$LOG" ] && [ "$(wc -c < "$LOG")" -gt 5242880 ]; then
  tail -c 1048576 "$LOG" > "$LOG.tmp" && mv "$LOG.tmp" "$LOG"
fi

log() { echo "$(date -u +%FT%TZ) $*" | tee -a "$LOG"; }

exec 9>"$LOCK"
if ! flock -n 9; then
  log "omitido: otra ejecución en curso"
  exit 0
fi

if ! git -C "$REPO" pull -q --ff-only; then
  log "aviso: git pull falló, sigo con lo que hay"
fi

# Runs de las últimas 20 h: "exito" si alguno terminó bien, "activo" si hay uno en curso, "nada" si no
if ! ESTADO=$(gh run list -R "$GH_REPO" --workflow smv-precios.yml -L 5 \
    --json conclusion,status,createdAt,event -q '
      [.[] | select((.createdAt | fromdateiso8601) > (now - 72000))] as $r
      | if any($r[]; .conclusion == "success") then "exito"
        elif any($r[]; .status == "in_progress" or .status == "queued" or .status == "waiting") then "activo"
        else "nada" end'); then
  log "error: gh run list falló"
  exit 1
fi

ENV_ARGS=()
if [ -f "$REPO/.env" ]; then
  ENV_ARGS=(--env-file="$REPO/.env")
fi

# Devuelve exit 10 si hoy es día hábil (lun-vie en Lima) y cotizaciones_smv tiene > 3 días de rezago (o está vacía).
smv_obsoleta_en_supabase() {
  node "${ENV_ARGS[@]}" -e '
    const base = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
    const key = process.env.SUPABASE_SERVICE_KEY || "";
    if (!base || !key) process.exit(2);
    const lima = new Date(Date.now() - 5 * 3600000);
    const dia = lima.getUTCDay();
    if (dia === 0 || dia === 6) {
      console.log("NO_HABIL");
      process.exit(0);
    }
    const hoyLima = lima.toISOString().slice(0, 10);
    (async () => {
      const r = await fetch(`${base}/rest/v1/cotizaciones_smv?select=fecha&order=fecha.desc&limit=1`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(10000),
      });
      if (!r.ok) process.exit(2);
      const rows = await r.json();
      const fecha = rows?.[0]?.fecha || "";
      if (!fecha) {
        console.log("OBSOLETO:sin_fecha:999");
        process.exit(10);
      }
      const edadDias = Math.floor((Date.parse(`${hoyLima}T00:00:00Z`) - Date.parse(`${fecha}T00:00:00Z`)) / 86400000);
      if (edadDias > 3) {
        console.log(`OBSOLETO:${fecha}:${edadDias}`);
        process.exit(10);
      }
      console.log(`AL_DIA:${fecha}:${edadDias}`);
      process.exit(0);
    })().catch(() => process.exit(2));
  ' 2>/dev/null
}

if [ "${PLANB_FORZAR:-0}" != 1 ]; then
  case "$ESTADO" in
    exito|activo)
      set +e
      SMV_CHECK=$(smv_obsoleta_en_supabase)
      SMV_RC=$?
      set -e
      if [ "$SMV_RC" -eq 10 ]; then
        log "aviso: smv-precios figura '$ESTADO' pero cotizaciones_smv sigue vieja ($SMV_CHECK); ejecuto descarga igual"
      else
        if [ "$SMV_RC" -ne 0 ]; then
          log "aviso: no pude verificar cotizaciones_smv en Supabase; respeto estado=$ESTADO"
        fi
        if [ "$ESTADO" = "exito" ]; then
          log "sin cambios: ya hay un run de smv-precios con éxito en las últimas 20 h ($SMV_CHECK)"
        else
          log "sin cambios: hay un run de smv-precios en curso ($SMV_CHECK)"
        fi
        exit 0
      fi
      ;;
  esac
fi

set +e
SALIDA=$(node "${ENV_ARGS[@]}" "$REPO/scripts/fetch-smv-precios.js" 2>&1)
RC=$?
set -e
echo "$SALIDA" | tail -n 3

RESUMEN=$(grep 'valores consultados' <<<"$SALIDA" | tail -n 1 || true)
FILAS=$(sed -n 's/.* \([0-9][0-9]*\) filas guardadas.*/\1/p' <<<"$RESUMEN")
VALORES=$(sed -n 's/^SMV: \([0-9]*\/[0-9]*\) valores consultados.*/\1/p' <<<"$RESUMEN")

if [ "$RC" -ne 0 ] || [ -z "$RESUMEN" ] || [ "${FILAS:-0}" -le 0 ]; then
  log "descarga fallida: rc=$RC valores=${VALORES:-?} filas=${FILAS:-0}"
  exit 1
fi

lanzar() {
  if [ "${PLANB_SECO:-0}" = 1 ]; then
    echo "PLANB_SECO=1: no lanzo $*" >&2
    return 0
  fi
  if ! gh workflow run "$@" -R "$GH_REPO"; then
    log "error: no pude lanzar $1"
    exit 1
  fi
}

ACCION="smv-precios(saltar_descarga=1)"
lanzar smv-precios.yml -f saltar_descarga=1
if ! grep -Eq '^[[:space:]]*(export[[:space:]]+)?SYNC_SECRET=.+' "$REPO/.env"; then
  lanzar d1-backfill.yml
  ACCION="$ACCION + d1-backfill"
fi
[ "${PLANB_SECO:-0}" = 1 ] && ACCION="(seco) $ACCION"

log "descarga ok: valores=$VALORES filas=$FILAS accion=$ACCION"
