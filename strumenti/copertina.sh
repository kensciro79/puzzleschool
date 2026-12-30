#!/bin/bash
# Rigenera cover.webp da strumenti/cover.html. Servono Google Chrome e cwebp, gia' installati sul Mac.
set -e
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
python3 -m http.server 5197 --bind 127.0.0.1 >/dev/null 2>&1 & server=$!
trap 'kill $server; rm -rf "$tmp"' EXIT
sleep 1
# Chrome a volte resta aperto dopo lo scatto: `alarm` lo chiude, e si controlla che l'immagine ci sia.
perl -e 'alarm 25; exec @ARGV' "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless --no-first-run --hide-scrollbars --user-data-dir="$tmp/chrome" --window-size=1200,675 \
  --screenshot="$tmp/cover.png" http://127.0.0.1:5197/strumenti/cover.html >/dev/null 2>&1 || true
test -s "$tmp/cover.png"
cwebp -quiet -q 88 "$tmp/cover.png" -o cover.webp
ls -l cover.webp
