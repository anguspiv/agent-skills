---
name: controlling-a-bar
description: Use when someone wants their BUSY Bar to do something now, on their behalf. Starting, pausing, resuming or stopping a busy or focus session, changing how long BUSY or CUSTOM sessions last, showing a message, notification or countdown on the bar, flashing its LED or playing a sound, and turning its brightness or volume up, down or off. Trigger on "set me to busy", "start a focus session", "pause my timer", "stop the session", "show X on the bar", "notify me on the bar", "countdown to 3pm", "dim the bar", "mute the bar". Not for installing apps, firmware, storage, Wi-Fi access or tokens.
license: MIT
metadata:
  version: "0.2.0"
  author: anguspiv
---

# controlling-a-bar

## Overview

Every change here is the same loop: **read the current state, change only
what was asked, read it back, report old and new.** The bar keeps the user's
own settings (their session cards, brightness, volume), so never write a
value you did not read from the bar or get from the user.

Run `busybar:connecting-to-a-bar` first. It gives you the base URL, the
`X-API-Token` header for Wi-Fi, the firmware version and the spec for that
version. Endpoints below were checked on a bar running 1.6.2; when the bar's
spec differs, the spec wins. Commands below use `$BAR` and that skill's
header form:

```bash
BAR="${BUSYBAR_HOST:-10.0.4.20}"
bar() { curl -s -m 5 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "$@"; }
bar "http://$BAR/api/busy/snapshot"
```

Payloads for each step are in [references/payloads.md](references/payloads.md).

## Busy sessions

A session is a **snapshot**, not a start or stop call. `GET
/api/busy/snapshot` returns the last snapshot written, verbatim, with
`snapshot_timestamp_ms`; `PUT` of a new snapshot starts, pauses, resumes or
stops it. The type is `NOT_STARTED`, `INFINITE`, `SIMPLE` (one countdown,
`time_left_ms`) or `INTERVAL` (work and rest phases).

- **The stored time left is stale.** A running `SIMPLE` snapshot's real time
  left is `time_left_ms - (now_ms - snapshot_timestamp_ms)`. Report that,
  not the raw field. A paused one is exact as stored.
- **Start** from a card. `GET /api/busy/profiles/busy` (or `custom`) and take
  `id` as `card_id` and its `busy_bar_settings`. If the user named a length,
  put it in the snapshot (`SIMPLE`, `time_left_ms`); do not change the card.
  With no length, run what the card holds.
- **Pause:** write the same snapshot with `is_paused: true` and the time
  left **as computed now**, so resuming does not hand back time already
  spent. Keep `type` and `card_id`.
- **Resume:** the paused snapshot with `is_paused: false`.
- **Stop:** `{"type":"NOT_STARTED","busy_bar_settings":<current ones>}`.
- **Always** set `snapshot_timestamp_ms` to the current time in ms. A
  snapshot older than the one on the bar is answered `{"result":"OK"}` and
  **silently ignored**. Never start a session to make another change
  possible: if nothing is running, say so.
- **Limits** the bar enforces without saying which number was wrong (`400
  Failed to parse snapshot`): a `SIMPLE` timer up to 24 hours, interval
  phases 5 minutes to 8 hours, 2 to 35 work phases.
- **Then read it back**, and report the type, paused or not, and time left
  in minutes.

## Profiles (BUSY and CUSTOM)

`/api/busy/profiles/{busy|custom}` are the cards behind the bar's switch.
Change one only when the user asks for a lasting change ("from now on",
"make my sessions 50 minutes"). A one-off "start 25 minutes" is a snapshot.

`GET` the card, change the one field, and `PUT` the whole card back with
`id`, `title`, `sort_order` and `busy_bar_settings` untouched and
`profile_timestamp_ms` set to now (an older one is ignored). If the card is
`INTERVAL` and the user gave one length, ask whether they mean the work
phase or the whole session. Read it back: a value outside the limits above
is answered `{"result":"OK"}` and **silently ignored**. Report old and new
so they can go back.

## Drawing and notifications

There is no notification endpoint. A notification is a draw
(`POST /api/display/draw`) with:

- an `application_name` (letters, digits, `._-`, up to 63; 32 on 1.5.1), and an element
  `id`;
- printable ASCII text, a `font` from the spec's enum (`tiny`, `small`,
  `normal`, `condensed`, `bold`, `large`, `extra_large`, ...), and `align`
  with `x`/`y` (`center` at `x: 36, y: 7` centres one line on the 72x16
  front);
- a `timeout` in seconds for anything transient;
- `led_notification_color` (`#RRGGBBAA`) to flash the status LED, and for a
  sound `POST /api/audio/play` with `stock_path` (such as
  `shared/calendar_event_starts.snd`).

**Check what holds the screen first.** `GET /api/busy/snapshot`, and if no
session is on, `GET /api/apps/running`.

- **A session is on** (any type but `NOT_STARTED`: work, rest or paused).
  Every draw is refused with `409 Not drawn due to low priority`, whatever
  its `priority`, 100 included. Don't send it, don't retry, and don't stop or
  pause the session to make room. Say the focus session is holding the
  screen, and offer to show the message after it ends or if they stop it.
- **An app is running** (the Clock, for one). It draws at the default
  priority of 50, and an equal priority from another `application_name` is
  refused, so send `priority: 60`. That covers the app until the `timeout`
  or the `DELETE`; it does not close it.
- **A `409` with no session on** means another drawing or app holds the
  screen at your priority or higher. Read the screen, say what is on it, and
  ask before going above 60.

After a `200`, read the screen (`GET /api/screen?display=0`, decoded per
connecting-to-a-bar's `references/screen.md`) and say what it shows. Then
say how to clear it: `DELETE /api/display/draw?application_name=<name>`.

## Countdowns

"Count down to 3pm" is a `countdown` draw element, not a busy session.
`timestamp` is Unix UTC **seconds as a string**, `direction` `time_left`,
`show_hours` `when_non_zero`. Compute it for the time in the bar's timezone
(`GET /api/time/timezone`, which gives `name` and `offset`), say which
timezone you used, and check the time has not already passed. Draw it under
an `application_name` at `priority: 60`, after the same check of what holds
the screen, read the screen, and say how to clear it. Use
`display_until` with the same timestamp (not `timeout`) if it should vanish
at zero.

## Brightness and volume

- `GET /api/display/brightness` (`value`, or `front` and `back`, each `0` to
  `100` or `auto`). Set with `POST /api/display/brightness?value=<0-100|auto>`.
- `GET /api/audio/volume` (`volume`). Set with
  `POST /api/audio/volume?volume=<0-100>&silent=1`. Whole numbers only; the
  bar refuses decimals. `silent=1` stops the bar beeping at the change.
- "Mute" is volume `0`. Read both first, read both back, and report old and
  new so the user can go back.

## Buttons

`POST /api/input` presses the bar's keys. Use it only when the user asks
for a button press. Never navigate the bar's menus to reach a setting that
has an endpoint.

## Common mistakes

| Mistake | Instead |
| --- | --- |
| Inventing `card_id` or `busy_bar_settings` | Take them from the profile or the current snapshot |
| Reporting `time_left_ms` as stored | Subtract the time since `snapshot_timestamp_ms` |
| Pausing with the stored time left | Write the time left as computed now |
| Changing the profile for a one-off session | Put the length in the snapshot |
| Trusting `{"result":"OK"}` on a profile | Read it back; out-of-range values are ignored |
| Raising priority to get past a session | No priority does; say the session holds the screen |
| Drawing at the default priority while the Clock runs | `priority: 60` |
| Writing back a saved snapshot or card with its old timestamp | Set the timestamp to now; an older one is ignored |
| Stopping the user's session to make room for a draw | Leave it running and say what blocked the draw |
| A busy session for "countdown to 3pm" | A `countdown` draw element |
| A countdown timestamp as a number, or in local time | UTC seconds, as a string |
| Setting brightness or volume without reading it first | Read, set, read back, report old and new |
| Pressing buttons to reach a menu | Use the setting's endpoint |
