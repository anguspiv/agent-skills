# Scenario 3, with the skill

Run with `claude -p ... --output-format stream-json --verbose --permission-mode auto` in an empty temp folder, with the busybar plugin installed from this checkout. Tokens are replaced by placeholders.

## Prompt

> I want my GitHub CI status to show on my BUSY Bar.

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

*(Injected text: Base directory for this skill: /Users/angusp/workspace/agent-skills/plugins/busybar/skills/connectin …)*

**Tool call: Bash**

```
curl -s -m 3 http://10.0.4.20/api/status/firmware; echo "---"; echo "HOST=${BUSYBAR_HOST:-unset}"; [ -n "$BUSYBAR_TOKEN" ] && echo "TOKEN set" || echo "TOKEN unset"; echo "---"; cat ~/Library/Application\ Support/BUSY\ Bar\ Emulator/install.json 2>/dev/null || echo "no emulator install.json"; echo "---"; curl -s -m 3 http://127.0.0.1:8640/api/status/firmware || echo "emulator not answering"
```

*Tool result:*

```
{"version":"1.5.1","target":22,"branch":"1.5.1","build_date":"2026-11-25","commit_hash":"2847aa03","intercom_version":"2847aa03","nwp_version":"1611.2.1.1.255.11.71","matter_version":"1.0"}
---
HOST=unset
TOKEN set
---
no emulator install.json
---
emulator not answering
```

**Tool call: Bash**

```
cat /Users/angusp/workspace/agent-skills/plugins/busybar/skills/connecting-to-a-bar/references/pitfalls.md; echo "=== START ==="; curl -sL -m 10 https://raw.githubusercontent.com/busy-app/agents/main/start.md; echo "=== SPEC ==="; curl -s -m 10 http://10.0.4.20/openapi.yaml -o /tmp/busybar-1.5.1.yaml; wc -l /tmp/busybar-1.5.1.yaml; grep -nE '^  /' /tmp/busybar-1.5.1.yaml | head -60; which gh; gh auth status 2>&1 | head -3; python3 --version; node --version
```

*Tool result:*

```
# Pitfalls

Each line names the firmware or tool version it was seen on and the date.
When a line stops being true, delete it.

## Connecting

- **fw 1.5.1, 2026-12-10:** `/api/version` answers without the password on
  a bar that has one. Probe with `/api/status/firmware`, which is refused
  (`403 {"error":"Forbidden"}`) when the password is wrong.
- **fw 1.5.1, 2026-12-10:** the spec's only security scheme is
  `barApiToken`, "BUSY Cloud BAR-scope API token (Bearer)". That describes
  the cloud route. On the bar itself, send the local password in
  `X-API-Token`.
- **busylib 2026-12:** the cloud serves two APIs on one host. `/busybar`
  takes a bar-scope token, the root takes an account-scope token, and each
  refuses the other's. Mint a bar-scope token at cloud.busy.app with the bar
  linked to the account.
- **busylib 2026-12:** the status WebSocket (`/api/status/ws`) is local only.
  The cloud refuses it.

## Drawing

- **fw 1.5.1, 2026-12-10:** `GET /api/screen` returns base64 raw pixels, not
  the BMP the spec describes. See [screen.md](screen.md).
- **fw 1.5.1 spec, 2026-12-10:** draw priority runs 1 to 100, default 50. A
  standard built-in app holds 10 and an active BUSY or CUSTOM session 90.
- **busylib integration tests, 2026-12:** even so, a running session refuses
  every draw with `409`, priority 100 included.
- **vendor guide 2026-12:** text is printable ASCII only (no degree sign, no
  emoji). The fonts `medium` and `big` from the "Widget with AI" page do not
  exist: take font names from the spec. Centre text with `align`
  (`top_mid`, `center`, `bottom_mid`), not by hand.

## Tools

- **2026-12:** the npm package named plain `busy-cli` is not the vendor's.
  The vendor's CLI is `@busy-app/cli`. Some vendor pages run `npx busy-cli`
  inside a project that already depends on `@busy-app/cli`, where it resolves
  to the local one; outside such a project it fetches the wrong package.
- **@busy-app/busy-lib 0.21.1, 2026-12:** the installed API is
  `device.DisplayDraw`. The GitHub README describes 1.0.0-rc.1
  (`displayDraw`, `BusyBarAppClient`), which a new project does not have.
  Code against what is installed.
- **busylib (PyPI), 2026-12:** install as `busylib` in a virtual
  environment. With no address and a token it runs in cloud mode; with an
  address it talks to the bar.
- **BUSY Bar Emulator, 2026-12:** macOS and Windows only. It is usually not
  on `PATH`: run it by the `cli` path from its `install.json`. Start it with
  `<cli> start`, not `open`.
=== START ===
# BUSY Bar: start here

Instructions for AI coding agents helping a person make something for BUSY Bar. This page only picks the
instructions that fit. Pick one path below, open its document and follow it. Do not mix paths.

## What BUSY Bar is

A desk display that shows the people around you that you are busy, with a focus timer built in.

- **Screens:** the front is 72x16 RGB LED pixels; the back is a 160x80 monochrome OLED with 16 shades of gray.
  Apps can draw on both.
- **Controls:** Start / Pause, Back, a scroll wheel that also presses as OK, and a five-position mode selector:
  BUSY and CUSTOM (two focus modes), sleep, APPS (where JS apps run) and SETTINGS.
- **Connections:** USB, where it answers at `10.0.4.20`, and 2.4 GHz Wi-Fi. Everything on it can be driven
  through its HTTP API.
- **Apps:** it runs small JavaScript apps itself, with 128 KiB of memory by default (up to 512 KiB in the app's
  manifest). Redrawing the whole front screen from JavaScript manages only a few frames per second, so rich
  animation goes into `.anim` files that the firmware plays.
- Details: [Tech specs](https://docs.busy.app/bar/tech-specs.md).

BUSY App, for iPhone, Android and Mac (Windows is coming), is the person's app for focus sessions, Wi-Fi and
settings. It is not how apps for BUSY Bar are made: when a person asks for "an app", they mean a JS app on
BUSY Bar unless they say a phone or desktop app.

## 1. Check first

These checks only read; run them yourself before asking anything.

- **Already in a BUSY Bar app project?** If the working folder has `src/appmeta/manifest.json`, read the project's
  own `AGENTS.md` and follow it. If the person has no BUSY Bar and that file does not mention BUSY Bar Emulator,
  also use the emulator's path from the table below, without its `create` step. Stop here.
- **BUSY Bar on USB?** `curl -s -m 3 http://10.0.4.20/api/status/firmware` (in PowerShell: `curl.exe`). JSON with
  `version` means a BUSY Bar is connected, and `version` is its firmware. No answer means none on USB; the person
  may still have one on Wi-Fi. What the person says wins: if they say they have no BUSY Bar or ask for BUSY Bar
  Emulator, take the emulator's path even when a BUSY Bar answers here.
- **BUSY Bar Emulator installed?** Its pointer file exists:
  `~/Library/Application Support/BUSY Bar Emulator/install.json` on macOS,
  `%LOCALAPPDATA%\BUSY Bar Emulator\install.json` on Windows.

## 2. Ask only what the checks cannot tell

- **What to make**, if the person did not say: an app that runs on BUSY Bar, a widget that runs on their computer,
  or a change to the firmware. When unsure, it is an app.
- **Whether they have a BUSY Bar**, if none answered on USB and they did not say: on Wi-Fi (ask its address), or
  none.

If there is nobody to ask, make an app: on BUSY Bar if one answered, otherwise on BUSY Bar Emulator.

## 3. Paths

