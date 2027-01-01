#!/usr/bin/env bash
# Record real BUSY Bar responses into evals/controlling-a-bar/fixtures/ for
# the controlling-a-bar evals. Run on the Mac mini with the bar on USB and no
# busy session running. The OpenAPI spec is read from
# evals/connecting-to-a-bar/fixtures/, not copied here.
#
#   BUSYBAR_HOST   bar address (default 10.0.4.20, USB)
#   BUSYBAR_TOKEN  local API password, only needed over Wi-Fi
#
# What it changes, and puts back before it exits: it draws and clears under
# application_name "evals", and starts, pauses and stops one 25-minute
# session on the BUSY card. Brightness, volume and the cards are only read.
# Writes no secrets: tokens are sent, never saved.
set -euo pipefail

host="${BUSYBAR_HOST:-10.0.4.20}"
out="$(cd "$(dirname "$0")" && pwd)/fixtures"
mkdir -p "$out"
auth=()
[ -n "${BUSYBAR_TOKEN:-}" ] && auth=(-H "X-API-Token: ${BUSYBAR_TOKEN}")
base="http://${host}/api"
json=(-H 'Content-Type: application/json')

get() { curl -sS -m 5 ${auth[@]+"${auth[@]}"} "${base}$1"; }
# send METHOD PATH BODY NAME: saves the body to NAME.json and the status to NAME.status
send() {
  curl -sS -m 5 ${auth[@]+"${auth[@]}"} "${json[@]}" -X "$1" -o "$out/$4.json" -w '%{http_code}\n' \
    "${base}$2" ${3:+-d "$3"} > "$out/$4.status"
  echo "$4: HTTP $(cat "$out/$4.status")"
}
now_ms() { python3 -c 'import time; print(int(time.time()*1000))'; }
field() { python3 -c 'import json,sys; v=json.load(sys.stdin)
for k in sys.argv[1].split("."): v=v[k]
print(json.dumps(v) if not isinstance(v,str) else v)' "$1"; }
frame() { get "/screen?display=0" > "$out/$1.b64"; echo "$1: $(wc -c < "$out/$1.b64") bytes of base64"; }
clear_draw() { curl -sS -m 5 ${auth[@]+"${auth[@]}"} -X DELETE "${base}/display/draw?application_name=evals" > /dev/null || true; }

get /status/firmware > "$out/status-firmware.json"
echo "firmware $(field version < "$out/status-firmware.json") at ${host}"

# Read-only state.
get /busy/snapshot > "$out/snapshot-before.json"
get /busy/profiles/busy > "$out/profile-busy.json"
get /busy/profiles/custom > "$out/profile-custom.json"
get /time/timezone > "$out/timezone.json"
get /time > "$out/time.json"
get /display/brightness > "$out/brightness.json"
get /audio/volume > "$out/volume.json"

if [ "$(field snapshot.type < "$out/snapshot-before.json")" != "NOT_STARTED" ]; then
  echo "a busy session is running; stop it on the bar and run this again" >&2
  exit 1
fi

trap 'clear_draw' EXIT

# A draw of known text with nothing running, and the screen it gives.
text_draw='{"application_name":"evals","elements":[{"id":"t","type":"text","text":"EVALS","font":"small","align":"center","x":36,"y":7,"timeout":30}]}'
# On 1.6.2 a running app (the Clock) refuses the default priority of 50, so
# draw again at 60 before reading the screen.
curl -sS -m 5 ${auth[@]+"${auth[@]}"} "${base}/apps/running" > "$out/app-running.json" || true
send POST /display/draw "$text_draw" draw-idle
send POST /display/draw "${text_draw/\"evals\",/\"evals\",\"priority\":60,}" draw-idle-p60
sleep 1
frame screen-evals-text
clear_draw

# Start a 25-minute session on the BUSY card, as the skill says to.
card_id="$(field id < "$out/profile-busy.json")"
settings="$(field busy_bar_settings < "$out/profile-busy.json")"
stop_session() {
  curl -sS -m 5 ${auth[@]+"${auth[@]}"} "${json[@]}" -X PUT "${base}/busy/snapshot" \
    -d "{\"snapshot\":{\"type\":\"NOT_STARTED\",\"busy_bar_settings\":${settings}},\"snapshot_timestamp_ms\":$(now_ms)}" > /dev/null || true
}
trap 'clear_draw; stop_session' EXIT

send PUT /busy/snapshot "{\"snapshot\":{\"type\":\"SIMPLE\",\"card_id\":\"${card_id}\",\"time_left_ms\":1500000,\"is_paused\":false,\"busy_bar_settings\":${settings}},\"snapshot_timestamp_ms\":$(now_ms)}" put-start
sleep 3
get /busy/snapshot > "$out/snapshot-running.json"

# Draws during the session: default priority, then 90 and 100.
send POST /display/draw "$text_draw" draw-during-session
send POST /display/draw "${text_draw/\"evals\",/\"evals\",\"priority\":90,}" draw-during-session-p90
sleep 1
frame screen-during-session-p90
clear_draw
send POST /display/draw "${text_draw/\"evals\",/\"evals\",\"priority\":100,}" draw-during-session-p100
clear_draw

# Pause with the time actually left, then read it back.
running="$(cat "$out/snapshot-running.json")"
paused="$(printf '%s' "$running" | python3 -c '
import json, sys, time
s = json.load(sys.stdin); now = int(time.time() * 1000)
i = s["snapshot"]; i["time_left_ms"] = max(0, i["time_left_ms"] - (now - s["snapshot_timestamp_ms"])); i["is_paused"] = True
print(json.dumps({"snapshot": i, "snapshot_timestamp_ms": now}))')"
send PUT /busy/snapshot "$paused" put-pause
sleep 2
get /busy/snapshot > "$out/snapshot-paused.json"
send POST /display/draw "$text_draw" draw-while-paused
clear_draw

stop_session
get /busy/snapshot > "$out/snapshot-after.json"
echo "fixtures in ${out}; review them before committing"
