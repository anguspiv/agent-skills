#!/usr/bin/env bash
# Record real BUSY Bar responses into evals/managing-bar-apps/fixtures/ for
# the managing-bar-apps evals. Run on the Mac mini with the bar on USB and no
# busy session running.
#
#   BUSYBAR_HOST   bar address (default 10.0.4.20, USB)
#   BUSYBAR_TOKEN  local API password, only needed over Wi-Fi
#
# What it changes: it builds fixtures/countdown, installs it as
# app.evals.countdown, launches it, changes its settings, resets them and
# uninstalls it. It also leaves whatever app was running before closed. It
# refuses to start if app.evals.countdown is already installed. Settings of
# other apps are never read: they can hold API keys.
set -euo pipefail

host="${BUSYBAR_HOST:-10.0.4.20}"
here="$(cd "$(dirname "$0")" && pwd)"
out="$here/fixtures"
id="app.evals.countdown"
base="http://${host}/api"

bar() {
  curl -sS -m 10 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "$@"
}
# send METHOD PATH NAME [BODY]: saves the body to NAME.json and the status to NAME.status
send() {
  bar -X "$1" -o "$out/$3.json" -w '%{http_code}\n' "${base}$2" ${4:+-d} ${4:+"$4"} > "$out/$3.status"
  echo "$3: HTTP $(cat "$out/$3.status")"
}
cli() {
  (cd "$work" && npx busy-cli app "$@" --addr "$host" ${BUSYBAR_TOKEN:+--password} ${BUSYBAR_TOKEN:+"$BUSYBAR_TOKEN"}) 2>&1
}

bar "${base}/status/firmware" > "$out/status-firmware.json"
bar "${base}/version" > "$out/version.json"
bar "http://${host}/openapi.yaml" > "$out/openapi-from-bar.yaml"
echo "app paths in the bar's own spec: $(grep -c '^ *"\{0,1\}/[a-z]*/apps' "$out/openapi-from-bar.yaml" || true)"

if ! bar "${base}/busy/snapshot" | grep -q NOT_STARTED; then
  echo "a busy session is set; stop it on the bar and run this again" >&2
  exit 1
fi
send GET /apps/list list-before
if grep -q "\"$id\"" "$out/list-before.json"; then
  echo "$id is already installed; uninstall it and run this again" >&2
  exit 1
fi
send GET /apps/running running-before

work="$(mktemp -d)"
cleanup() {
  bar -X DELETE "${base}/apps/settings?app_id=$id" > /dev/null || true
  bar -X DELETE "${base}/apps?app_id=$id" > /dev/null || true
  rm -rf "$work"
}
trap cleanup EXIT
cp -R "$here/fixtures/countdown/." "$work"
(cd "$work" && npm ci --silent && npm run build)

cli install > "$out/cli-install.txt"
send GET /apps/list list-after-install
cli run > "$out/cli-run.txt"
sleep 3
send GET /apps/running running-after-launch
bar "${base}/screen?display=0" > "$out/screen-friday.b64"

# Settings: read, write all of it, write only one field, then see when the app notices.
send GET "/apps/settings?app_id=$id" settings-default
send PUT "/apps/settings?app_id=$id" settings-put '{"version":2,"values":{"target_day":"thursday","show_label":true}}'
send PUT "/apps/settings?app_id=$id" settings-put-partial '{"version":2,"values":{"target_day":"monday"}}'
send GET "/apps/settings?app_id=$id" settings-after
sleep 2
bar "${base}/screen?display=0" > "$out/screen-before-relaunch.b64"
send POST "/apps/launch?app_id=$id" relaunch
sleep 3
bar "${base}/screen?display=0" > "$out/screen-thursday.b64"

# Uninstall while running, then reinstall: are the settings still there?
cli uninstall > "$out/cli-uninstall.txt"
send GET /apps/list list-after-uninstall
send POST "/apps/launch?app_id=$id" launch-not-installed
cli stop > "$out/cli-stop-nothing-running.txt" || true
cli install > /dev/null
send GET "/apps/settings?app_id=$id" settings-after-reinstall

echo "fixtures in ${out}; read them before committing"