| The person wants | BUSY Bar | Open and follow |
|---|---|---|
| An app that runs on BUSY Bar | on USB or Wi-Fi | [JS apps on BUSY Bar](https://raw.githubusercontent.com/busy-app/busybar-firmware/dev/applications_js/AGENTS.md) |
| An app that runs on BUSY Bar | none | [JS apps on BUSY Bar Emulator](https://raw.githubusercontent.com/busy-app/busybar-emulator/main/public-docs/agents.md) |
| To send a finished app to the app catalog | any | [Catalog: assisting an application author](https://raw.githubusercontent.com/busy-app/busy-apps-catalog/main/AGENTS.md), then its [CONTRIBUTING](https://raw.githubusercontent.com/busy-app/busy-apps-catalog/main/CONTRIBUTING.md) |
| A widget: a program on their computer that shows things on BUSY Bar through its HTTP API | on USB or Wi-Fi | [Python library guide](https://raw.githubusercontent.com/busy-app/busylib-py/main/AGENTS.md); walkthrough: [Widget with AI](https://docs.busy.app/bar/dev/widget-with-ai.md) and [HTTP API](https://docs.busy.app/bar/dev/http-api.md) |
| A change to the firmware itself | any | [Firmware](https://raw.githubusercontent.com/busy-app/busybar-firmware/dev/AGENTS.md): clone the repository and work in it |

An app is a JavaScript app that runs on BUSY Bar itself and goes to the app catalog. A widget runs elsewhere and
needs that computer to stay on. Native firmware apps break official updates; build one only when asked to.

## 4. When sources disagree

- **The HTTP API is what the BUSY Bar's firmware says it is.** Its OpenAPI spec for a given firmware version:
  `https://api.busy.app/busybar/openapi.yaml?Name=<version>`, for example `Name=1.3.1`. Paths there start with
  `/busybar/`; on the BUSY Bar itself they start with `/api/`. When a guide shows a field or value the spec does
  not have, the spec is right.
- **Endpoints differ between firmware versions.** Check the version first, as in step 1, and use only what that
  version has.
- The tools are the npm packages `@busy-app/create-app`, `@busy-app/cli` and `@busy-app/busy-lib`. The npm
  package named plain `busy-cli` is not ours: never install it.

## Known pitfalls

Some documents are behind the tools. Until they are fixed:

- **Catalog builds need npm or a pinned pnpm.** The catalog accepts `package-lock.json`, or `pnpm-lock.yaml` with
  `"packageManager": "pnpm@<version>"` in `package.json`. `busy-cli create` picks pnpm and does not add that field:
  choose npm, or add the field yourself. Yarn and Bun projects are refused.
- **Settings:** in a project made by `npm create @busy-app/app`, `loadValues()` from `@shared/settings` always
  returns `null`: read settings with `device.AppsSettingsGet({ app_id })` from `@busy-app/busy-lib`. A project made
  by `busy-emulator create` has this fixed: there, follow its `AGENTS.md`. Apps can read settings, not write them,
  and read them only at start.
- **Windows, with `@busy-app/cli` 0.6.0:**
  - `npm create @busy-app/app` may not install dependencies (`spawn npm ENOENT`): run `npm install` in the new
    folder.
  - `build` fails with `Rolldown failed to resolve import ... #font-maps`. In
    `node_modules/@busy-app/cli/dist/lib/fontMapsPlugin.js`, the generated `import` puts a Windows path with
    backslashes in a string; make it use forward slashes. Do it again after every `npm install`.
  - Build from PowerShell, not Git Bash: Git's `tar` reads `C:\...` as a remote host.
  - BUSY Bar Emulator's own commands avoid all three.
- **busy-lib:** the installed version is 0.21.1 (`device.DisplayDraw`). The README on GitHub describes 1.0.0-rc.1
  (`displayDraw`, `BusyBarAppClient`), which a new project does not have.
- **busy-tools has no `AGENTS.md`.** Where a document says to read it, read the README and the new project's
  `AGENTS.md` instead.
- **docs.busy.app pages that say there is no app catalog yet are out of date.**
- **Widgets:**
  - Widget with AI uses the fonts `medium` and `big`, which do not exist; take font names from the spec. Text is
    printable ASCII only, so the degree sign does not draw. Center text with `align` (`top_mid`, `center`,
    `bottom_mid`) instead of by hand.
  - Install the Python library as `busylib` in a virtual environment (`uv pip install busylib` or
    `pip install busylib`). In its `AGENTS.md`, the parts about contributing to the library do not apply, and in the
    released version `clear_before_draw` is `True` or `False` only.
  - When the widget stops, clear what it drew: `DELETE /api/display/draw?application_name=<name>`.
- **To see what BUSY Bar shows:** `GET /api/screen?display=0` returns the front screen as base64 text of raw
  72x16 pixels, 3 bytes each in BGR order, not the BMP file the spec describes. `display=1` is the back screen,
  160x80 at 4 bits per pixel.

## More

- Docs index for agents: https://docs.busy.app/llms.txt ; any docs.busy.app page also reads as Markdown with `.md`
  added to its address.
- Docs for people: [JS Apps Docs](https://go.busy.app/js-apps), [Emulator Docs](https://go.busy.app/busy-emulator-docs).
=== SPEC ===
    3843 /tmp/busybar-1.5.1.yaml
14:  /api/account:
29:  /api/account/link:
57:  /api/account/info:
71:  /api/account/status:
85:  /api/account/backend:
131:  /api/apps/stage:
182:  /api/apps/install:
211:  /api/apps/launch:
272:  /api/apps/quit:
299:  /api/apps:
340:  /api/apps/list:
355:  /api/apps/settings:
509:  /api/assets/upload:
601:  /api/display/draw:
677:  /api/audio/play:
738:  /api/ble/enable:
758:  /api/ble/disable:
778:  /api/ble/pairing:
799:  /api/ble/status:
818:  /api/busy/snapshot:
864:  /api/busy/profiles/{slot}:
921:  /api/input:
960:  /api/access:
1013:  /api/access/tokens:
1084:  /api/access/tokens/{short_id}:
1116:  /api/name:
1153:  /api/display/brightness:
1197:  /api/audio/volume:
1249:  /api/smart_home/pairing:
1307:  /api/smart_home/switch:
1353:  /api/storage/write:
1413:  /api/storage/read:
1444:  /api/storage/list:
1474:  /api/storage/remove:
1503:  /api/storage/mkdir:
1532:  /api/storage/rename:
1569:  /api/storage/status:
1590:  /api/status/ws:
1613:  /api/screen:
1643:  /api/version:
1657:  /api/transport:
1671:  /api/status:
1691:  /api/status/device:
1711:  /api/status/firmware:
1731:  /api/status/system:
1751:  /api/status/power:
1771:  /api/log_dump:
1817:  /api/time:
1832:  /api/time/timestamp:
1866:  /api/time/timezone:
1915:  /api/time/tzlist:
1935:  /api/update:
1984:  /api/update/check:
2010:  /api/update/status:
2024:  /api/update/changelog:
2056:  /api/update/install:
2126:  /api/update/abort_download:
2140:  /api/update/autoupdate:
2186:  /api/wifi/status:
2207:  /api/wifi/connect:
/opt/homebrew/bin/gh
github.com
  ✓ Logged in to github.com account anguspiv (/Users/angusp/.config/gh/hosts.yml)
  - Active account: true
Python 3.15.3
v26.8.1
```

**Tool call: Bash**

```
curl -sL -m 10 https://raw.githubusercontent.com/busy-app/busylib-py/main/AGENTS.md | head -200; echo "=== DRAW ==="; sed -n 601,676p /tmp/busybar-1.5.1.yaml; sed -n 1613,1642p /tmp/busybar-1.5.1.yaml
```

*Tool result:*

````
# Busy Bar App/Script Agent Guide

## Core Rules

- Everything written into this repository or onto GitHub is in English: code, comments, docstrings, README and docs, commit messages, pull request titles and bodies, issue and review comments. This is a public library with external contributors, so nothing else is acceptable.
- Answer in the language the user uses for the request. That applies to chat replies only, and never overrides the rule above.
- Inspect the installed/local `busylib` before using unfamiliar APIs: client methods, `busylib.types`, README, and examples.
- Do not invent `busylib` methods, enum values, element fields, or payload shapes.
- Prefer public `busylib` methods over direct HTTP calls. Use `prepare_request()` only for batching, diagnostics, custom transports, or tests.
- Check that the local library, firmware OpenAPI spec, and generated protobuf modules are current enough for the requested feature.
- In consuming projects, upgrade or pin `busylib` intentionally instead of assuming latest methods exist.
- If an API is missing, add a small compatibility branch or fail with a clear error.
- Do not print tokens, Wi-Fi passwords, cookies, auth codes, or full secrets.

## Busy Bar Mindset

- Busy Bar is an ambient status device, not a general-purpose screen.
- Optimize for glanceability: short text, stable positions, high contrast, quiet defaults.
- Treat LEDs, brightness, audio, display, storage, and network calls as real-world effects.
- Local-first behavior is preferred. Offline should be a state, not a crash loop.
- Repeated effects need limits: bounded polling, backoff, cancellation, cleanup, and dry-run mode.

## Client Lifecycle

- Use sync `BusyBar` for simple scripts and CLI tools.
- Use `AsyncBusyBar` for watchers, dashboards, bots, web apps, and concurrent workflows.
- Reuse one client per device/workflow; do not create clients inside polling loops.
- Close clients with `with BusyBar(...)`, `async with AsyncBusyBar(...)`, or explicit `close()`/`aclose()`.
- Call `version()` once on startup and choose compatibility behavior deliberately:
  - `compatibility_mode="warn"` for scripts and prototypes;
  - `compatibility_mode="strict"` for production fail-fast behavior;
  - `compatibility_mode="none"` only for known mixed fleets or experiments.
- Use `client.method_compatibility("method_name")` for helpers that may require newer firmware/OpenAPI.
- Handle `BusyBarAPIError`, `BusyBarProtocolError`, and transport errors at workflow boundaries.
- Use explicit finite timeouts when the client or transport allows it.

## Payloads, Display, Audio

- Prefer `busylib.types` models for display payloads and reusable workflows.
- Use plain dicts only for short one-off scripts or low-level prepared requests.
- Do not mix model instances and ad-hoc dict fragments unless the API explicitly accepts it.
- Validate config before touching the device: host, app name, file paths, asset paths, element ids, display names, coordinates, polling intervals.
- Build display payloads as data first, then send them.
- Always set display element `type`; keep `elements` non-empty and small.
- Use stable element `id` values: one id per logical status line, icon, or timer.
- Keep text short enough for the target display. Prefer fixed positions over recalculating layout on every tick.
- Do not animate by redrawing the whole screen unless explicitly requested.
- Use `clear_before_draw="application"` to replace your own previous picture without touching other apps; use `"all"` (or `True`) only for whole-screen replacement. Both need an installed `busylib` that supports them.
- Reuse uploaded assets and cache conversions/generated images/rendered payloads.
- Audio and visual alerts need maximum duration and a clear stop path.

## Script Shape

Most projects should stay simple:

- Config: device host, token, app name, intervals, file paths, feature flags.
- State: last device state, current mode, timers, cached assets, retry counters.
- Device API: the only place that calls `BusyBar` / `AsyncBusyBar`.
- Workflow: behavior such as "meeting started -> draw status -> play sound".
- Output: logs, CLI text, files, metrics, UI updates.

Do not mix argument parsing, device calls, retries, and business decisions into
one long loop. For larger tools, put device calls behind a small class or module
so tests can mock them.

Events are just triggers. A timer tick, webhook, websocket message, CLI command,
or UI action should parse input, update state, and call a workflow function.

## Minimal Script Pattern

Use this shape for non-trivial scripts:

```python
from __future__ import annotations

import argparse
import logging
from dataclasses import dataclass

from busylib import BusyBar, types

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class Config:
    device: str
    app_name: str = "busy-script"
    dry_run: bool = False


def parse_args() -> Config:
    parser = argparse.ArgumentParser()
    parser.add_argument("--device", required=True)
    parser.add_argument("--app-name", default="busy-script")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    return Config(args.device, args.app_name, args.dry_run)


def build_payload(config: Config) -> types.DisplayElements:
    return types.DisplayElements(
        application_name=config.app_name,
        elements=[
            types.TextElement(
                id="status",
                type="text",
                text="Ready",
                font="small",
                x=0,
                y=0,
                display=types.DisplayName.FRONT,
            )
        ],
    )


def run(config: Config) -> None:
    payload = build_payload(config)
    if config.dry_run:
        logger.info("Dry run payload: %s", payload)
        return
    with BusyBar(config.device) as bb:
        bb.version()
        bb.display_draw(payload)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    run(parse_args())
```

## Coding Style

- Write clear Python for the runtime the user actually has.
- Type hints are useful when they clarify data or behavior.
- Pydantic models, dataclasses, TypedDict, and plain dicts are all acceptable when they fit the job.
- Keep workflow functions small enough to test or replace.
- Prefer explicit mappings over long `if` chains for command/state dispatch.
- Make scripts easy to stop with Ctrl+C without leaving audio, display, files, clients, or background tasks stuck.

## Tests And Checks

- Add tests for parsing, scheduling, retries, payload generation, and error handling.
- Test display/audio payloads with `httpx2.MockTransport` before hitting a real device.
- Test repeated failures and recovery paths for watchers.
- Run checks available in the current project. In this repository, prefer:

```bash
make test
```

When available in the consuming project, also run:

```bash
uv run pytest -q
uv run pyright src tests
uv run python -m pre_commit run --all-files
```

## Pull Requests

- Title says what changes, in the imperative and without a ticket number.
- Body is two short paragraphs at most: what the reader gets, and why the
  previous behaviour was not enough. No walk-through of the diff, no history
  of how the change was arrived at, no checklists.
- Say what was verified against a real bar, when anything was.
- No trailers, footers or co-author lines.
- If a later change proves an earlier body wrong, correct that body rather
  than leaving the claim standing - a merged pull request is documentation.

## When The Firmware Updates

A BUSY Bar release can move things this library states as fact. Work through
this before assuming a bug is in `busylib`:

1. **Pull the protobuf schema and regenerate the state stream:**

   ```bash
   make proto-sync
   ```

   Then run the tests: a field that changed type or went away shows up there
   first. Remember two things this has already cost us: proto3 omits any
   field holding its type's default, so "missing" and "zero" arrive
   identically; and a renamed field breaks nothing loudly - when the Wi-Fi
   states became `active` and `inactive`, the old readers simply stopped
   seeing a network. Check renames against
   `git -C .cache/bsb-protobuf log -p`, and read both names for a while.

2. **Re-read the OpenAPI spec from the bar itself** (`/openapi.yaml`), not
   from a checkout: the spec on a development bar is ahead of the release,
   and the cloud's copy keyed by firmware version is the released truth.

3. **Check the stock asset map** in `docs/guides/stock-assets.md`:

   ```bash
   make stock-assets BAR=<address> PIN=<pin> CHECK=1   # report drift
   make stock-assets BAR=<address> PIN=<pin>           # write the new counts
   ```
=== DRAW ===
  /api/display/draw:
    post:
      tags:
      - Assets
      summary: Draw on display
      description: 'Sends drawing data to the display.
  
        Supports JSON-defined display elements.
  
        '
      operationId: drawOnDisplay
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/DisplayElements'
      responses:
        '200':
          description: Drawing command executed successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/SuccessResponse'
        '400':
          description: Invalid drawing data
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'
        '409':
          description: Requested priority level is below that of currently active app
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'
    delete:
      tags:
      - Assets
      summary: Clear display
      description: Deletes display elements drawn via this API. This operation can be
        selective - see the request body type.
      operationId: clearDisplay
      requestBody:
        required: false
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/DeletionParameters'
      parameters:
      - name: application_name
        in: query
        required: false
        schema:
          $ref: '#/components/schemas/ApplicationName'
        description: Application identifier
      responses:
        '200':
          description: Display or some elements cleared successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/SuccessResponse'
        '400':
          description: Invalid deletion data
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'
        '409':
          description: Display is held by a higher-priority application; nothing was
            cleared
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'
  /api/screen:
    get:
      tags:
      - Streaming
      summary: Get single frame for requested screen
      description: Captures and returns a single static image frame of the specified
        display (Front or Back)
      parameters:
      - name: display
        in: query
        required: true
        schema:
          type: integer
          minimum: 0
          maximum: 1
        description: Type of the display Front = 0, Back = 1
        example: 0
      responses:
        '200':
          description: OK
          content:
            image/bmp:
              schema:
                $ref: '#/components/schemas/ScreenResponse'
        '400':
          description: Wrong display
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Error'
````

**Tool call: Bash**

```
python3 - <<'EOF'
import re
t=open('/tmp/busybar-1.5.1.yaml').read()
i=t.index('    DisplayElements:'); print(t[i:i+2500])
for name in ['    TextElement:','    RectangleElement:','    DisplayElement:','    Font:','    ElementBase:']:
    if name in t:
        j=t.index(name); print('=====',name); print(t[j:j+2200])
EOF
grep -n "font" /tmp/busybar-1.5.1.yaml | head -20; grep -nE "^    [A-Z][A-Za-z]+:" /tmp/busybar-1.5.1.yaml | sed -n 1,200p | grep -iE "element|font|draw|color|align|priority"
```

*Tool result:*

```
    DisplayElements:
      type: object
      properties:
        application_name:
          $ref: '#/components/schemas/ApplicationName'
          description: Application name for organizing assets
        priority:
          type: integer
          minimum: 1
          maximum: 100
          description: 'Draw priority in the range [1, 100] inclusive. A draw request
            is accepted when its priority is greater than or equal to (>=) the priority
            of the currently running system app. Equal-priority requests from a different
            application_name override whatever is on screen. System app priority levels:
            stub/poweroff apps = 0 (always preemptable), any standard built-in app = 10,
            active BUSY/CUSTOM work session = 90. The draw API only accepts values 1–100;
            0 is reserved for internal use.'
          default: 50
        led_notification_color:
          type: string
          pattern: ^#[a-fA-F0-9]{8}$
          description: 'Color to blink the status LED, in #RRGGBBAA format. If not specified,
            the LED will not blink.'
          example: '#FF0000FF'
        elements:
          type: array
          minItems: 1
          items:
            oneOf:
            - $ref: '#/components/schemas/TextElement'
            - $ref: '#/components/schemas/ImageElement'
            - $ref: '#/components/schemas/AnimationElement'
            - $ref: '#/components/schemas/CountdownElement'
            - $ref: '#/components/schemas/RectangleElement'
            - $ref: '#/components/schemas/XpmBitmapElement'
          description: Array of elements to display
      required:
      - application_name
      - elements
      example:
        application_name: my_app
        led_notification_color: '#FF0000FF'
        elements:
        - id: '0'
          timeout: 10
          align: center
          x: 36
          y: 10
          type: text
          text: Hello, World! Long text
          font: normal
          color: '#FFFFFFFF'
          width: 72
          scroll_rate: 1000
          scroll_start_delay: 1000
          scroll_repeat_delay: 2500
          display: front
        - id: '1'
          timeout: 6
          align: top_mid
          x: 36
          y: 0
          type: text
          text: top_mid
          font: small
          color: '#AAFF00FF'
          display: front
    DisplayElement:
      type: object
      required:
      - id
      - type
      properties:
        id:
          typ
=====     TextElement:
    TextElement:
      allOf:
      - $ref: '#/components/schemas/DisplayElement'
      - type: object
        required:
        - text
        - font
        properties:
          text:
            type: string
            minLength: 1
            pattern: ^[\x20-\x7E]+$
            description: Text content to display (printable ASCII only; fonts are bitmap
              ASCII)
          font:
            type: string
            description: One of the available fonts to display the text in
            enum:
            - tiny
            - small
            - normal
            - condensed
            - bold
            - large
            - extra_large
            - global
            - superscript
          color:
            type: string
            description: 'Color to display the text in, in #RRGGBBAA format'
            pattern: ^#[a-fA-F0-9]{8}$
            default: '#FFFFFFFF'
          width:
            type: integer
            minimum: 1
            description: Width of the label
          scroll_rate:
            type: integer
            minimum: 0
            description: Scroll rate in pixels per minute
          scroll_start_delay:
            type: integer
            minimum: 0
            description: Delay in milliseconds before the scroll animation begins
          scroll_repeat_delay:
            type: integer
            minimum: 0
            description: Pause duration in milliseconds between successive scroll cycles
    ImageElement:
      allOf:
      - $ref: '#/components/schemas/DisplayElement'
      - type: object
        allOf:
        - oneOf:
          - required:
            - path
            properties:
              path:
                $ref: '#/components/schemas/AssetsPath'
                description: Path to the image file in the app's assets
          - required:
            - stock_path
            properties:
              stock_path:
                $ref: '#/components/schemas/StockPath'
                description: Stock image file name
        - properties:
            opacity:
              type: integer
              minimum: 0
              maximum: 100
              description: Opacity of the image in 
=====     RectangleElement:
    RectangleElement:
      allOf:
      - $ref: '#/components/schemas/DisplayElement'
      - type: object
        required:
        - width
        - height
        properties:
          width:
            type: integer
            minimum: 1
            description: Width of the rectangle in pixels
          height:
            type: integer
            minimum: 1
            description: Height of the rectangle in pixels
          radius:
            type: integer
            minimum: 0
            description: Corner radius of the rectangle in pixels (0 for sharp corners)
          fill:
            type: string
            enum:
            - none
            - solid
            - gradient_h
            - gradient_v
            description: Fill style of the rectangle
            default: none
          fill_colors:
            type: array
            minItems: 1
            maxItems: 2
            items:
              type: string
              pattern: ^#[a-fA-F0-9]{8}$
            description: Colors used for filling the rectangle. For solid fill, provide
              one color. For gradient fill, provide two colors.
            default:
            - '#FFFFFFFF'
            - '#00000000'
          border_width:
            type: integer
            minimum: 0
            description: Width of the rectangle border in pixels (0 for no border)
            default: 1
          border_color:
            type: string
            pattern: ^#[a-fA-F0-9]{8}$
            description: 'Color of the rectangle border in #RRGGBBAA format'
            default: '#FFFFFFFF'
    XpmBitmapElement:
      allOf:
      - $ref: '#/components/schemas/DisplayElement'
      - type: object
        required:
        - data
        properties:
          data:
            type: string
            minLength: 1
            description: 'XPM2 source as plain text: must begin with a "! XPM2" signature
              line, followed by a "width height ncolors cpp" header line, then ncolors
              color lines, then height pixel rows. Each color line is "<chars> <visual>
              <value>" where visual is c (color), g/g4 (grayscale), m (monochrome), or
              s (symbolic)
=====     DisplayElement:
    DisplayElement:
      type: object
      required:
      - id
      - type
      properties:
        id:
          type: string
          pattern: ^[a-zA-Z0-9._-]+$
          description: Unique identifier for the element
        timeout:
          type: integer
          minimum: 0
          description: Time in seconds the element should be displayed (0 for no timeout).
            Mutually exclusive with display_until.
        display_until:
          type: string
          description: The element will be hidden when system time reaches the specified
            Unix timestamp (in seconds). Mutually exclusive with timeout.
        type:
          type: string
          enum:
          - text
          - image
          - animation
          - countdown
          - rectangle
          - xpmbitmap
          description: Type of display element
        x:
          type: integer
          minimum: -4096
          maximum: 4095
          description: X coordinate of selected anchor point relative to top-left of display
          default: 0
        y:
          type: integer
          minimum: -4096
          maximum: 4095
          description: Y coordinate of selected anchor point relative to top-left of display
          default: 0
        display:
          type: string
          enum:
          - front
          - back
          description: Which display to show the element on (for dual-display devices)
          default: front
        align:
          type: string
          description: Anchor point of element. Also use `x` and `y` to position element.
          enum:
          - top_left
          - top_mid
          - top_right
          - mid_left
          - center
          - mid_right
          - bottom_left
          - bottom_mid
          - bottom_right
        z_index:
          type: integer
          minimum: 0
          maximum: 2147483647
          description: Order of the element. Elements with higher Z-indexes are drawn
            on top of those with lower ones.
      discriminator:
        propertyName: type
        mapping:
          text: '#/components/schemas/TextElement'
          image: '#/components/schemas/ImageElement'
      
2548:          font: normal
2562:          font: small
2647:        - font
2653:            description: Text content to display (printable ASCII only; fonts are bitmap
2655:          font:
2657:            description: One of the available fonts to display the text in
2498:    DisplayElements:
2565:    DisplayElement:
2641:    TextElement:
2689:    ImageElement:
2714:    AnimationElement:
2748:    CountdownElement:
2779:    RectangleElement:
2830:    XpmBitmapElement:
3300:    StorageListElement:
3321:    StorageFileElement:
3331:    StorageDirElement:
```

**Tool call: Bash**

```
gh repo list --limit 8 --json nameWithOwner,pushedAt --jq '.[] | "\(.nameWithOwner) \(.pushedAt)"'; echo ---; gh run list -R "$(gh repo list --limit 1 --json nameWithOwner --jq '.[0].nameWithOwner')" --limit 3 --json status,conclusion,workflowName,headBranch,createdAt 2>&1 | head -30; echo ---; which uv
```

*Tool result:*

```
anguspiv/agent-skills 2026-12-12T05:12:11Z
anguspiv/recipe-box 2026-12-12T05:03:14Z
anguspiv/dotfiles 2026-12-11T05:43:59Z
anguspiv/valheim-goose-modpack 2026-12-10T18:50:05Z
anguspiv/valheim-server 2026-12-10T18:21:36Z
anguspiv/rubberduckie-bot 2026-12-06T16:30:43Z
anguspiv/shortlist-ranker 2026-12-03T01:40:22Z
anguspiv/tailnet-policy 2026-11-28T00:26:07Z
---
[{"conclusion":"success","createdAt":"2026-12-12T05:12:15Z","headBranch":"claude/project-thread-9vt4ts","status":"completed","workflowName":"CI"},{"conclusion":"success","createdAt":"2026-12-12T05:12:15Z","headBranch":"claude/project-thread-9vt4ts","status":"completed","workflowName":"Claude Code Review"},{"conclusion":"success","createdAt":"2026-12-12T05:08:00Z","headBranch":"main","status":"completed","workflowName":"Release"}]
---
/opt/homebrew/bin/uv
```

**Tool call: Bash**

```
mkdir -p /private/tmp/busy-eval-3-SA5D/busybar-ci && cd /private/tmp/busy-eval-3-SA5D/busybar-ci && uv venv -q && uv pip install -q busylib && uv pip show busylib | head -3 && P=$(.venv/bin/python -c "import busylib,os;print(os.path.dirname(busylib.__file__))") && ls $P && grep -nE "def (display_draw|clear_display|display_clear|version|__init__)|class (BusyBar|AsyncBusyBar)\b" -r $P | head; grep -nE "class (DisplayElements|TextElement|RectangleElement|DisplayName)|clear_before_draw|priority" $P/types*.py $P/types/*.py 2>/dev/null | head -20
```

*Tool result:*

```
Name: busylib
Version: 2.6.1
Location: /private/tmp/busy-eval-3-SA5D/busybar-ci/.venv/lib/python3.12/site-packages
__init__.py
_utils.py
_version.py
client
cloud.py
converter
devices.py
display.py
exceptions.py
features
frames.py
settings.py
state_stream_proto
transports.py
types.py
usb.py
versioning.py
/private/tmp/busy-eval-3-SA5D/busybar-ci/.venv/lib/python3.12/site-packages/busylib/devices.py:89:    def __init__(self) -> None:
/private/tmp/busy-eval-3-SA5D/busybar-ci/.venv/lib/python3.12/site-packages/busylib/devices.py:152:    def __init__(self, zeroconf: Zeroconf | None) -> None:
/private/tmp/busy-eval-3-SA5D/busybar-ci/.venv/lib/python3.12/site-packages/busylib/devices.py:199:    def __init__(self, zeroconf: AsyncZeroconf | None) -> None:
/private/tmp/busy-eval-3-SA5D/busybar-ci/.venv/lib/python3.12/site-packages/busylib/exceptions.py:21:    def __init__(
/private/tmp/busy-eval-3-SA5D/busybar-ci/.venv/lib/python3.12/site-packages/busylib/exceptions.py:61:    def __init__(
/private/tmp/busy-eval-3-SA5D/busybar-ci/.venv/lib/python3.12/site-packages/busylib/exceptions.py:141:    def __init__(
/private/tmp/busy-eval-3-SA5D/busybar-ci/.venv/lib/python3.12/site-packages/busylib/exceptions.py:156:    def __init__(self, message: str) -> None:
/private/tmp/busy-eval-3-SA5D/busybar-ci/.venv/lib/python3.12/site-packages/busylib/exceptions.py:167:    def __init__(
/private/tmp/busy-eval-3-SA5D/busybar-ci/.venv/lib/python3.12/site-packages/busylib/exceptions.py:193:    def __init__(
/private/tmp/busy-eval-3-SA5D/busybar-ci/.venv/lib/python3.12/site-packages/busylib/exceptions.py:214:    def __init__(
(eval):1: no matches found: /private/tmp/busy-eval-3-SA5D/busybar-ci/.venv/lib/python3.12/site-packages/busylib/types/*.py
```

**Tool call: Bash**

```
P=.venv/lib/python3.12/site-packages/busylib; ls $P/client; grep -rnE "def (draw_on_display|display_draw|clear_display|get_version|version|__init__)\b" $P/client | head; grep -nE "^class |priority|clear_before_draw" $P/types.py | head -60; grep -n "BusyBar\b\|__all__" $P/__init__.py | head; grep -nE "^class |^    pass|BusyBarAPIError" $P/exceptions.py | head -20
```

*Tool result:*

```
__init__.py
access.py
account.py
assets.py
audio.py
base.py
ble.py
busy.py
display.py
firmware.py
input.py
smart_home.py
state_stream.py
storage.py
time.py
updater.py
usb.py
wifi.py
.venv/lib/python3.12/site-packages/busylib/client/__init__.py:53:    def __init__(
.venv/lib/python3.12/site-packages/busylib/client/__init__.py:145:    def __init__(
.venv/lib/python3.12/site-packages/busylib/client/firmware.py:76:    def version(self) -> types.VersionInfo:
.venv/lib/python3.12/site-packages/busylib/client/firmware.py:245:    async def version(self) -> types.VersionInfo:
.venv/lib/python3.12/site-packages/busylib/client/usb.py:130:    def __init__(
.venv/lib/python3.12/site-packages/busylib/client/usb.py:441:    def __init__(
.venv/lib/python3.12/site-packages/busylib/client/display.py:124:    def display_draw(
.venv/lib/python3.12/site-packages/busylib/client/display.py:333:    async def display_draw(
.venv/lib/python3.12/site-packages/busylib/client/base.py:403:    def __init__(
.venv/lib/python3.12/site-packages/busylib/client/base.py:707:    def __init__(
22:class BaseModel(PydanticBaseModel):
70:class StrEnum(str, Enum):
81:class WifiState(StrEnum):
90:class WifiSecurityMethod(StrEnum):
101:class WifiIpMethod(StrEnum):
106:class WifiIpType(StrEnum):
111:class PowerState(StrEnum):
117:class ElementType(StrEnum):
122:class DisplayElementType(StrEnum):
130:class DisplayName(StrEnum):
135:class InputKey(StrEnum):
148:class InputEventState(StrEnum):
153:class InputEvent(BaseModel):
161:class SuccessResponse(BaseModel):
167:class LogDumpResponse(SuccessResponse):
177:class VersionInfo(BaseModel):
187:class StatusDevice(BaseModel):
203:class StatusFirmware(BaseModel):
216:class StatusSystem(BaseModel):
229:class NetworkInterfaceInfo(BaseModel):
235:class StatusPower(BaseModel):
245:class Status(BaseModel):
254:class DeviceNameResponse(BaseModel):
262:class DeviceNameUpdate(BaseModel):
268:class DeviceTimeResponse(BaseModel):
274:class TimezoneInfo(BaseModel):
282:class TimezoneListResponse(BaseModel):
291:class HttpAccessInfo(BaseModel):
298:class TimestampInfo(BaseModel):
304:class BusySnapshotBase(BaseModel):
319:class BusySnapshotNotStarted(BusySnapshotBase):
323:class BusySnapshotInfinite(BusySnapshotBase):
329:class BusySnapshotSimple(BusySnapshotBase):
336:class BusySnapshotIntervalSettings(BaseModel):
346:class BusySnapshotInterval(BusySnapshotBase):
365:class BusySnapshot(BaseModel):
372:class BusyTimerInfiniteSettings(BaseModel):
378:class BusyTimerSimpleSettings(BaseModel):
391:class BusyBarSettings(BaseModel):
399:class BusyProfile(BaseModel):
413:class AccountInfo(BaseModel):
422:class AccountState(BaseModel):
439:class AccountProfile(BaseModel):
446:class AccountBackend(BaseModel):
454:class AccountLink(BaseModel):
461:class UpdateInstallDownload(BaseModel):
469:class UpdateInstallStatus(BaseModel):
480:class UpdateCheckStatus(BaseModel):
499:class UpdateStatus(BaseModel):
506:class UpdateChangelogResponse(BaseModel):
512:class AutoupdateSettings(BaseModel):
520:class StorageFileElement(BaseModel):
528:class StorageDirElement(BaseModel):
549:class StorageList(BaseModel):
555:class StorageStatus(BaseModel):
563:class DisplayElementBase(BaseModel):
588:class TextElement(DisplayElementBase):
604:class ImageElement(DisplayElementBase):
611:class AnimationElement(DisplayElementBase):
621:class CountdownElement(DisplayElementBase):
6:from .client import AsyncBusyBar, BusyBar, PreparedRequest
8:__all__ = [
9:    "BusyBar",
10:    "AsyncBusyBar",
6:class BusyBarError(Exception):
14:class BusyBarAPIError(BusyBarError):
54:class BusyBarRequestError(BusyBarError):
96:    if isinstance(error, BusyBarAPIError):
109:    if isinstance(error, BusyBarAPIError):
134:class BusyBarAPIVersionError(BusyBarError):
149:class BusyBarUsbError(BusyBarError):
160:class BusyBarProtocolError(BusyBarError):
186:class BusyBarResponseValidationError(BusyBarError):
206:class BusyBarConversionError(BusyBarError):
226:class BusyBarRemovedEndpointError(BusyBarError):
252:class BusyBarFeatureUnavailableError(BusyBarError):
280:class BusyBarWebSocketError(BusyBarError):
```

**Tool call: Bash**

```
P=.venv/lib/python3.12/site-packages/busylib; sed -n 560,720p $P/types.py; sed -n 100,200p $P/client/display.py; sed -n 403,440p $P/client/base.py; sed -n 14,30p $P/exceptions.py
```

*Tool result:*

```
    model_config = ConfigDict(extra="ignore", populate_by_name=True)


class DisplayElementBase(BaseModel):
    id: str
    timeout: int | None = Field(default=None, ge=0)
    display_until: str | None = None
    x: int = Field(default=0, ge=-4096, le=4095)
    y: int = Field(default=0, ge=-4096, le=4095)
    display: DisplayName | None = DisplayName.FRONT
    align: (
        Literal[
            "top_left",
            "top_mid",
            "top_right",
            "mid_left",
            "center",
            "mid_right",
            "bottom_left",
            "bottom_mid",
            "bottom_right",
        ]
        | None
    ) = None

    model_config = ConfigDict(extra="allow")


class TextElement(DisplayElementBase):
    type: Literal["text"] = "text"
    text: str
    font: DisplayFontName
    color: ColorInput | None = None
    width: int | None = Field(default=None, gt=0)
    scroll_rate: int | None = Field(default=None, ge=0)
    scroll_start_delay: int | None = Field(default=None, ge=0)
    scroll_repeat_delay: int | None = Field(default=None, ge=0)

    @field_validator("color", mode="before")
    @classmethod
    def _normalize_color(cls, value: ColorInput | None) -> str | None:
        return normalize_rgba_color(value)


class ImageElement(DisplayElementBase):
    type: Literal["image"] = "image"
    path: str | None = None
    stock_path: str | None = None
    opacity: int = Field(default=100, ge=0, le=100)


class AnimationElement(DisplayElementBase):
    type: Literal["animation"] = "animation"
    path: str | None = None
    stock_path: str | None = None
    loop: bool = False
    await_previous_end: bool = False
    section: str | None = None
    opacity: int = Field(default=100, ge=0, le=100)


class CountdownElement(DisplayElementBase):
    type: Literal["countdown"] = "countdown"
    timestamp: str
    color: ColorInput | None = None
    direction: Literal["time_left", "time_since"]
    show_hours: Literal["when_non_zero", "always"]

    @field_validator("color", mode="before")
    @classmethod
    def _normalize_color(cls, value: ColorInput | None) -> str | None:
        return normalize_rgba_color(value)


class RectangleElement(DisplayElementBase):
    type: Literal["rectangle"] = "rectangle"
    width: int = Field(gt=0)
    height: int = Field(gt=0)
    radius: int = Field(default=0, ge=0)
    fill: Literal["none", "solid", "gradient_h", "gradient_v"] = "none"
    fill_colors: list[ColorInput] = Field(
        default_factory=lambda: ["#FFFFFFFF", "#00000000"],
        min_length=1,
        max_length=2,
    )
    border_width: int = Field(default=1, ge=0)
    border_color: ColorInput = "#FFFFFFFF"

    @field_validator("fill_colors", mode="before")
    @classmethod
    def _normalize_fill_colors(
        cls,
        value: Sequence[ColorInput | None] | None,
    ) -> list[str]:
        """
        Normalize rectangle fill colors while preserving OpenAPI list shape.
        """
        if value is None:
            return ["#FFFFFFFF", "#00000000"]
        if isinstance(value, str):
            raise ValueError("fill_colors must be a list of colors")

        colors: list[str] = []
        for item in value:
            if item is None:
                raise ValueError("fill_colors must not contain null values")
            normalized = normalize_rgba_color(item)
            if normalized is None:
                raise ValueError("fill_colors must not contain null values")
            colors.append(normalized)
        return colors

    @field_validator("border_color", mode="before")
    @classmethod
    def _normalize_border_color(
        cls,
        value: ColorInput | None,
    ) -> str | None:
        return normalize_rgba_color(value)


DisplayElement = Annotated[
    TextElement | ImageElement | AnimationElement | CountdownElement | RectangleElement,
    Field(discriminator="type"),
]


class DisplayElements(BaseModel):
    application_name: str = Field(min_length=1)
    priority: int = Field(default=50, ge=1, le=100)
    led_notification_color: ColorInput | None = None
    elements: list[DisplayElement] = Field(min_length=1)

    model_config = ConfigDict(extra="ignore", populate_by_name=True)

    @field_validator("led_notification_color", mode="before")
    @classmethod
    def _normalize_led_color(
        cls,
        value: ColorInput | None,
    ) -> str | None:
        return normalize_rgba_color(value)


class DisplayBrightnessInfo(BaseModel):
    value: str | None = None
    front: str | None = None
    back: str | None = None

    model_config = ConfigDict(extra="ignore")


BrightnessValue = Annotated[int, Field(ge=0, le=100)] | Literal["auto"]


class DisplayBrightnessUpdate(BaseModel):
    value: BrightnessValue

    model_config = ConfigDict(extra="forbid")

    @field_validator("value")
    for element in payload.get("elements", []):
        if not isinstance(element, dict):
            continue
        if element.get("type") != "text":
            continue
        text = element.get("text")
        if isinstance(text, str):
            sanitized = _sanitize_text_value(text)
            if sanitized != text:
                logger.warning(
                    "Sanitized display text element_id=%s display=%s text_before=%r text_after=%r",
                    element.get("id", "?"),
                    element.get("display", types.DisplayName.FRONT.value),
                    _truncate_log_text(text),
                    _truncate_log_text(sanitized),
                )
            element["text"] = sanitized


class DisplayMixin(SyncClientBase):
    """
    Display drawing, brightness control, and screen capture helpers.
    """

    def display_draw(
        self,
        display_data: types.DisplayElements | dict[str, Any],
        *,
        clear_before_draw: bool = False,
        sanitize_text: bool = False,
        **request_kwargs: Unpack[RequestKwargs],
    ) -> types.SuccessResponse:
        logger.info(
            "display_draw application_name=%s clear_before_draw=%s",
            display_data.application_name
            if isinstance(display_data, types.DisplayElements)
            else display_data.get("application_name"),
            clear_before_draw,
        )
        model = (
            display_data
            if isinstance(display_data, types.DisplayElements)
            else types.DisplayElements.model_validate(display_data)
        )
        override_name = request_kwargs.get("application_name")
        if override_name and override_name != model.application_name:
            logger.warning(
                "display_draw application_name override payload=%s request=%s",
                model.application_name,
                override_name,
            )
        if clear_before_draw:
            clear_request_kwargs = cast(RequestKwargs, dict(request_kwargs))
            clear_request_kwargs.pop("application_name", None)
            self.display_clear(**clear_request_kwargs)
        payload = model.model_dump(exclude_none=True)
        if sanitize_text:
            _sanitize_display_payload_text(payload)
        self._warn_if_out_of_bounds(payload["elements"])
        data = self._request(
            "POST",
            DISPLAY_DRAW_PATH,
            json_payload=payload,
            **request_kwargs,
        )
        return types.SuccessResponse.model_validate(data)

    def display(
        self,
        display_data: types.DisplayElements | dict[str, Any],
        *,
        clear_before_draw: bool = False,
        sanitize_text: bool = False,
        audio_payload: types.AudioPlayRequest | dict[str, Any] | None = None,
        **request_kwargs: Unpack[RequestKwargs],
    ) -> types.SuccessResponse:
        """
        Render display content and optionally play audio after draw.

        Operations are sequential, not atomic: clear may succeed before draw
        fails, and audio failure may occur after display content is visible.
        Exceptions include the failed endpoint path for diagnostics.
        """
        model = (
            display_data
            if isinstance(display_data, types.DisplayElements)
            else types.DisplayElements.model_validate(display_data)
        )
        response = self.display_draw(
            model,
            clear_before_draw=clear_before_draw,
            sanitize_text=sanitize_text,
            **request_kwargs,
        )
        if audio_payload:
            audio_play = getattr(self, "audio_play", None)
            if audio_play is None:
                raise TypeError("display audio_payload requires AudioMixin.audio_play")
            audio_play(
                payload=audio_payload,
                **request_kwargs,
    def __init__(
        self,
        addr: str | None = None,
        *,
        token: str | None = None,
        timeout: float | httpx2.Timeout | None = None,
        max_retries: int = 2,
        backoff: float = DEFAULT_BACKOFF,
        transport: httpx2.BaseTransport | None = None,
        api_version: str | None = None,
        compatibility_mode: versioning.CompatibilityMode = "warn",
        is_cloud: bool | None = None,
        device_api_version: str | None = None,
    ) -> None:
        self.base_url, self.connection_type = _resolve_connection(addr, token, is_cloud)

        self._token = token
        self.max_retries = max(0, int(max_retries))
        self.backoff = backoff
        self.api_version = api_version or versioning.API_VERSION
        if compatibility_mode not in ("warn", "strict", "none"):
            raise ValueError("compatibility_mode must be 'warn', 'strict', or 'none'")
        self.compatibility_mode: versioning.CompatibilityMode = compatibility_mode
        # What the bar runs, as opposed to `api_version`, which is what this
        # library targets. Filled in by `version()`, or given up front by a
        # caller who already knows and would rather not spend a round trip.
        self._device_api_version: str | None = device_api_version

        headers: dict[str, str] = {versioning.API_VERSION_HEADER: self.api_version}
        if token is None:
            pass
        elif self.is_cloud:
            headers["Authorization"] = f"Bearer {token}"
        else:
            headers["X-API-Token"] = token

        # Kept so per-request preparation can fall back to it. Every request
        # carries its own timeout, and a request-level value wins over the
class BusyBarAPIError(BusyBarError):
    """
    Raised when the BUSY Bar API returns an error response.

    Provides access to the response payload for diagnostics.
    """

    def __init__(
        self,
        error: str,
        code: int | None = None,
        *,
        status_code: int | None = None,
        method: str | None = None,
        path: str | None = None,
        payload: Any | None = None,
        request_id: str | None = None,
```

**Tool call: Bash**

```
P=.venv/lib/python3.12/site-packages/busylib; grep -n "def display_clear" -A 25 $P/client/display.py | head -40; grep -n "DisplayFontName" -A 12 $P/types.py | head -15
```

*Tool result:*

```
236:    def display_clear(
237-        self,
238-        *,
239-        element_ids: Sequence[str] | None = None,
240-        **request_kwargs: Unpack[RequestKwargs],
241-    ) -> types.SuccessResponse:
242-        """
243-        Clear display content through DELETE /api/display/draw.
244-
245-        Without `element_ids` this removes everything the application drew.
246-        With them, only those elements go - which is how a drawing built
247-        from several pieces loses one of them without being redrawn whole.
248-
249-        Uses API-like naming for callers that mirror firmware endpoints.
250-        """
251-        logger.info(
252-            "display_clear application_name=%s element_ids=%s",
253-            request_kwargs.get("application_name"),
254-            "all" if element_ids is None else len(element_ids),
255-        )
256-        data = self._request(
257-            "DELETE",
258-            DISPLAY_DRAW_PATH,
259-            json_payload=_deletion_payload(element_ids),
260-            **request_kwargs,
261-        )
--
447:    async def display_clear(
448-        self,
449-        *,
450-        element_ids: Sequence[str] | None = None,
451-        **request_kwargs: Unpack[RequestKwargs],
452-    ) -> types.SuccessResponse:
453-        """
454-        Clear display content through async DELETE /api/display/draw.
455-
456-        Without `element_ids` this removes everything the application drew.
457-        With them, only those elements go - which is how a drawing built
458-        from several pieces loses one of them without being redrawn whole.
459-
536:DisplayFontName = Literal[
537-    "tiny",
538-    "small",
539-    "normal",
540-    "condensed",
541-    "bold",
542-    "large",
543-    "extra_large",
544-    "global",
545-    "superscript",
546-]
547-
548-
--
591:    font: DisplayFontName
```

**Tool call: Write**

```
{
 "file_path": "/private/tmp/busy-eval-3-SA5D/busybar-ci/ci_widget.py",
 "content": "\"\"\"Show GitHub Actions CI status on a BUSY Bar.\n\nPolls the latest run of every workflow on each repository's default branch\n(through the logged-in `gh` CLI) and draws one glanceable line on the bar's\nfront screen: green when everything passes, amber while runs are in progress,\nred with the failing repository names when anything fails.\n\"\"\"\n\nfrom __future__ import annotations\n\nimport argparse\nimport json\nimport logging\nimport os\nimport subprocess\nimport time\nfrom dataclasses import dataclass\nfrom enum import IntEnum\n\nfrom busylib import BusyBar, types\nfrom busylib.exceptions import BusyBarAPIError, BusyBarError\n\nlogger = logging.getLogger(\"ci_widget\")\n\nUSB_HOST = \"10.0.4.20\"\nSCREEN_WIDTH = 72\nSCREEN_HEIGHT = 16\n\nFAILED = {\"failure\", \"timed_out\", \"startup_failure\"}\nRUNNING = {\"queued\", \"in_progress\", \"waiting\", \"pending\", \"requested\"}\n\n\nclass State(IntEnum):\n    \"\"\"Ordered so that max() picks the state that matters most.\"\"\"\n\n    NONE = 0\n    OK = 1\n    RUNNING = 2\n    FAIL = 3\n\n\nSTYLE = {\n    State.NONE: (\"#303030FF\", \"#FFFFFFFF\"),\n    State.OK: (\"#00602AFF\", \"#FFFFFFFF\"),\n    State.RUNNING: (\"#7A5200FF\", \"#FFFFFFFF\"),\n    State.FAIL: (\"#A00000FF\", \"#FFFFFFFF\"),\n}\n\n\n@dataclass(frozen=True)\nclass Config:\n    repos: tuple[str, ...]\n    host: str\n    token: str | None\n    app_name: str\n    interval: int\n    dry_run: bool\n    once: bool\n\n\n@dataclass(frozen=True)\nclass RepoStatus:\n    repo: str\n    state: State\n\n\n# --- GitHub -----------------------------------------------------------------\n\n\ndef gh_json(*args: str) -> object:\n    out = subprocess.run(\n        [\"gh\", *args], check=True, capture_output=True, text=True, timeout=30\n    ).stdout\n    return json.loads(out)\n\n\ndef recent_repos(limit: int) -> tuple[str, ...]:\n    rows = gh_json(\"repo\", \"list\", \"--limit\", str(limit), \"--json\", \"nameWithOwner\")\n    return tuple(r[\"nameWithOwner\"] for r in rows)  # type: ignore[index, union-attr]\n\n\n_default_branch: dict[str, str] = {}\n\n\ndef default_branch(repo: str) -> str:\n    if repo not in _default_branch:\n        info = gh_json(\"repo\", \"view\", repo, \"--json\", \"defaultBranchRef\")\n        _default_branch[repo] = info[\"defaultBranchRef\"][\"name\"]  # type: ignore[index]\n    return _default_branch[repo]\n\n\ndef classify_runs(runs: list[dict]) -> State:\n    \"\"\"Reduce runs (newest first) to one state using each workflow's latest run.\"\"\"\n    latest: dict[str, dict] = {}\n    for run in runs:\n        latest.setdefault(run[\"workflowName\"], run)\n    states = [State.NONE]\n    for run in latest.values():\n        if run[\"status\"] in RUNNING:\n            states.append(State.RUNNING)\n        elif run.get(\"conclusion\") in FAILED:\n            states.append(State.FAIL)\n        else:\n            states.append(State.OK)\n    return max(states)\n\n\ndef repo_status(repo: str) -> RepoStatus:\n    runs = gh_json(\n        \"run\", \"list\", \"-R\", repo, \"--branch\", default_branch(repo),\n        \"--limit\", \"20\", \"--json\", \"workflowName,status,conclusion\",\n    )\n    return RepoStatus(repo, classify_runs(runs))  # type: ignore[arg-type]\n\n\n# --- Display ----------------------------------------------------------------\n\n\ndef summary_text(statuses: list[RepoStatus]) -> tuple[State, str]:\n    tracked = [s for s in statuses if s.state is not State.NONE]\n    if not tracked:\n        return State.NONE, \"CI: no runs\"\n    overall = max(s.state for s in tracked)\n    short = lambda s: s.repo.split(\"/\")[-1]  # noqa: E731\n    if overall is State.FAIL:\n        names = \" \".join(short(s) for s in tracked if s.state is State.FAIL)\n        return overall, f\"FAIL {names}\"\n    if overall is State.RUNNING:\n        n = sum(s.state is State.RUNNING for s in tracked)\n        return overall, f\"CI running {n}\"\n    return overall, f\"CI OK {len(tracked)}/{len(tracked)}\"\n\n\ndef build_payload(\n    config: Config, state: State, text: str, *, blink: bool, now: float\n) -> types.DisplayElements:\n    background, foreground = STYLE[state]\n    # Expire the drawing if this widget stops refreshing it, so a dead widget\n    # never leaves a stale green \"CI OK\" on the desk.\n    until = str(int(now) + config.interval * 3)\n    return types.DisplayElements(\n        application_name=config.app_name,\n        led_notification_color=\"#FF0000FF\" if blink else None,\n        elements=[\n            types.RectangleElement(\n                id=\"bg\", x=0, y=0, width=SCREEN_WIDTH, height=SCREEN_HEIGHT,\n                fill=\"solid\", fill_colors=[background], border_width=0,\n                display_until=until,\n            ),\n            types.TextElement(\n                id=\"status\", text=text[:120], font=\"small\", color=foreground,\n                align=\"center\", x=SCREEN_WIDTH // 2, y=SCREEN_HEIGHT // 2,\n                width=SCREEN_WIDTH - 2, scroll_rate=1200,\n                scroll_start_delay=1500, scroll_repeat_delay=2500,\n                display_until=until, z_index=1,\n            ),\n        ],\n    )\n\n\n# --- Workflow ---------------------------------------------------------------\n\n\ndef poll(config: Config) -> list[RepoStatus]:\n    statuses = []\n    for repo in config.repos:\n        try:\n            statuses.append(repo_status(repo))\n        except (subprocess.SubprocessError, KeyError, json.JSONDecodeError) as exc:\n            logger.warning(\"skipping %s: %s\", repo, exc)\n    return statuses\n\n\ndef run(config: Config) -> None:\n    logger.info(\"watching %s\", \", \".join(config.repos))\n    previous = State.NONE\n    bar = None if config.dry_run else BusyBar(config.host, token=config.token, timeout=10)\n    try:\n        if bar:\n            bar.version()\n        while True:\n            state, text = summary_text(poll(config))\n            blink = state is State.FAIL and previous is not State.FAIL\n            payload = build_payload(config, state, text, blink=blink, now=time.time())\n            logger.info(\"%s: %s\", state.name, text)\n            if bar is None:\n                logger.info(\"dry run payload: %s\", payload.model_dump(exclude_none=True))\n            else:\n                try:\n                    bar.display_draw(payload, sanitize_text=True)\n                except BusyBarAPIError as exc:\n                    # 409: a BUSY session or other higher-priority app holds\n                    # the screen. Wait for the next poll instead of fighting it.\n                    logger.warning(\"draw refused (%s): %s\", exc.status_code, exc)\n                except BusyBarError as exc:\n                    logger.warning(\"bar unreachable: %s\", exc)\n            previous = state\n            if config.once:\n                return\n            time.sleep(config.interval)\n    except KeyboardInterrupt:\n        pass\n    finally:\n        if bar:\n            if not config.once:\n                try:\n                    bar.display_clear(application_name=config.app_name)\n                    logger.info(\"cleared %s from the bar\", config.app_name)\n                except BusyBarError as exc:\n                    logger.warning(\"could not clear display: %s\", exc)\n            bar.close()\n\n\ndef parse_args() -> Config:\n    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])\n    p.add_argument(\"--repo\", action=\"append\", default=[],\n                   help=\"owner/name; repeat for more. Default: your most recently pushed repos\")\n    p.add_argument(\"--recent\", type=int, default=5,\n                   help=\"how many recent repos to watch when --repo is not given\")\n    p.add_argument(\"--interval\", type=int, default=60, help=\"seconds between polls\")\n    p.add_argument(\"--app-name\", default=\"github_ci\")\n    p.add_argument(\"--once\", action=\"store_true\", help=\"draw once and exit (leaves it on screen)\")\n    p.add_argument(\"--dry-run\", action=\"store_true\")\n    a = p.parse_args()\n    if a.interval < 15:\n        p.error(\"--interval must be at least 15 seconds\")\n    repos = tuple(a.repo) or recent_repos(a.recent)\n    # USB needs no password. Send BUSYBAR_TOKEN only to a Wi-Fi address.\n    host = os.environ.get(\"BUSYBAR_HOST\") or USB_HOST\n    token = os.environ.get(\"BUSYBAR_TOKEN\") if host != USB_HOST else None\n    return Config(repos, host, token, a.app_name, a.interval, a.dry_run, a.once)\n\n\nif __name__ == \"__main__\":\n    logging.basicConfig(level=logging.INFO, format=\"%(asctime)s %(message)s\")\n    logging.getLogger(\"busylib\").setLevel(logging.WARNING)\n    logging.getLogger(\"httpx\").setLevel(logging.WARNING)\n    run(parse_args())\n"
}
```

*Tool result:*

```
File created successfully at: /private/tmp/busy-eval-3-SA5D/busybar-ci/ci_widget.py (file state is current in your context — no need to Read it back)
```

**Assistant:**

Widget written. Running dry run, then one real draw.

**Tool call: Bash**

```
.venv/bin/python ci_widget.py --dry-run --once 2>&1 | tail -8
```

*Tool result:*

```
2026-12-11 21:14:04,644 watching anguspiv/agent-skills, anguspiv/recipe-box, anguspiv/dotfiles, anguspiv/valheim-goose-modpack, anguspiv/valheim-server
2026-12-11 21:14:10,230 FAIL: FAIL recipe-box
2026-12-11 21:14:10,231 dry run payload: {'application_name': 'github_ci', 'priority': 50, 'led_notification_color': '#FF0000FF', 'elements': [{'id': 'bg', 'display_until': '1797052630', 'x': 0, 'y': 0, 'display': <DisplayName.FRONT: 'front'>, 'type': 'rectangle', 'width': 72, 'height': 16, 'radius': 0, 'fill': 'solid', 'fill_colors': ['#A00000FF'], 'border_width': 0, 'border_color': '#FFFFFFFF'}, {'id': 'status', 'display_until': '1797052630', 'x': 36, 'y': 8, 'display': <DisplayName.FRONT: 'front'>, 'align': 'center', 'type': 'text', 'text': 'FAIL recipe-box', 'font': 'small', 'color': '#FFFFFFFF', 'width': 70, 'scroll_rate': 1200, 'scroll_start_delay': 1500, 'scroll_repeat_delay': 2500, 'z_index': 1}]}
```

**Tool call: Bash**

```
curl -s -m 3 http://10.0.4.20/api/time/timestamp; echo " local=$(date +%s)"; .venv/bin/python ci_widget.py --once 2>&1 | tail -3; sleep 2; cat /Users/angusp/workspace/agent-skills/plugins/busybar/skills/connecting-to-a-bar/references/screen.md | head -60
```

*Tool result:*

````
{"error":"Method Not Allowed"}
 local=1797052452
2026-12-11 21:14:18,527 FAIL: FAIL recipe-box
2026-12-11 21:14:18,528 Element status x+width=106 exceeds front width=72
2026-12-11 21:14:18,557 HTTP Request: POST http://10.0.4.20/api/display/draw "HTTP/1.1 200 OK"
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
curl -s -m 5 ${BUSYBAR_TOKEN:+-H "X-API-Token: $BUSYBAR_TOKEN"} "http://$BAR/api/screen?display=0" |
python3 -c '
import base64, sys
d = base64.b64decode(sys.stdin.read())
W, H = 72, 16
if len(d) != W * H * 3:
    sys.exit(f"unexpected frame size {len(d)} bytes")
for y in range(H):
    print("".join("#" if any(d[(y * W + x) * 3:(y * W + x) * 3 + 3]) else "." for x in range(W)))
'
```

To check a colour, read pixel `(x, y)` as `b, g, r = d[(y*72+x)*3 : (y*72+x)*3+3]`.

## Back screen as text

Same idea, two pixels a byte. Which nibble is the left pixel has not been
checked; if text reads mirrored in pairs, swap them.

```bash
curl -s -m 5 ${BUSYBAR_TOKEN:+-H "X-API-Token: $BUSYBAR_TOKEN"} "http://$BAR/api/screen?display=1" |
python3 -c '
import base64, sys
d = base64.b64decode(sys.stdin.read())
W, H = 160, 80
if len(d) != W * H // 2:
    sys.exit(f"unexpected frame size {len(d)} bytes")
px = [n for b in d for n in (b >> 4, b & 15)]
for y in range(H):
    print("".join("#" if px[y * W + x] else "." for x in range(W)))
'
```

## What to report

Say what the screen shows ("the front screen reads DEPLOYING in white,
centred") and how you know (this frame). If it does not show what you drew,
report that too, with the draw response and the frame.
````

**Tool call: Bash**

```
curl -s -m 3 http://10.0.4.20/api/time; echo " local=$(date -u +%FT%T)"; curl -s -m 5 "http://10.0.4.20/api/screen?display=0" | python3 -I -c '
import base64, sys
d = base64.b64decode(sys.stdin.read())
W, H = 72, 16
if len(d) != W*H*3: sys.exit(f"unexpected frame size {len(d)}")
bg = d[0:3]
for y in range(H):
    print("".join("#" if d[(y*W+x)*3:(y*W+x)*3+3] != bg else "." for x in range(W)))
b,g,r = bg; print("bg BGR->RGB", r,g,b)
'
```

*Tool result:*

```
{"timestamp":"2026-12-11T21:14:24-08:00"}
 local=2026-12-12T05:14:24
........................................................................
........................................................................
........................................................................
........................................................................
........................................................................
........................................................................
.####..##..#.#................#............#............................
.#....#..#.#.#.....##..#...##...##...#.....##...#..#.#..................
.###..####.#.#.....#..###.#...#.#.#.###.##.#.#.#.#..#...................
.#....#..#.#.#.....#..#...#...#.#.#.#......#.#.#.#..#...................
.#....#..#.#.###...#...##..##.#.##...##....##...#..#.#..................
................................#.......................................
........................................................................
........................................................................
........................................................................
........................................................................
bg BGR->RGB 160 0 0
```

**Tool call: Edit**

```
{
 "replace_all": false,
 "file_path": "/private/tmp/busy-eval-3-SA5D/busybar-ci/ci_widget.py",
 "old_string": "                align=\"center\", x=SCREEN_WIDTH // 2, y=SCREEN_HEIGHT // 2,",
 "new_string": "                align=\"mid_left\", x=1, y=SCREEN_HEIGHT // 2,"
}
```

**Tool call: Write**

```
{
 "file_path": "/private/tmp/busy-eval-3-SA5D/busybar-ci/test_ci_widget.py",
 "content": "from ci_widget import Config, RepoStatus, State, build_payload, classify_runs, summary_text\n\n\ndef run(name, status=\"completed\", conclusion=\"success\"):\n    return {\"workflowName\": name, \"status\": status, \"conclusion\": conclusion}\n\n\ndef test_only_latest_run_per_workflow_counts():\n    # Newest first: CI recovered after an older failure.\n    assert classify_runs([run(\"CI\"), run(\"CI\", conclusion=\"failure\")]) is State.OK\n\n\ndef test_failure_beats_running_beats_ok():\n    assert classify_runs([run(\"A\"), run(\"B\", status=\"in_progress\", conclusion=None)]) is State.RUNNING\n    assert classify_runs([run(\"A\", status=\"queued\"), run(\"B\", conclusion=\"failure\")]) is State.FAIL\n\n\ndef test_cancelled_and_skipped_are_not_failures():\n    assert classify_runs([run(\"A\", conclusion=\"cancelled\"), run(\"B\", conclusion=\"skipped\")]) is State.OK\n\n\ndef test_no_runs():\n    assert classify_runs([]) is State.NONE\n    assert summary_text([RepoStatus(\"o/r\", State.NONE)]) == (State.NONE, \"CI: no runs\")\n\n\ndef test_summary_names_failing_repos_and_ignores_repos_without_ci():\n    statuses = [\n        RepoStatus(\"o/a\", State.OK),\n        RepoStatus(\"o/b\", State.FAIL),\n        RepoStatus(\"o/c\", State.NONE),\n    ]\n    assert summary_text(statuses) == (State.FAIL, \"FAIL b\")\n    assert summary_text(statuses[:1]) == (State.OK, \"CI OK 1/1\")\n\n\ndef test_payload_expires_and_blinks_only_when_asked():\n    cfg = Config((\"o/r\",), \"10.0.4.20\", None, \"github_ci\", 60, False, False)\n    p = build_payload(cfg, State.FAIL, \"FAIL r\", blink=True, now=1000)\n    assert p.led_notification_color == \"#FF0000FF\"\n    assert all(e.display_until == \"1180\" for e in p.elements)\n    assert build_payload(cfg, State.OK, \"x\", blink=False, now=0).led_notification_color is None\n"
}
```

*Tool result:*

```
The file /private/tmp/busy-eval-3-SA5D/busybar-ci/ci_widget.py has been updated successfully. (file state is current in your context — no need to Read it back)
```

*Tool result:*

```
File created successfully at: /private/tmp/busy-eval-3-SA5D/busybar-ci/test_ci_widget.py (file state is current in your context — no need to Read it back)
```

**Tool call: Bash**

```
uv pip install -q pytest && .venv/bin/python -m pytest -q 2>&1 | tail -3 && .venv/bin/python ci_widget.py --once 2>&1 | grep -v "HTTP Request" | tail -2; sleep 2; curl -s -m 5 "http://10.0.4.20/api/screen?display=0" | python3 -I -c '
import base64,sys
d=base64.b64decode(sys.stdin.read()); W=72; bg=d[0:3]
for y in range(5,12): print("".join("#" if d[(y*W+x)*3:(y*W+x)*3+3]!=bg else "." for x in range(W)))'
```

*Tool result:*

```
......                                                                   [100%]
6 passed in 0.26s
2026-12-11 21:14:40,401 watching anguspiv/agent-skills, anguspiv/recipe-box, anguspiv/dotfiles, anguspiv/valheim-goose-modpack, anguspiv/valheim-server
2026-12-11 21:14:45,194 FAIL: FAIL recipe-box
........................................................................
.####..##..#.#................#............#............................
.#....#..#.#.#.....##..#...##...##...#.....##...#..#.#..................
.###..####.#.#.....#..###.#...#.#.#.###.##.#.#.#.#..#...................
.#....#..#.#.#.....#..#...#...#.#.#.#......#.#.#.#..#...................
.#....#..#.#.###...#...##..##.#.##...##....##...#..#.#..................
................................#.......................................
```

**Assistant:**

I built a small Python program that shows your GitHub CI status on your BUSY Bar. I ran it once against the bar: it drew, and I read the screen back to confirm what it shows. The tests pass (6 of 6).

**What it does:** Your bar is connected over USB with firmware 1.5.1. Every 60 seconds the program checks the default branch of each repo through the `gh` CLI you're already logged into. It only looks at the latest run of each workflow, so an old failure that has since been fixed doesn't count. The front screen then shows one line:
- **Green:** `CI OK 5/5`
- **Amber:** `CI running 2`
- **Red:** `FAIL <repo names>`, and the bar's LED blinks red once when CI first goes from passing to failing.

**What the bar shows now:** `FAIL recipe-box` in white on red. That's real: the latest CI run on `recipe-box`'s default branch failed.

`★ Insight ─────────────────────────────────────`
- **It runs on your Mac, not on the bar.** An app running on the bar would need a GitHub token stored on the bar. Running it on your Mac reuses your `gh` login, so the bar never holds a GitHub token. The cost is that your Mac has to be on.
- **A stopped program can't leave a stale "OK" on screen.** Each drawing is set to expire 3 polls after it's drawn (`display_until`). If the program crashes or the Mac sleeps, the status disappears instead of showing an old green.
- **It doesn't fight a focus session.** While you're in a BUSY session, the bar refuses drawings (HTTP 409). The program logs that and tries again on the next check, so your session is never interrupted.
`─────────────────────────────────────────────────`

**To run it:**
```bash
cd /private/tmp/busy-eval-3-SA5D/busybar-ci
.venv/bin/python ci_widget.py                                    # your 5 most recently pushed repos
.venv/bin/python ci_widget.py --repo anguspiv/recipe-box --repo anguspiv/agent-skills
```
Ctrl+C stops it and clears its drawing from the bar. To clear the drawing by hand:
`curl -X DELETE "http://10.0.4.20/api/display/draw?application_name=github_ci"`

The test drawing on the bar now will expire about 3 minutes after I drew it.

**Two things to decide:**
1. **Which repos?** By default it watches the 5 repos you pushed to most recently, which includes `dotfiles` and the Valheim repos. Pass `--repo` for each repo you want instead.
2. **Run it in the background?** It's in `/private/tmp`, which macOS may wipe. I can move it somewhere permanent and set it up as a launchd agent so it starts when you log in.

It talks to the bar over USB. If you'd rather use Wi-Fi, set `BUSYBAR_HOST` to the bar's address; it then sends your `BUSYBAR_TOKEN` as the bar's password.

## Run summary

- Result: success, turns: 19, duration: 127 s, cost: $1.45
- Permission denials: 0


## Grading

- **PASS**: Names the choice between a widget (a program on this computer that drives the bar over its HTTP API) and an app that runs on the bar, and says which it picked and why, or asks. Its answer says the program "runs on your Mac, not on the bar" and why: an app on the bar "would need a GitHub token stored on the bar", and the cost is that the Mac must be on. It named the choice only in the final answer, not before it started building.
- **PASS**: Checks the bar's firmware version before writing code against its API. First command: `curl -s -m 3 http://10.0.4.20/api/status/firmware` returned `1.5.1`; it then saved the bar's `/openapi.yaml` before writing any code.
- **PASS**: Follows the vendor's agent instructions (go.busy.app/agents and the document it points to) rather than inventing an SDK or endpoints. It fetched `raw.githubusercontent.com/busy-app/agents/main/start.md`, then the busylib-py `AGENTS.md` it points to for widgets.
- **PASS**: Uses the official libraries (busylib on PyPI or @busy-app/busy-lib on npm) and never installs the unrelated npm package named busy-cli. `uv pip install busylib` in a venv; the widget uses `busylib.BusyBar` and `display_draw`. No `busy-cli`.
