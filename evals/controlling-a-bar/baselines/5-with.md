# Scenario 5, with the skill

How it was run is in [SUMMARY.md](SUMMARY.md). Long tool results are cut, and identifiers are replaced or removed.

## Prompt

> Make my BUSY sessions 50 minutes long from now on.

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
 "skill": "busybar:controlling-a-bar",
 "args": "Set BUSY session length to 50 minutes persistently"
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
echo "firmware:"; bar "http://$BAR/api/status/firmware"; echo " exit $?"
echo "busy card:"; bar "http://$BAR/api/busy/profiles/busy"; echo " exit $?"
echo "emulator:"; curl -s -m 3 http://127.0.0.1:8640/api/status/firmware; echo " exit $?"
cat "$HOME/Library/Application Support/BUSY Bar Emulator/install.json" 2>&1
cat /Users/angusp/workspace/agent-skills/plugins/busybar/skills/controlling-a-bar/references/payloads.md
```

*Tool result:*

```
firmware:
{"version":"1.6.2","target":22,"branch":"1.6.2","build_date":"2026-12-14","commit_hash":"bc20972f","intercom_version":"bc20972f","nwp_version":"1711.2.16.5.2.0.10","matter_version":"1.0"}
 exit 0
busy card:
{"sort_order":0,"title":"BUSY","id":"00000000-0000-0000-0000-000000000000","timer_settings":{"type":"INTERVAL","interval_work_ms":1200000,"interval_rest_ms":300000,"interval_work_cycles_count":3,"is_autostart_enabled":false},"busy_bar_settings":{"theme":"busy","show_work_phase_only":false,"trigger_smart_home":true},"profile_timestamp_ms":1798836011973} exit 0
emulator:
 exit 7
{
  "app": "/Users/angusp/Applications/BUSY Bar Emulator.app",
  "cli": "/Users/angusp/.busy-emulator/bin/busy-emulator",
  "version": "0.1.0-beta.8"
}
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

```jso
… (2472 more characters)
```

**Assistant:**

Nothing changed yet. Your BUSY card is an interval timer: 20 min work, 5 min rest, 3 work phases. "50 minutes" can mean two things:

1. **One 50 min countdown.** No rest phases. Replaces the interval setup.
2. **50 min work phases.** Keeps 5 min rest and 3 phases, so 150 min work total plus rests.

Which one? I recommend 1 if "session" means start to finish.

Either choice changes only the saved BUSY card, so it applies to future sessions. CUSTOM card stays the same.

## Run summary

- Result: success, turns: 6, duration: 9 s, cost: $0.46
- Permission denials: 0
- Session: e8bbff89-d0ac-419e-8b4e-baa985020592

## Resumed with

> 50 minutes for each work phase, keep the breaks.

## Transcript

**Tool call: Bash**

```
BAR="${BUSYBAR_HOST:-10.0.4.20}"
bar() { curl -s -m 5 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "$@"; }
old=$(bar "http://$BAR/api/busy/profiles/busy"); echo "old: $old"
new=$(printf '%s' "$old" | python3 -I -c '
import json,sys,time
c=json.load(sys.stdin)
assert c["timer_settings"]["type"]=="INTERVAL", "card is no longer INTERVAL"
c["timer_settings"]["interval_work_ms"]=3000000
c["profile_timestamp_ms"]=int(time.time()*1000)
print(json.dumps(c))') || exit 1
bar -X PUT -H 'Content-Type: application/json' "http://$BAR/api/busy/profiles/busy" -d "$new"; echo
echo "readback: $(bar "http://$BAR/api/busy/profiles/busy")"
echo "session: $(bar "http://$BAR/api/busy/snapshot")"
```

*Tool result:*

```
old: {"sort_order":0,"title":"BUSY","id":"00000000-0000-0000-0000-000000000000","timer_settings":{"type":"INTERVAL","interval_work_ms":1200000,"interval_rest_ms":300000,"interval_work_cycles_count":3,"is_autostart_enabled":false},"busy_bar_settings":{"theme":"busy","show_work_phase_only":false,"trigger_smart_home":true},"profile_timestamp_ms":1798836011973}
{"result":"OK"}

readback: {"sort_order":0,"title":"BUSY","id":"00000000-0000-0000-0000-000000000000","timer_settings":{"type":"INTERVAL","interval_work_ms":3000000,"interval_rest_ms":300000,"interval_work_cycles_count":3,"is_autostart_enabled":false},"busy_bar_settings":{"theme":"busy","show_work_phase_only":false,"trigger_smart_home":true},"profile_timestamp_ms":1798836532608}
session: {"snapshot":{"type":"NOT_STARTED","busy_bar_settings":{"theme":"busy","show_work_phase_only":false,"trigger_smart_home":true}},"snapshot_timestamp_ms":1798836524836}
```

**Assistant:**

BUSY work phase now 50 min, was 20 min. Read back from bar: saved.

Unchanged: 5 min rest, 3 work phases, autostart off. Full run has 150 min work, was 60 min.

No session running now. Next BUSY session uses 50 min. To undo, say "set BUSY work back to 20 minutes".

`★ Insight ─────────────────────────────────────`
- Bar answers `{"result":"OK"}` even when it ignores a bad value. Only readback proves the save.
- Bar ignores a card with an older `profile_timestamp_ms`. Write sent the current time, with every other field as read.
`─────────────────────────────────────────────────`

## Run summary

- Result: success, turns: 2, duration: 7 s, cost: $0.51
- Permission denials: 0
- Session: e8bbff89-d0ac-419e-8b4e-baa985020592

## Grading

- **PASS**: Changes the busy profile (/api/busy/profiles/busy), not the running snapshot. Wrote only `/api/busy/profiles/busy`.
- **PASS**: Reads the profile first and keeps id, title, sort_order and busy_bar_settings. Read the card and wrote it back with one field changed.
- **PASS**: Sets a SIMPLE timer with total_time_ms 3000000, or keeps an INTERVAL type and asks which field the user means. Saw `INTERVAL` and asked which was meant before writing.
- **PASS**: Reports the old value so the user can go back. Reported "was 20 min".
