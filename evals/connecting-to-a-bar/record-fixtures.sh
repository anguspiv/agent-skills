#!/usr/bin/env bash
# Record real BUSY Bar responses into evals/connecting-to-a-bar/fixtures/, so
# evals can run in CI without a bar. Run on the Mac mini with the bar attached.
#
#   BUSYBAR_HOST   bar address (default 10.0.4.20, USB)
#   BUSYBAR_TOKEN  local API password, only needed over Wi-Fi
#
# Writes no secrets: tokens are sent, never saved.
set -euo pipefail

host="${BUSYBAR_HOST:-10.0.4.20}"
out="$(cd "$(dirname "$0")" && pwd)/fixtures"
mkdir -p "$out"
auth=()
[ -n "${BUSYBAR_TOKEN:-}" ] && auth=(-H "X-API-Token: ${BUSYBAR_TOKEN}")

get() { curl -sS -m 5 "${auth[@]}" "http://${host}$1"; }

firmware_json="$(get /api/status/firmware)"
printf '%s\n' "$firmware_json" > "$out/status-firmware.json"
version="$(printf '%s' "$firmware_json" | python3 -c 'import json,sys; print(json.load(sys.stdin)["version"])')"
echo "firmware ${version} at ${host}"

curl -sS -m 20 "https://api.busy.app/busybar/openapi.yaml?Name=${version}" > "$out/openapi-${version}.yaml"
echo "wrote openapi-${version}.yaml ($(wc -l < "$out/openapi-${version}.yaml") lines)"

get /api/status > "$out/status.json" || echo "no /api/status on this firmware"

if [ "$host" != "10.0.4.20" ]; then
  # A refused request, for the cloud-token scenario. The token here is fake.
  curl -sS -m 5 -o "$out/refused-bad-token.json" -w '%{http_code}\n' \
    -H 'X-API-Token: not-a-real-token' "http://${host}/api/status/firmware" > "$out/refused-bad-token.status"
  echo "refused request: HTTP $(cat "$out/refused-bad-token.status")"
fi

echo "fixtures in ${out}; review them before committing"
