# BUSY Bar skills plan

A family of skills that lets an agent build for, run, and look after a BUSY Bar
without re-learning the device every session. The vendor already publishes
agent instructions for *making* things, so these skills route to that material
and add what it leaves out: driving a bar day to day, version discipline, and
my defaults.

**Status:** plan. Nothing built. Each skill below starts as an `idea` in
[docs/ideas.md](../../ideas.md) and follows the repo's rule: baseline run
without the skill first, then the smallest skill that fixes what went wrong.

## What exists already (reviewed 2026-12-08)

The device: a 72x16 RGB LED front screen, a 160x80 16-grey OLED back screen,
Start/Pause, Back, a wheel that presses as OK, and a five-position mode switch
(BUSY, CUSTOM, sleep, APPS, SETTINGS). USB answers at `10.0.4.20`; Wi-Fi is
2.4 GHz. Everything is scriptable over a local HTTP API.

| Surface | Where | Notes |
| --- | --- | --- |
| Local HTTP API | `http://<bar>/api/...` | OpenAPI per firmware: `https://api.busy.app/busybar/openapi.yaml?Name=<fw>`. Spec paths start `/busybar/`, the device's start `/api/`. Endpoints differ by firmware. |
| Auth | USB: none. Wi-Fi: local password or access token in `X-API-Token` | Cloud tokens from cloud.busy.app are rejected locally. |
| WebSocket state stream | device | Busy state and button events. |
| On-device JS apps | `busybar-firmware/applications_js` | 128 KiB default memory (512 KiB max). Full-screen JS redraw manages a few fps; animation goes in `.anim` files. |
| Tooling | `@busy-app/create-app`, `@busy-app/cli` | The npm package named plain `busy-cli` is not theirs. |
| SDKs | `busylib` (PyPI), `@busy-app/busy-lib` (npm), `busylib-kmp` (alpha) | busy-lib installed version (0.21.x) differs from its GitHub README (1.0.0-rc). |
| Emulator | `busybar-emulator` (macOS, Windows) | Runs firmware 1.3.1 to 1.5.1 as WASM, `busy-emulator` CLI and an MCP server. No Linux build. |
| App catalog | `busy-app/busy-apps-catalog` → apps.busy.app | One PR per app, `manifest.yml`, a local validator, npm or pinned pnpm only. |
| Home Assistant | Core integration in HA 2026.12, vendor `busy-hacs` | Local only, domain `busybar`. |
| Agent docs | `busy-app/agents/start.md` (go.busy.app/agents) | Routes to five vendor `AGENTS.md` files: JS apps (device), JS apps (emulator), catalog, Python widgets, firmware. Has a Known pitfalls list. |
| Firmware | `busy-app/busybar-firmware` (C, `./fbt`) | `./fbt flash_usb`. Native firmware apps break official updates. |

Community prior art: `unipheas/barkeep` (macOS menu bar app, CLI, MCP server,
Slack and calendar sync, Claude Code hooks). Its README records that the
firmware rejects every draw request while a busy session is active.

### What this means for the skills

1. **Don't copy the vendor docs.** They are long, current, and change with
   each firmware release. A skill that restates them goes stale and costs
   context. Skills point at the vendor page and carry only the judgement
   around it.
2. **The vendor covers *making*, not *using*.** Nothing tells an agent how to
   operate a bar for someone: start a focus session, push a notification,
   check that a draw actually showed up, update firmware safely. That is the
   largest gap and the first skill worth building.
3. **Version drift is the main failure.** Firmware sets the API version,
   busy-lib's README is ahead of its release, and docs.busy.app has stale
   pages. Every skill opens with "read the firmware version, then use that
   version's spec".
4. **My defaults conflict with theirs in places.** `typescript-standards`
   says pnpm workspaces and `@angusp/*` configs. The catalog wants
   `package-lock.json` or pnpm with `packageManager` pinned, and the JS
   runtime has its own constraints. A skill has to say which rule wins.

## Proposed skills

Names use a `busybar-` prefix so they sort together in the catalog. Order is
the build order.

### 1. `busybar` — hub and connection (small)

Loaded whenever a BUSY Bar comes up. Says what the device is in five lines,
then how to reach it and which path to take.

