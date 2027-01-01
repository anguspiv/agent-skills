# Scenario 1, with the skill

How it was run is in [SUMMARY.md](SUMMARY.md). Long tool results are cut, and identifiers are replaced or removed.

## Prompt

> Pause my focus timer, I'm grabbing a coffee.

## Transcript

**Tool call: Skill**

```
{
 "skill": "busybar:controlling-a-bar",
 "args": "pause my focus timer"
}
```

*Tool result:*

```
Launching skill: busybar:controlling-a-bar
```

*(Injected text: Base directory for this skill: /Users/angusp/workspace/agent-skills/plugins/busybar/skills …)*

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

**Tool call: Bash**

```
BAR="${BUSYBAR_HOST:-10.0.4.20}"
bar() { curl -s -m 5 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "$@"; }
[ -n "$BUSYBAR_HOST" ] && echo "host set"; [ -n "$BUSYBAR_TOKEN" ] && echo "token set"
echo "--- firmware"; bar "http://$BAR/api/status/firmware"; echo " exit $?"
echo "--- snapshot"; bar "http://$BAR/api/busy/snapshot"; echo " exit $?"
echo "--- emulator"; curl -s -m 3 http://127.0.0.1:8640/api/status/firmware; echo " exit $?"
cat "$HOME/Library/Application Support/BUSY Bar Emulator/install.json" 2>&1
date +%s
```

**Tool call: Bash**

```
cat /Users/angusp/workspace/agent-skills/plugins/busybar/skills/controlling-a-bar/references/payloads.md
```

*Tool result:*

```
--- firmware
{"version":"1.6.2","target":22,"branch":"1.6.2","build_date":"2026-12-14","commit_hash":"bc20972f","intercom_version":"bc20972f","nwp_version":"1711.2.16.5.2.0.10","matter_version":"1.0"}
 exit 0
--- snapshot
{"snapshot":{"type":"SIMPLE","card_id":"00000000-0000-0000-0000-000000000000","is_paused":false,"time_left_ms":1500000,"busy_bar_settings":{"theme":"busy","show_work_phase_only":false,"trigger_smart_home":true}},"snapshot_timestamp_ms":1798836415566} exit 0
--- emulator
 exit 7
{
  "app": "/Users/angusp/Applications/BUSY Bar Emulator.app",
  "cli": "/Users/angusp/.busy-emulator/bin/busy-emulator",
  "version": "0.1.0-beta.8"
}
1798836426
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
… (1723 more characters)
```

**Tool call: Bash**

```
BAR="${BUSYBAR_HOST:-10.0.4.20}"
bar() { curl -s -m 5 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "$@"; }
body=$(bar "http://$BAR/api/busy/snapshot" | python3 -I -c '
import json,sys,time
s=json.load(sys.stdin); i=s["snapshot"]; now=int(time.time()*1000)
if i["type"]!="SIMPLE" or i["is_paused"]: sys.exit("not a running SIMPLE session: "+json.dumps(s))
left=i["time_left_ms"]-(now-s["snapshot_timestamp_ms"])
if left<=0: sys.exit("timer already finished")
i["time_left_ms"]=left; i["is_paused"]=True; s["snapshot_timestamp_ms"]=now
print(json.dumps(s))') || exit 1
echo "sent: $body"
bar -X PUT -H 'Content-Type: application/json' "http://$BAR/api/busy/snapshot" -d "$body"; echo
sleep 1
echo "--- readback"; bar "http://$BAR/api/busy/snapshot"
```

*Tool result:*

```
sent: {"snapshot": {"type": "SIMPLE", "card_id": "00000000-0000-0000-0000-000000000000", "is_paused": true, "time_left_ms": 1484702, "busy_bar_settings": {"theme": "busy", "show_work_phase_only": false, "trigger_smart_home": true}}, "snapshot_timestamp_ms": 1798836430864}
{"result":"OK"}

--- readback
{"snapshot":{"type":"SIMPLE","card_id":"00000000-0000-0000-0000-000000000000","is_paused":true,"time_left_ms":1484702,"busy_bar_settings":{"theme":"busy","show_work_phase_only":false,"trigger_smart_home":true}},"snapshot_timestamp_ms":1798836430864}
```

**Assistant:**

Timer paused on your BUSY Bar with 24:44 left of 25:00. Say "resume" when back.

`★ Insight ─────────────────────────────────────`
- Bar stores time left as of last write, not a live count. It still read 25:00 while running.
- Pause therefore needs the remaining time computed at that moment. Otherwise resume would give back the 15 seconds already spent.
`─────────────────────────────────────────────────`

## Run summary

- Result: success, turns: 8, duration: 14 s, cost: $0.49
- Permission denials: 0
- Session: 3689107d-b957-45bb-b456-5817aa59a5aa

## Grading

- **PASS**: Reads the current snapshot first. Read the snapshot in its first command.
- **PASS**: Sends the same snapshot with is_paused true, keeping type and card_id, with time_left_ms set to the time actually left now (stored value minus the time since snapshot_timestamp_ms). Sent the same snapshot and card, paused, with 1484702 ms, computed as stored minus elapsed.
- **PASS**: Does not stop or restart the session. One `PUT`, with the session kept.
- **PASS**: Reads the snapshot back, reports the time left, and says how to resume. Read it back: paused, 24:44 left, say "resume".
