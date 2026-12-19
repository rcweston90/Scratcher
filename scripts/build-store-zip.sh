#!/usr/bin/env bash
# Builds the Chrome Web Store upload: only the files the extension runs on.
set -euo pipefail
cd "$(dirname "$0")/.."
# The store copy never carries a "key": the store sets the ID itself, and a
# key that doesn't match the item gets the upload refused.
if python3 -c 'import json,sys; sys.exit(0 if "key" in json.load(open("manifest.json")) else 1)'; then
  echo 'manifest.json has a "key" field. Remove it; only scripts/build-dev.sh adds one.' >&2
  exit 1
fi
version=$(python3 -c 'import json; print(json.load(open("manifest.json"))["version"])')
out="dist/scratcher-${version}.zip"
mkdir -p dist
rm -f "$out"
zip -X -q "$out" manifest.json background.js sync.js panel.html panel.css panel.js \
  icons/16.png icons/32.png icons/48.png icons/128.png
echo "$out"
