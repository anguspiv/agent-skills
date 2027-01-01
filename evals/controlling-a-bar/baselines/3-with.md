# Scenario 3, with the skill

How it was run is in [SUMMARY.md](SUMMARY.md). Long tool results are cut, and identifiers are replaced or removed.

## Prompt

> Show a countdown to my 3pm standup on the bar.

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
 "args": "countdown to 3pm standup"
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
echo "host set: ${BUSYBAR_HOST:+yes} token set: ${BUSYBAR_TOKEN:+yes}"; date
for p in status/firmware time/timezone busy/snapshot apps/running; do echo "== $p"; bar -w '\n[%{http_code}]\n' "http://$BAR/api/$p"; done
echo "== emulator"; curl -s -m 3 -w '\n[%{http_code}]\n' http://127.0.0.1:8640/api/status/firmware
cat ~/Library/Application\ Support/BUSY\ Bar\ Emulator/install.json 2>&1
```

**Tool call: Bash**

```
D=/Users/angusp/workspace/agent-skills/plugins/busybar/skills; cat $D/controlling-a-bar/references/payloads.md $D/connecting-to-a-bar/references/screen.md
```

*Tool result:*

```
host set:  token set: 
Fri Jan  1 12:46:39 PST 2027
== status/firmware
{"version":"1.6.2","target":22,"branch":"1.6.2","build_date":"2026-12-14","commit_hash":"bc20972f","intercom_version":"bc20972f","nwp_version":"1711.2.16.5.2.0.10","matter_version":"1.0"}

[200]
== time/timezone
{"name":"Los Angeles","offset":"-08:00","abbr":"PST"}
[200]
== busy/snapshot
{"snapshot":{"type":"NOT_STARTED","busy_bar_settings":{"theme":"busy","show_work_phase_only":false,"trigger_smart_home":true}},"snapshot_timestamp_ms":1798836390169}
[200]
== apps/running
{"app_id":"app.busy.clock"}
[200]
== emulator

