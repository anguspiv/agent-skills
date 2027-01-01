---
name: connecting-to-a-bar
description: Use before any work that touches a BUSY Bar, the desk display from busy.app. Finding it over USB, Wi-Fi or BUSY Bar Emulator, authenticating to its local HTTP API or the busy.app cloud API, reading its firmware version, and getting the API spec for that version. Trigger on "BUSY Bar", "busybar", "my bar", "is my bar connected", "show X on the bar", "make a bar app", a token from cloud.busy.app, 10.0.4.20, 127.0.0.1:8640, BUSYBAR_TOKEN, @busy-app/* or busylib. Every other busybar skill assumes this one ran first.
license: MIT
metadata:
  version: "0.1.2"
  author: anguspiv
---

# connecting-to-a-bar

## Overview

A BUSY Bar is reached three ways (USB, Wi-Fi, the busy.app cloud), each with
its own address and credential, and its HTTP API changes with every firmware
release. So the order is always: find the bar, read its firmware version, get
the spec for that version, and only then call anything else. What the spec
for the bar's firmware says beats any guide, example or memory, this one
included.

## 1. Find the bar

Run these yourself before asking the user anything. They only read.

1. **What the user said wins.** If they gave an address, use it. If they say
   they have no bar with them, or ask for the emulator, take the emulator path
   even if a bar answers on USB, and never claim to have reached a bar.
2. **USB:** `curl -s -m 3 http://10.0.4.20/api/status/firmware`. JSON with
   `version` means a bar is on USB and `version` is its firmware. USB needs no
   password.
3. **Environment:** `BUSYBAR_HOST` (an address) and `BUSYBAR_TOKEN` (the local
   password). Test with `[ -n "$BUSYBAR_TOKEN" ]`, never by echoing it.
4. **Emulator:** read `~/Library/Application Support/BUSY Bar Emulator/install.json`
   (Windows: `%LOCALAPPDATA%\BUSY Bar Emulator\install.json`). Its `cli` field
   is the `busy-emulator` path. A running emulator answers at
   `http://127.0.0.1:8640`. There is no Linux build.
5. **Nothing answered:** say so, and ask for the bar's Wi-Fi address, or
   whether it has no bar today. Do not scan the network, read `ifconfig` or
   `system_profiler`, or guess an address from this computer's own.

## 2. Authenticate

| Route | Base URL | Credential | Header |
| --- | --- | --- | --- |
| USB | `http://10.0.4.20/api` | none | none |
| Emulator | `http://127.0.0.1:8640/api` | none | none |
| Wi-Fi | `http://<bar>/api` | local password (4 to 32 letters or digits; 4 to 10 digits on 1.5.1) or a local access token | `X-API-Token: $BUSYBAR_TOKEN` |
| Cloud | `https://api.busy.app/busybar` | bar-scope token from cloud.busy.app | `Authorization: Bearer <token>` |

- **A cloud token is not a local password.** Tokens made at cloud.busy.app
  are for `api.busy.app`, not for `http://<bar>/api`. If the user hands you
  one for a local request, say so before sending anything, and offer: the
  bar's local password (set in the bar's web UI under Network > HTTP API),
  USB, or the same request through the cloud if the bar is linked to their
  account. If you do try it locally and get `403`, stop: send it at most
  once, never retry it.
- **Account-scope cloud tokens are refused by `/busybar`.** Only a bar-scope
  token works there.
- **`403 {"error":"Forbidden"}` over Wi-Fi** means a missing or wrong
  password, not a broken bar.
- **Probe with `/api/status/firmware`, not `/api/version`.** A bar with a
  password answers `/api/version` without one, so a bad token looks fine.
- **Secrets:** read tokens from the environment, never print them, and never
  write them to a file, script, `.env` or commit. No `curl -v`. If the user
  pastes one in chat, use it from there and suggest exporting it next time.

A header only when a token is set. Keep `-H` and the header as two
expansions: zsh does not split one `${BUSYBAR_TOKEN:+-H "..."}`, so curl gets
a header line starting with a space and the bar drops the connection
(`curl: (52) Empty reply from server`). This form works in bash, zsh and sh.

```bash
BAR="${BUSYBAR_HOST:-10.0.4.20}"
curl -s -m 5 ${BUSYBAR_TOKEN:+-H} ${BUSYBAR_TOKEN:+"X-API-Token: $BUSYBAR_TOKEN"} "http://$BAR/api/status/firmware"
```

## 3. Get the spec for that firmware

Use `version` from `/api/status/firmware` (such as `1.6.2`), not
`api_semver` from `/api/version`.

- From the bar: `http://<bar>/openapi.yaml`, or the page at `http://<bar>/docs`.
- From the cloud, for any released firmware:
  `https://api.busy.app/busybar/openapi.yaml?Name=<version>` (rendered at
  `https://api.busy.app/busybar/docs?urls.primaryName=<version>`).

On the bar, every path starts with `/api/`; through the cloud, with
`/busybar/`. A spec may use either, so swap the prefix to match your route
(`/busybar/display/draw` is `http://<bar>/api/display/draw`). Operations
marked `x-local-only` do not exist in the cloud. Take endpoints, field names,
font names and enum
values from that spec, and use only what that version has. When a guide or
example disagrees with it, the spec wins.

## 4. Pick the path

When the user wants to *make* something, the vendor's agent guide picks the
path: <https://go.busy.app/agents> (also at
`https://raw.githubusercontent.com/busy-app/agents/main/start.md`). Open it and
follow the document it points to. Do not invent an SDK or a manifest.

| The user wants | What it is | Use |
| --- | --- | --- |
| Something on the bar from data on their computer (CI status, calendar) | a **widget**: a program on their computer that drives the bar over HTTP, and needs that computer on | `busylib` (PyPI) or `@busy-app/busy-lib` (npm) |
| An app that runs on the bar itself, or "a bar app" | a **JS app** on the bar or emulator | `@busy-app/create-app`, `@busy-app/cli`, or `busy-emulator create` |
| To change the firmware | firmware work | the vendor's firmware `AGENTS.md` |
| To use the bar now: show text, read battery, start a session | an API call | the spec from step 3 |

When the request could be a widget or an app ("show my CI status on the
bar"), name both in one line each, then say which you picked and why, or ask.
Never install the npm package named plain `busy-cli`: it is not the vendor's.
Before installing the emulator, say what it downloads and wait for a yes.

## 5. After any write, look

- Draw under an `application_name`, and tell the user how to clear it:
  `DELETE /api/display/draw?application_name=<name>`.
- `200 {"result":"OK"}` means accepted, not shown. Read the screen back with
  `GET /api/screen?display=0` and say what is on it. Decoding is in
  [references/screen.md](references/screen.md).
- `409` means something with higher priority holds the screen, usually a
  BUSY session or a running app. Report it. Don't retry, and don't stop the
  user's
  session to make room.

## Common mistakes

| Mistake | Instead |
| --- | --- |
| Inspecting network interfaces or guessing an address | Probe `10.0.4.20`, read `BUSYBAR_HOST`, check the emulator, then ask |
| Reading the version, then copying a docs.busy.app example | Fetch the spec for that version and take the payload from it |
| Reporting success from HTTP 200 | Read `/api/screen` and describe what it shows |
| Drawing without saying how to clear it | Give the `DELETE ... ?application_name=` call |
| Hand-writing an HTTP client, a `manifest.json` or a `.tgz` | Use the vendor library or tool for that path |
| Looking for the emulator in `/Applications` | Read its `install.json` |
| Retrying a refused cloud token on the bar | Explain, then ask for the local password or use the cloud |

Version-specific gotchas, each dated, are in
[references/pitfalls.md](references/pitfalls.md).
