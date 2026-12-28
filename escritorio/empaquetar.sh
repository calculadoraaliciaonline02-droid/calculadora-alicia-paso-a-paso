#!/bin/sh
# Junta Electron, la app y la extensión en una carpeta. Uso: sh escritorio/empaquetar.sh DESTINO
set -eu
raiz=$(cd "$(dirname "$0")/.." && pwd)
destino=$1
mkdir -p "$destino"
cp -a "$raiz/escritorio/node_modules/electron/dist/." "$destino/"
mv "$destino/electron" "$destino/calculadora-alicia"
rm -f "$destino/chrome-sandbox" "$destino/resources/default_app.asar"
# Solo hace falta el idioma español (y el inglés, que Chromium usa de reserva).
find "$destino/locales" -name '*.pak' ! -name 'es*.pak' ! -name 'en-US.pak' -delete
mkdir -p "$destino/resources/app"
cp "$raiz/escritorio/main.js" "$raiz/escritorio/package.json" "$destino/resources/app/"
cp "$raiz/LICENSE" "$destino/resources/app/"
cp -R "$raiz/extension" "$destino/resources/app/extension"
