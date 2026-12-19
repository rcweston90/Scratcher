#!/usr/bin/env bash
# Builds an unpacked copy of Scratcher that loads with the Chrome Web Store
# item's extension ID, so test installs share pads with the store install and
# with each other through Chrome sync.
#
# Needs scripts/store-public-key.txt: the public key from the Developer
# Dashboard (Scratcher > Package > View public key). It's a public key and safe
# to commit. Never put the private key (.pem) here.
#
# Output: dist/scratcher-dev/  (load it with Load unpacked)
set -euo pipefail
cd "$(dirname "$0")/.."

STORE_ID="fmkggpannfhjonhepdbffnobbmndgocd"
key_file="scripts/store-public-key.txt"

if [[ ! -s "$key_file" ]]; then
  echo "Missing $key_file." >&2
  echo "Copy the public key from the Developer Dashboard (Package tab, View public key) into it." >&2
  exit 1
fi

id=$(python3 scripts/extension-id.py "$key_file")
if [[ "$id" != "$STORE_ID" ]]; then
  echo "That key gives extension ID $id, not the store ID $STORE_ID." >&2
  echo "Check that it's the public key for the Scratcher item." >&2
  exit 1
fi

out="dist/scratcher-dev"
rm -rf "$out"
mkdir -p "$out/icons"
cp background.js sync.js panel.html panel.css panel.js "$out/"
cp icons/16.png icons/32.png icons/48.png icons/128.png "$out/icons/"
python3 - "$key_file" "$out/manifest.json" <<'PY'
import json, re, sys
key_file, dest = sys.argv[1], sys.argv[2]
text = open(key_file, encoding="utf-8").read()
key = re.sub(r"\s+", "", re.sub(r"-----(BEGIN|END) PUBLIC KEY-----", "", text))
manifest = json.load(open("manifest.json", encoding="utf-8"))
manifest["key"] = key
json.dump(manifest, open(dest, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
PY
echo "$out (extension ID $id)"