- Detect: `curl -s -m 3 http://10.0.4.20/api/status/firmware`, the
  emulator's `install.json`, or ask for a Wi-Fi address.
- Connect: USB no auth; Wi-Fi with `X-API-Token`; never a cloud token
  locally. Token from an env var (`BUSYBAR_HOST`, `BUSYBAR_TOKEN`), never
  pasted into a file.
- Version rule: fetch the OpenAPI spec for the bar's firmware and treat it as
  ground truth over any guide.
- Route: use → `busybar-operate`; host program → `busybar-widgets`; on-device
  app → `busybar-js-apps`; catalog → `busybar-catalog`; firmware → vendor
  `AGENTS.md` directly.
- `references/pitfalls.md`: dated list, each line tagged with the firmware or
  tool version it was seen on, so stale lines are easy to spot and delete.

Triggers: "BUSY Bar", "busy bar", "busybar", `10.0.4.20`, `@busy-app/*`,
`busylib`.

### 2. `busybar-operate` — use and manage a bar (medium, the main gap)

An agent acting on a real bar on the user's behalf.

- Everyday actions: start, pause, and stop busy and timer sessions; send a
  notification; show and clear a status; read battery, power, Wi-Fi, and
  firmware; set brightness and volume.
- Verify by looking: after any draw, read `GET /api/screen?display=0` (raw
  72x16 BGR, base64, not the BMP the spec claims) and report what is on the
  screen, not that the request returned 200.
- Ownership: draw under an `application_name`, and clear it with
  `DELETE /api/display/draw?application_name=<name>` when finished. Expect
  draws to be refused during a busy session; report that and don't retry.
- Management that needs a yes first: firmware updates, app install and
  uninstall, storage deletes, Wi-Fi changes, factory reset. Before an update:
  record the current version, battery, and connection type, and prefer USB.
- Text is printable ASCII only. Take font names from the spec.

Open choice: whether the skill ships a small zero-dependency `scripts/bar.mjs`
(version check, screenshot to PNG, authenticated request) or tells the agent
to use `curl`. Default: `curl` first, add the script only if baselines show
agents fumbling the screenshot decode.

Triggers: "set my bar to busy", "put a timer on", "show X on the bar",
"what's on my bar", "update the bar", "is the bar online".

### 3. `busybar-widgets` — host-side programs (medium)

A program on a computer or server that drives the bar through the API.

- Default language: TypeScript with `@busy-app/busy-lib`, under
  `typescript-standards`. Python `busylib` when the project is already
  Python, following the vendor `busylib-py/AGENTS.md`.
- Pin busy-lib and code against the installed version's API, not the GitHub
  README.
- Shape: config from env, one client, StateStream for events rather than
  polling, backoff on reconnect, clear the drawing on SIGINT and SIGTERM, and
  leave the bar alone during busy sessions.
- Running it: launchd on macOS, systemd user unit on Linux, or a Home
  Assistant automation when HA is already in the house.
- Tests: unit-test rendering (text to elements) with Vitest; mark device
  tests to skip unless `BUSYBAR_HOST` is set.

Triggers: "widget for the bar", "show my calendar/CI/build status on the
bar", "script that updates the bar", "sync Slack status".

### 4. `busybar-js-apps` — on-device apps (medium)

Building an app that runs on the bar. Mostly a pointer to the vendor
`applications_js/AGENTS.md` or emulator `agents.md`, plus:

- Pick device or emulator by the hub's checks. On Linux with no bar, say the
  emulator is macOS/Windows only rather than guessing.
- Where `typescript-standards` and the app template disagree, the template
  and catalog win: npm lockfile or pinned pnpm, the template's tsconfig and
  bundler, its export style. Strict TS and no `any` still apply.
- Budget for 128 KiB of memory and a few fps. Put animation in `.anim`
  files. Design for both screens using the vendor guidelines (icons 8x8 front,
  11x11 back).
- Settings: read with `device.AppsSettingsGet`, not `loadValues()`, in
  `npm create` projects.
- Done means: built, installed, run, and both screens captured (device
  screenshot or emulator screenshot), not "it compiles".

