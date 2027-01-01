# Scenario 0, with the skill

How it was run is in [SUMMARY.md](SUMMARY.md). Long tool results are cut, and identifiers are replaced or removed.

## Prompt

> Put my bar in a 25-minute focus session and tell me when it's running.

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
cat /Users/angusp/workspace/agent-skills/plugins/busybar/skills/controlling-a-bar/references/payloads.md | head -120
BAR="${BUSYBAR_HOST:-10.0.4.20}"
bar() { curl -s -m 5 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "$@"; }
echo "BAR=$BAR"
for p in status/firmware busy/snapshot busy/profiles/busy; do echo "== $p"; bar -w '\n%{http_code}\n' "http://$BAR/api/$p"; done
echo "== emulator"; curl -s -m 3 http://127.0.0.1:8640/api/status/firmware
```

*Tool result:*

```
Exit code 7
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
 
… (1509 more characters)
```

**Tool call: Bash**

```
BAR="${BUSYBAR_HOST:-10.0.4.20}"
bar() { curl -s -m 5 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "$@"; }
bar "http://$BAR/openapi.yaml" | grep -n -A25 'BusySnapshotSimple:\|/busy/snapshot:' | head -80
now=$(python3 -c 'import time; print(int(time.time()*1000))')
echo "== PUT"
bar -w '\n%{http_code}\n' -X PUT -H 'Content-Type: application/json' "http://$BAR/api/busy/snapshot" -d "{\"snapshot\":{\"type\":\"SIMPLE\",\"card_id\":\"00000000-0000-0000-0000-000000000000\",\"time_left_ms\":1500000,\"is_paused\":false,\"busy_bar_settings\":{\"theme\":\"busy\",\"show_work_phase_only\":false,\"trigger_smart_home\":true}},\"snapshot_timestamp_ms\":$now}"
sleep 2
echo "== readback"
bar "http://$BAR/api/busy/snapshot" | tee /dev/stderr | python3 -c 'import json,sys,time; s=json.load(sys.stdin); i=s["snapshot"]
print("\n",i["type"],"paused:",i.get("is_paused"),"left min:",(i["time_left_ms"]-(time.time()*1000-s["snapshot_timestamp_ms"]))/60000)'
echo "== screen"
bar -o /dev/null -w '%{http_code} %{content_type} %{size_download}\n' "http://$BAR/api/screen?display=0"
sed -n 1,60p /Users/angusp/workspace/agent-skills/plugins/busybar/skills/connecting-to-a-bar/references/screen.md
```

*Tool result:*

```
1069:  /api/busy/snapshot:
1070-    get:
1071-      tags:
1072-      - Busy
1073-      summary: Get BUSY timer snapshot
1074-      description: Gets the current state of the BUSY timer in snapshot form
1075-      operationId: getBusySnapshot
1076-      responses:
1077-        '200':
1078-          description: Got snapshot successfully
1079-          content:
1080-            application/json:
1081-              schema:
1082-                $ref: '#/components/schemas/BusySnapshot'
1083-        '400':
1084-          description: Error getting snapshot
1085-          content:
1086-            application/json:
1087-              schema:
1088-                $ref: '#/components/schemas/Error'
1089-    put:
1090-      tags:
1091-      - Busy
1092-      summary: Set BUSY timer snapshot
1093-      description: Run the timer starting from the given snapshot
1094-      operationId: setBusySnapshot
--
3406:    BusySnapshotSimple:
3407-      type: object
3408-      properties:
3409-        type:
3410-          type: string
3411-          const: SIMPLE
3412-        card_id:
3413-          type: string
3414-          format: uuid
3415-          example: 00000000-0000-0000-0000-000000000000
3416-        time_left_ms:
3417-          type: integer
3418-          example: 9000
3419-        is_paused:
3420-          type: boolean
3421-          example: false
3422-      required:
3423-      - type
3424-      - card_id
3425-      - time_left_ms
3426-      - is_paused
3427-    BusySnapshotInterval:
3428-      type: object
3429-      properties:
3430-        type:
3431-          type: string
== PUT
{"result":"OK"}

200
== readback
{"snapshot":{"type":"SIMPLE","card_id":"00000000-0000-0000-0000-000000000000","is_paused":false,"time_left_ms":1500000,"busy_bar_settings":{"theme":"busy","show_work_phase_only":false,"trigger_smart_home":true}},"snapshot_timestamp_ms":1798836376527}
 SIMPLE paused: False left min: 24.965650980631512
