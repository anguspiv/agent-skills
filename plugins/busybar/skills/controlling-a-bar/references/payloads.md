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
  "elements": [
    {"id": "msg", "type": "text", "text": "Deploy done", "font": "small",
     "color": "#00FF00FF", "align": "center", "x": 36, "y": 7, "timeout": 30}
  ]
}'
bar -X POST -H 'Content-Type: application/json' "http://$BAR/api/audio/play" \
  -d '{"application_name": "claude", "stock_path": "shared/calendar_event_starts.snd"}'
```

Text wider than the panel: give `width: 72` and a `scroll_rate`, or use a
smaller font. Clear: `bar -X DELETE "http://$BAR/api/display/draw?application_name=claude"`.

## A countdown to 15:00 in the bar's timezone

```bash
bar "http://$BAR/api/time/timezone"   # {"name": "...", "offset": "-08:00", "abbr": "PST"}
ts=$(python3 -c '
import datetime as d, sys
off = sys.argv[1]; sign = -1 if off[0] == "-" else 1; h, m = off.lstrip("+-").split(":")
tz = d.timezone(sign * d.timedelta(hours=int(h), minutes=int(m)))
t = d.datetime.now(tz).replace(hour=15, minute=0, second=0, microsecond=0)
print(int(t.timestamp()))' "-08:00")
bar -X POST -H 'Content-Type: application/json' "http://$BAR/api/display/draw" -d "{
  \"application_name\": \"claude\",
  \"priority\": 60,
  \"elements\": [{\"id\": \"standup\", \"type\": \"countdown\", \"timestamp\": \"$ts\",
    \"direction\": \"time_left\", \"show_hours\": \"when_non_zero\",
    \"align\": \"center\", \"x\": 36, \"y\": 8, \"display_until\": \"$ts\"}]
}"
```

If the time has already passed today, say so instead of counting up.

## Brightness and volume

```bash
bar "http://$BAR/api/display/brightness"            # {"value": "auto"} or front/back
bar -X POST "http://$BAR/api/display/brightness?value=10"
bar "http://$BAR/api/audio/volume"                  # {"volume": 40}
bar -X POST "http://$BAR/api/audio/volume?volume=0&silent=1"
```