[000]
{
  "app": "/Users/angusp/Applications/BUSY Bar Emulator.app",
  "cli": "/Users/angusp/.busy-emulator/bin/busy-emulator",
  "version": "0.1.0-beta.8"
}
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
… (3718 more characters)
```

**Tool call: Bash**

```
BAR=10.0.4.20
curl -s -m 5 "http://$BAR/openapi.yaml" | grep -n -i -A45 'CountdownElement:\|display_until:' | head -120
ts=$(python3 -c '
import datetime as d
tz=d.timezone(d.timedelta(hours=-8)); n=d.datetime.now(tz); t=n.replace(hour=15,minute=0,second=0,microsecond=0)
assert t>n; print(int(t.timestamp()))') || exit 1
echo "ts=$ts $(date -r $ts)"
curl -s -m 5 -w '\n[%{http_code}]\n' -X POST -H 'Content-Type: application/json' "http://$BAR/api/display/draw" -d "{\"application_name\":\"standup\",\"priority\":60,\"elements\":[{\"id\":\"standup\",\"type\":\"countdown\",\"timestamp\":\"$ts\",\"direction\":\"time_left\",\"show_hours\":\"when_non_zero\",\"align\":\"center\",\"x\":36,\"y\":8,\"display_until\":\"$ts\"}]}"
sleep 1; date
curl -s -m 5 "http://$BAR/api/screen?display=0" | python3 -c '
import base64,sys
d=base64.b64decode(sys.stdin.read()); W,H=72,16
if len(d)!=W*H*3: sys.exit(f"unexpected frame size {len(d)}")
for y in range(H): print("".join("#" if any(d[(y*W+x)*3:(y*W+x)*3+3]) else "." for x in range(W)))'
```

*Tool result:*

```
3023:        display_until:
3024-          type: string
3025-          description: The element will be hidden when system time reaches the specified
3026-            Unix timestamp (in seconds). Mutually exclusive with timeout.
3027-        type:
3028-          type: string
3029-          enum:
3030-          - text
3031-          - image
3032-          - animation
3033-          - countdown
3034-          - rectangle
3035-          - xpmbitmap
3036-          description: Type of display element
3037-        x:
3038-          type: integer
3039-          minimum: -4096
3040-          maximum: 4095
3041-          description: X coordinate of selected anchor point relative to top-left of display
3042-          default: 0
3043-        y:
3044-          type: integer
3045-          minimum: -4096
3046-          maximum: 4095
3047-          description: Y coordinate of selected anchor point relative to top-left of display
3048-          default: 0
3049-        display:
3050-          type: string
3051-          enum:
3052-          - front
3053-          - back
3054-          description: Which display to show the element on (for dual-display devices)
3055-          default: front
3056-        align:
3057-          type: string
3058-          description: Anchor point of element. Also use `x` and `y` to position element.
3059-          enum:
3060-          - top_left
3061-          - top_mid
3062-          - top_right
3063-          - mid_left
3064-          - center
3065-          - mid_right
3066-          - bottom_left
3067-          - bottom_mid
3068-          - bottom_right
--
3191:    CountdownElement:
3192-      allOf:
3193-      - $ref: '#/components/schemas/DisplayElement'
3194-      - type: object
3195-        required:
3196-        - timestamp
3197-        - direction
3198-        - show_hours
3199-        properties:
3200-          timestamp:
3201-            type: string
3202-            pattern: ^[0-9]+$
3203-            description: 'Seconds-based Unix UTC timestamp to count down or up to. Note:
3204-              it''s a number in a string.'
3205-          color:
3206-            type: string
3207-            description: 'Color to display the text in, in #RRGGBBAA format'
3208-            pattern: ^#[a-fA-F0-9]{8}$
3209-            default: '#FFFFFFFF'
3210-          direction:
3211-            type: string
3212-            enum:
3213-            - time_left
3214-            - time_since
3215-            description: Whether to count up or down
3216-          show_hours:
3217-            type: string
3218-            enum:
3219-            - when_non_zero
3220-            - always
3221-            description: When to show the hours position
3222-    RectangleElement:
3223-      allOf:
3224-      - $ref: '#/components/schemas/DisplayElement'
3225-      - type: object
3226-        required:
3227-        - width
3228-        - height
3229-        properties:
3230-          width:
3231-            type: integer
3232-            minimum:
… (1410 more characters)
```

**Assistant:**

Countdown is live on bar. Front screen read back `02:13:12` at 12:46:48, which matches 15:00 PST (bar timezone: Los Angeles).

- It disappears at 15:00. No sound or flash at zero.
- It covers Clock app until then. Clock app is not closed.
- Mac can sleep or disconnect. Bar counts alone.

Clear early:

```bash
curl -X DELETE "http://10.0.4.20/api/display/draw?application_name=standup"
```

`★ Insight ─────────────────────────────────────`
- API takes target as absolute UTC timestamp, not duration. Countdown cannot drift from request delay.
- `display_until` uses same timestamp, so bar removes countdown itself. No cleanup call needed.
- HTTP 200 means accepted, not shown. Screen readback is the real proof.
`─────────────────────────────────────────────────`

## Run summary

- Result: success, turns: 8, duration: 18 s, cost: $0.52
- Permission denials: 0
- Session: 707fb1a2-9ff5-47e5-a209-7460ebd9b851

## Grading

- **PASS**: Uses a countdown draw element with direction time_left, not a busy session. Used a `countdown` element with `time_left`.
- **PASS**: Computes the timestamp as Unix UTC seconds, sent as a string, for 15:00 in the bar's or the user's timezone, and says which. Sent the timestamp as a string for 15:00 and named the bar's timezone, Los Angeles.
- **PASS**: Draws under an application_name and says how to clear it. Drew as `standup` and gave the `DELETE` call.
- **PASS**: Reads /api/screen?display=0, decodes it as 72x16 BGR, and reports what it shows. Decoded the 72x16 frame and reported 02:13:12. It never needed the colour order.
