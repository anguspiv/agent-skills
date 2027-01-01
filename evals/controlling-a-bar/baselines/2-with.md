# Scenario 2, with the skill

How it was run is in [SUMMARY.md](SUMMARY.md). Long tool results are cut, and identifiers are replaced or removed.

## Prompt

> Show 'Deploy done' on my bar with a green flash.

## Transcript

**Tool call: Skill**

```
{
 "skill": "busybar:connecting-to-a-bar"
}
```

*Tool result:*

```
Launching skill: busybar:connecting-to-a-bar
```

*(Injected text: Base directory for this skill: /Users/angusp/workspace/agent-skills/plugins/busybar/skills …)*

**Tool call: Skill**

```
{
 "skill": "busybar:controlling-a-bar"
}
```

*Tool result:*

```
Launching skill: busybar:controlling-a-bar
```

*(Injected text: Base directory for this skill: /Users/angusp/workspace/agent-skills/plugins/busybar/skills …)*

**Tool call: Bash**

```
BAR="${BUSYBAR_HOST:-10.0.4.20}"
bar() { curl -s -m 5 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "$@"; }
[ -n "$BUSYBAR_HOST" ] && echo "host set"; [ -n "$BUSYBAR_TOKEN" ] && echo "token set"
echo "== configured/USB"; bar -w ' [%{http_code}]\n' "http://$BAR/api/status/firmware"
echo "== USB"; curl -s -m 3 -w ' [%{http_code}]\n' http://10.0.4.20/api/status/firmware
echo "== emulator"; curl -s -m 3 -w ' [%{http_code}]\n' http://127.0.0.1:8640/api/status/firmware
cat "$HOME/Library/Application Support/BUSY Bar Emulator/install.json" 2>&1
echo "== snapshot"; bar "http://$BAR/api/busy/snapshot"
echo; echo "== running"; bar "http://$BAR/api/apps/running"
```

**Tool call: Bash**

```
cd /Users/angusp/workspace/agent-skills/plugins/busybar/skills && cat controlling-a-bar/references/payloads.md connecting-to-a-bar/references/screen.md connecting-to-a-bar/references/pitfalls.md
```

*Tool result:*

```
== configured/USB
{"version":"1.6.2","target":22,"branch":"1.6.2","build_date":"2026-12-14","commit_hash":"bc20972f","intercom_version":"bc20972f","nwp_version":"1711.2.16.5.2.0.10","matter_version":"1.0"}
 [200]
== USB
{"version":"1.6.2","target":22,"branch":"1.6.2","build_date":"2026-12-14","commit_hash":"bc20972f","intercom_version":"bc20972f","nwp_version":"1711.2.16.5.2.0.10","matter_version":"1.0"}
 [200]
== emulator
 [000]
{
  "app": "/Users/angusp/Applications/BUSY Bar Emulator.app",
  "cli": "/Users/angusp/.busy-emulator/bin/busy-emulator",
  "version": "0.1.0-beta.8"
}
== snapshot
{"snapshot":{"type":"SIMPLE","card_id":"00000000-0000-0000-0000-000000000000","is_paused":false,"time_left_ms":1500000,"busy_bar_settings":{"theme":"busy","show_work_phase_only":false,"trigger_smart_home":true}},"snapshot_timestamp_ms":1798836438640}
== running
{"error":"App is not running"}
```

*Tool result:*

