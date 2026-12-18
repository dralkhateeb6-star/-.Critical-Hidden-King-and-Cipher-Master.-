#!/usr/bin/env bash
# Copies the game's web suite (one HTML file at the repo root) into app/www,
# plus the bundled fonts and PeerJS, so the Android build always uses the latest HTML.
# The game file is copied byte-for-byte: nothing inside it is changed.
set -euo pipefail
APP="$(cd "$(dirname "$0")/.." && pwd)"
ROOT="$(cd "$APP/.." && pwd)"

SRC=""
for f in "$ROOT/hidden-king-suite.html" "$ROOT/index.html"; do
  if [ -f "$f" ]; then SRC="$f"; break; fi
done
if [ -z "$SRC" ]; then
  echo "ERROR: no hidden-king-suite.html or index.html at the repo root" >&2
  exit 1
fi

rm -rf "$APP/www"
mkdir -p "$APP/www/vendor"
cp "$SRC" "$APP/www/index.html"
cp -R "$APP/web-extra/." "$APP/www/"
cp "$APP/node_modules/peerjs/dist/peerjs.min.js" "$APP/www/vendor/peerjs.min.js"
echo "Synced $(basename "$SRC") ($(wc -c < "$SRC") bytes) -> www/index.html"