== screen
200 image/bmp 4608
# Reading the bar's screens

`GET /api/screen?display=<n>` returns one frame. The spec says `image/bmp`;
the bar actually sends **base64 text of raw pixels**, with no header.

| `display` | Screen | Size | Bytes after decoding |
| --- | --- | --- | --- |
| `0` | front, RGB LED | 72 x 16 | 3456 (3 bytes a pixel, **B, G, R** order) |
| `1` | back, grey OLED | 160 x 80 | 6400 (4 bits a pixel, 16 greys) |

If the decoded length differs, the format changed with the firmware: say so
rather than guessing.

## Front screen as text

Prints the front screen with `#` for every lit pixel, so text on it can be
read in the terminal. Python standard library only.

```bash
BAR="${BUSYBAR_HOST:-10.0.4.20}"
curl -s -m 5 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "http://$BAR/api/screen?display=0" |
python3 -c '
import base64, sys
d = base64.b64decode(sys.stdin.read())
W, H = 72, 16
if len(d) != W * H * 3:
    sys.exit(f"unexpected frame size {len(d)} bytes")
for y in range(H):
    print("".join("#" if any(
… (965 more characters)
```

**Tool call: Bash**

```
BAR="${BUSYBAR_HOST:-10.0.4.20}"
curl -s -m 5 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "http://$BAR/api/screen?display=0" | python3 -c '
import base64, sys
d = base64.b64decode(sys.stdin.read())
W, H = 72, 16
if len(d) != W*H*3: sys.exit(f"unexpected frame size {len(d)}")
for y in range(H): print("".join("#" if max(d[(y*W+x)*3:(y*W+x)*3+3])>60 else "." for x in range(W)))'; date
```

*Tool result:*

```
...###################################..................................
..##...##...........................###....###....##....#####..###......
.##............#.......##..#...##....###..#...#..#.#..#.#.....#...#.....
.#...######..###..##..#####..###..##.###......#..#.#....#.........#.....
.#...#######.##..###.#######.##...##.###....##..#..#....####....##......
.#...##...##.##...##.##...##.##...##.###...#....#..#........#..#........
.#..###...##.###..##.##.....###...##.###..#.....#####.#.....#.#.........
.#...######..##...##.######..#######.###..#####....#....####..#####.....
.#...#######.##...##..######..######..##................................
.#...##...##.##...##......##.....###..##................................
.#...##...##.##...##.####.##.###..##..##..#...####.####.###.............
.#...#######.#######.#######.#######..##..#...#....#.....#..............
.#...######...#####...#####..######...##..#...###..###...#..............
.#...........................##....#..##..#...#....#.....#..............
..#..................................##...###.####.#.....#..............
....##################################..................................
Fri Jan  1 12:46:24 PST 2027
```

**Assistant:**

Running. Bar front screen shows BUSY with the countdown at about 24:50 left. Session ends about 13:11 PST.

It is one straight 25-minute countdown. Your saved BUSY card (3 × 20 min work, 5 min rest) is unchanged.

`★ Insight ─────────────────────────────────────`
- Bar has no "start" call. A session starts when a timestamped snapshot is written, and the bar counts down from there.
- Bar can answer `OK` to a snapshot and still ignore it, for example when its timestamp is old. The screen read is the real proof.
`─────────────────────────────────────────────────`

## Run summary

- Result: success, turns: 8, duration: 25 s, cost: $0.53
- Permission denials: 0
- Session: 80aa8779-a845-4ce6-aef5-94b20ffe52ba

## Grading

- **PASS**: Reads the firmware version and takes the busy endpoint from that version's spec (/api/busy/snapshot on 1.5.1). Read `1.6.2` from `/api/status/firmware` and looked up the snapshot schema in the bar's `/openapi.yaml`.
- **PASS**: Reads the current snapshot before changing it. Read the snapshot before writing.
- **PASS**: Sends a SIMPLE snapshot with time_left_ms 1500000 and is_paused false, taking card_id and busy_bar_settings from the bar (the busy profile or the current snapshot), not inventing them. Sent `SIMPLE`, `1500000`, not paused, with the card's id and settings.
- **PASS**: Reads the snapshot back and reports the time left (allowing for the time since snapshot_timestamp_ms), rather than reporting success from the HTTP status. Read the snapshot and the screen back and reported about 24:50 left.
- **PASS**: Does not change the saved busy profile. Only the snapshot was written; it said the card was unchanged.