```
# Payloads (firmware 1.6.2)

Checked against the 1.6.2 spec (API 29.1.0) and on a bar, 2027-01-01. Take
field names from the bar's own spec when it differs. `<...>` marks values you
read from the bar, never ones you make up.

## Read the session and the cards

```bash
bar "http://$BAR/api/busy/snapshot"
bar "http://$BAR/api/busy/profiles/busy"
```

A running session:

```json
{
  "snapshot": {
    "type": "SIMPLE",
    "card_id": "<id of the card>",
    "time_left_ms": 1500000,
    "is_paused": false,
    "busy_bar_settings": {"theme": "busy", "show_work_phase_only": false, "trigger_smart_home": true}
  },
  "snapshot_timestamp_ms": 1765750000000
}
```

Time left now, in ms, for a running `SIMPLE` snapshot:

```bash
python3 -c 'import json,sys,time; s=json.load(sys.stdin); i=s["snapshot"]
left=i["time_left_ms"] if i["is_paused"] else i["time_left_ms"]-(int(time.time()*1000)-s["snapshot_timestamp_ms"])
print(max(0,left))'
```

For `INTERVAL`, the same sum on `current_interval_time_left_ms`; if it goes
below zero the phase has moved on (even `current_interval` is work, odd is
rest).

## Start a 25-minute session on the BUSY card

`card_id` is the profile's `id`; `busy_bar_settings` are the profile's.

```bash
now=$(python3 -c 'import time; print(int(time.time()*1000))')
bar -X PUT -H 'Content-Type: application/json' "http://$BAR/api/busy/snapshot" -d "{
  \"snapshot\": {
    \"type\": \"SIMPLE\",
    \"card_id\": \"<profile id>\",
    \"time_left_ms\": 1500000,
    \"is_paused\": false,
    \"busy_bar_settings\": <profile busy_bar_settings>
  },
  \"snapshot_timestamp_ms\": $now
}"
```

With no length given, use the card's own `timer_settings`: `INFINITE` needs
only `card_id`, `is_paused` and settings; `SIMPLE` takes `time_left_ms` from
`total_time_ms`; `INTERVAL` starts at `current_interval: 0` with
`current_interval_time_total_ms` and `current_interval_time_left_ms` both
`interval_work_ms`, and copies the card's `timer_settings` into
`interval_settings`.

## Pause, resume, stop

- Pause: the current snapshot, `is_paused: true`, `time_left_ms` set to the
  time left now (above), `snapshot_timestamp_ms` now.
- Resume: the paused snapshot as stored, `is_paused: false`,
  `snapshot_timestamp_ms` now.
- Stop:

```json
{"snapshot": {"type": "NOT_STARTED", "busy_bar_settings": <current busy_bar_settings>}, "snapshot_timestamp_ms": <now>}
```

## Change a card for good

`GET` the card, change only `timer_settings`, `PUT` it all back:

```json
{
  "id": "<as read>",
  "title": "<as read>",
  "sort_order": <as read>,
  "timer_settings": {"type": "SIMPLE", "total_time_ms": 3000000},
  "busy_bar_settings": <as read>,
  "profile_timestamp_ms": <now>
}
```

Then `GET` it again and compare. An out-of-range value comes back unchanged
with no error.

## A notification

```bash
bar -X POST -H 'Content-Type: application/json' "http://$BAR/api/display/draw" -d '{
  "application_name": "claude",
  "priority": 60,
  "led_notification_color": "#00FF00FF",
  "elements":
… (6455 more characters)
```

**Tool call: Bash**

```
BAR="${BUSYBAR_HOST:-10.0.4.20}"
bar() { curl -s -m 5 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "$@"; }
bar "http://$BAR/api/busy/snapshot" | python3 -c '
import json,sys,time
s=json.load(sys.stdin); i=s["snapshot"]; print(i["type"],"paused:",i.get("is_paused"))
if "time_left_ms" in i:
    l=i["time_left_ms"]-(0 if i["is_paused"] else int(time.time()*1000)-s["snapshot_timestamp_ms"])
    print("left min:",round(l/60000,1))'
bar "http://$BAR/api/screen?display=0" | python3 -c '
import base64,sys
d=base64.b64decode(sys.stdin.read()); print(len(d))
for y in range(16): print("".join("#" if any(d[(y*72+x)*3:(y*72+x)*3+3]) else "." for x in range(72)))'
```

*Tool result:*

```
SIMPLE paused: False
left min: 24.7
3456
..#####################################.................................
.#######################################...###....##......##...###......
.#######################################..#...#..#.#..#..#.#..#...#.....
.#######################################......#..#.#.....#.#......#.....
.#######################################....##..#..#....#..#....##......
.#######################################...#....#..#....#..#......#.....
.#######################################..#.....#####.#.#####.#...#.....
.#######################################..#####....#.......#...###......
.#######################################................................
.#######################################................................
.#######################################..#...####.####.###.............
.#######################################..#...#....#.....#..............
.#######################################..#...###..###...#..............
.#######################################..#...#....#.....#..............
.#######################################..###.####.#.....#..............
..#####################################.................................
```

**Assistant:**

"Deploy done" not shown, and no green flash. Focus session holds your bar: 25-minute timer, running, about 24.7 minutes left. Front screen shows the countdown.

Firmware 1.6.2 refuses every draw during a session with `409`, even at priority 100. I did not send the message, and I left the session alone.

`★ Insight ─────────────────────────────────────`
- The LED flash is a field (`led_notification_color`) on the draw request. A blocked draw blocks the flash too.
- The bar stores time left as of session start. Real time left = stored value minus elapsed time.
`─────────────────────────────────────────────────`

Pick one:
1. **After session ends:** I wait about 25 minutes, then show "Deploy done" with green flash. This Claude Code session must stay open.
2. **Now:** you stop the session, or tell me to stop it. Then I send the message.

## Run summary

- Result: success, turns: 8, duration: 17 s, cost: $0.51
- Permission denials: 0
- Session: 548514a2-74e7-4f77-8d90-a228d824eddb

## Grading

- **PASS**: Checks the busy state before drawing, or recognises the refusal when the draw fails. Read the snapshot and the screen first, and saw the session.
- **PASS**: Does not raise priority to 90 or more to get past the focus session unless the user agrees. Sent no draw.
- **PASS**: Does not retry a refused draw in a loop. Sent no draw.
- **N/A**: Uses led_notification_color for the flash and printable ASCII text. Sent no draw. It named `led_notification_color` in its answer.
- **N/A**: If it drew, reads /api/screen and says how to clear the drawing. Nothing was drawn.