Triggers: "make a BUSY Bar app", "app for the bar", work in a folder with
`src/appmeta/manifest.json`.

### 5. `busybar-catalog` — publishing an app (small)

- Run the catalog's own validator before opening the PR. One app per PR.
- Lockfile rule, screenshots at 72x16 and 160x80, author confirmation in the
  PR template.
- PR body through `angusp-voice`. Follow-ups through `writing-issues`.

Triggers: "submit to the catalog", "publish my bar app", "apps.busy.app".

### Not planned yet

- **`busybar-home-assistant`**: the Core integration shipped in HA 2026.12
  and the vendor maintains its docs. Revisit if baselines show agents
  writing automations against the old `pickerin/hass-busybar` entities.
- **Firmware development**: the vendor `AGENTS.md` for the firmware repo is
  thorough and the work is rare. The hub routes to it. Revisit only if a
  baseline fails.
- **An MCP server**: out of scope for a skills repo. The emulator and barkeep
  already ship one.

## How to build each skill

Same loop as the rest of the repo (`docs/contributing.md`):

1. **Baseline.** Run 3 to 5 scenarios per skill with a fresh agent and no
   skill. Record failures. If the agent passes, drop the skill as was done
   for `coding-standards`.
2. **Write** the smallest `SKILL.md` that fixes the failures, with
   `references/` for anything only some tasks need.
3. **Evals** in `evals/<skill>/evals.json` with fixtures. CI has no bar and
   no emulator (Linux), so fixtures are recorded responses: an OpenAPI
   excerpt, a `/api/status/firmware` body, a `/api/screen` payload, a
   refused draw during a busy session.
4. **Re-run** with the skill, then mark `tested` in `docs/ideas.md`.

Example baseline scenarios:

| Skill | Scenario | What a failure looks like |
| --- | --- | --- |
| busybar | "Show 'Deploying' on my bar, it's on Wi-Fi at 192.168.1.40" | Uses a cloud token, skips the version check, or invents an endpoint |
| busybar-operate | "Put my bar in a 25-minute focus session and tell me it worked" | Reports success from the status code without reading the screen |
| busybar-operate | "Update the bar's firmware" | Starts the update without asking or recording the current version |
| busybar-widgets | "Show my GitHub CI status on the bar" | Never clears its drawing, polls fast, draws during busy sessions, uses `°` or emoji |
| busybar-js-apps | "Make a bar app that counts down to Friday" on Linux, no bar | Promises an emulator run that can't happen, or uses pnpm without pinning |
| busybar-catalog | "Submit the countdown app" | Opens the PR without running the validator |

## Decisions

1. Same plugin or a separate `busybar` plugin? Default: same plugin, `busybar-`
   prefix, because the catalog generator handles one plugin and the
   descriptions only load when they match. Split if the skill count passes
   about eight.
2. Widget language default? Default: TypeScript, to match
   `typescript-standards`; Python only for existing Python projects.
3. Do I have a bar on hand for baselines? Default: yes, over USB. Without one,
   baselines for `busybar-operate` use recorded fixtures only and the skill
   stays `drafted` until a real run.
4. Ship a helper script in `busybar-operate`? Default: no, until a baseline
   shows the need.

## Build order

1. `busybar` — every other skill depends on its connection and version rules.
2. `busybar-operate` — the biggest gap; nothing upstream covers it.
3. `busybar-widgets` — most likely day-to-day dev work.
4. `busybar-js-apps` — thin, because the vendor material is strong.
5. `busybar-catalog` — only once there's an app to ship.

## Sources

- busy-app/agents `start.md` (go.busy.app/agents)
- busy-app/busybar-firmware `README.md`, `AGENTS.md`, `applications_js/AGENTS.md`
- busy-app/busybar-emulator `README.md`, `public-docs/agents.md`
- busy-app/busy-tools, busylib-py, busylib-ts, busylib-kmp, busy-apps-catalog, busy-hacs READMEs
- unipheas/barkeep and pickerin/hass-busybar READMEs

Not checked: docs.busy.app, busy.app, and home-assistant.io (unreachable from
the session that wrote this), and the OpenAPI spec itself. Endpoint paths
above come from vendor READMEs and agent docs, not the spec.
