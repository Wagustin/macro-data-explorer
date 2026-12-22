#!/usr/bin/env bash
# Instala el vigía desde una etiqueta de git del repo, en vez de copiar un clon cualquiera.
# Uso: bash scripts/instalar-vigia.sh <etiqueta> [destino]   (destino por defecto ~/perdata-vigia)
# Variable GH: binario de gh (por defecto gh; sirve para inyectar un gh falso en las pruebas).
# Si la etiqueta no existe, o algún archivo no pasa node --check, sale con código 1 sin tocar el destino.
set -euo pipefail

ETIQUETA="${1:-}"
DESTINO="${2:-$HOME/perdata-vigia}"
GH="${GH:-gh}"
REPO_GH="Wagustin/macro-data-explorer"
ARCHIVOS=(vigia.mjs nim-decision.mjs)

if [ -z "$ETIQUETA" ]; then
  echo "uso: bash scripts/instalar-vigia.sh <etiqueta> [destino]" >&2
  exit 1
fi
if ! [[ "$ETIQUETA" =~ ^[A-Za-z0-9._-]+$ ]]; then
  echo "error: etiqueta no válida: $ETIQUETA" >&2
  exit 1
fi

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

# Comprobar la etiqueta y resolver su commit (una etiqueta anotada apunta a un objeto de tag)
if ! REF_JSON=$("$GH" api "repos/$REPO_GH/git/ref/tags/$ETIQUETA" 2>/dev/null); then
  echo "error: la etiqueta $ETIQUETA no existe en $REPO_GH" >&2
  exit 1
fi
SHA=$(node -e 'process.stdout.write(JSON.parse(process.argv[1]).object.sha)' "$REF_JSON")
TIPO=$(node -e 'process.stdout.write(JSON.parse(process.argv[1]).object.type)' "$REF_JSON")
if [ "$TIPO" = tag ]; then
  TAG_JSON=$("$GH" api "repos/$REPO_GH/git/tags/$SHA")
  SHA=$(node -e 'process.stdout.write(JSON.parse(process.argv[1]).object.sha)' "$TAG_JSON")
fi

# Descargar y comprobar sintaxis de todo antes de tocar el destino
for f in "${ARCHIVOS[@]}"; do
  if ! "$GH" api "repos/$REPO_GH/contents/scripts/$f?ref=$ETIQUETA" -H "Accept: application/vnd.github.raw" > "$TMP/$f"; then
    echo "error: no pude descargar scripts/$f de $ETIQUETA" >&2
    exit 1
  fi
  if ! node --check "$TMP/$f" 2> "$TMP/$f.err"; then
    echo "error: scripts/$f de $ETIQUETA tiene errores de sintaxis; destino intacto" >&2
    head -n 5 "$TMP/$f.err" >&2
    exit 1
  fi
done

# Copia de lo anterior y reemplazo atómico (mv dentro del mismo directorio)
mkdir -p "$DESTINO/anterior"
chmod 700 "$DESTINO"
for f in "${ARCHIVOS[@]}" VERSION; do
  if [ -f "$DESTINO/$f" ]; then cp -p "$DESTINO/$f" "$DESTINO/anterior/$f"; fi
done
for f in "${ARCHIVOS[@]}"; do
  cp "$TMP/$f" "$DESTINO/.$f.nuevo"
done
printf '%s %s\n' "$ETIQUETA" "$SHA" > "$DESTINO/.VERSION.nuevo"
for f in "${ARCHIVOS[@]}" VERSION; do
  mv "$DESTINO/.$f.nuevo" "$DESTINO/$f"
done

echo "instalado $ETIQUETA (${SHA:0:7}) en $DESTINO"
