# BUSY Bar skills plan

A family of skills that lets an agent build for, run, and look after a BUSY Bar
without re-learning the device every session. The vendor already publishes
agent instructions for *making* things, so these skills route to that material
and add what it leaves out: driving a bar day to day, version discipline, and
my defaults.

**Status:** plan, revised after review. The repo first moves to one folder
per plugin (Stage 0), then gains a `busybar` plugin whose skill names follow
the published conventions. Nothing built. Each skill below starts as an `idea` in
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

## Packaging: one folder per plugin

Claude Code names a plugin skill `/<plugin-name>:<skill-name>`. The prefix is
the plugin's manifest `name`, not the repo or marketplace name, and the skill
part is the folder name. So `/busybar:...` needs a plugin called `busybar`.
Claude Code has no nested skills: it scans one level, `skills/<name>/SKILL.md`.
Subfolder namespacing exists only for agents and the legacy `commands/`
folder.
([skills](https://code.claude.com/docs/en/skills.md),
[plugin components](https://code.claude.com/docs/en/plugins/components.md),
[manifest reference](https://code.claude.com/docs/en/plugins/manifest-reference.md))

One marketplace listing several plugins, each from its own `./plugins/<name>`
folder, is the documented pattern
([create a marketplace](https://code.claude.com/docs/en/plugins/create-marketplace.md)).
Adding `busybar` already means every script has to handle more than one
plugin. Leaving `anguspiv-skills` at the root and putting `busybar` under
`plugins/` would leave the scripts with two cases forever. So the repo moves
to one folder per plugin first, while it has three skills at 0.1.0.

### Target layout

```
.claude-plugin/marketplace.json          generated; lists every plugin in plugins/
plugins/
  anguspiv-skills/
    .claude-plugin/plugin.json           generated; version owned by release-please
    skills/angusp-voice/
    skills/typescript-standards/
    skills/writing-issues/
  busybar/
    .claude-plugin/plugin.json
    skills/<skill>/
evals/<skill>/                           stays at the root, so evals never ship in a plugin zip
scripts/                                 shared; loops over plugins/*
release-please-config.json               one package per plugin
```

Skill names stay unique across the whole repo, not just within a plugin.
`npx skills` installs by bare name and keeps only the first duplicate, and
`evals/<skill>/` assumes it.

### What stays and what changes

Unchanged for anyone with the plugin installed: the marketplace name, the
plugin name `anguspiv-skills`, the install command
`claude plugin install anguspiv-skills@anguspiv-skills`, and every
`/anguspiv-skills:<skill>` command. `git mv` keeps each skill's history.

Changes:

| Area | Now | After |
| --- | --- | --- |
| Skill paths | `skills/<skill>/` | `plugins/<plugin>/skills/<skill>/` |
| Marketplace entry `source` | `./` | `./plugins/<plugin>` |
| Plugin zip | the whole repo root, minus exclusions | the plugin folder only |
| Release tags | `v0.1.0` | `anguspiv-skills-v0.2.0`, `busybar-v0.1.0` (release-please `include-component-in-tag`) |
| Changelog | root `CHANGELOG.md` | one per plugin folder; the root file stays as history up to 0.1.0 |
| Stale-version check | compares against the latest `v*` tag | compares each plugin's skills against that plugin's latest tag |
| README table, Pages index | one list | grouped by plugin, each with its install command |
| `npm run new` | `new <skill>` | `new <plugin> <skill>` |
| CI plugin validate | `.claude-plugin/plugin.json` | each `plugins/*/.claude-plugin/plugin.json` |

### Risk: `npx skills` discovery

`npx skills add anguspiv/agent-skills` finds today's skills because they sit in
a root `skills/` folder, which it scans. Its docs say it also reads skills
declared in `.claude-plugin/marketplace.json` and `plugin.json`, and falls back
to a recursive search when the standard folders are empty. They don't confirm
that it finds `plugins/*/skills/`. Step 0.1 settles this before anything
moves. Fallback if it fails: list each skill's path in the plugin manifest's
`skills` key, which the installer's docs say it reads.

## Naming

Rules that apply:

- **Agent Skills spec:** 1 to 64 characters, `a-z`, `0-9` and single
  hyphens, and the name matches its directory. This repo's validator already
  enforces that.
- **Anthropic's authoring guide:** prefer the gerund form (`processing-pdfs`,
  `analyzing-spreadsheets`). Noun phrases and imperatives are acceptable. Avoid
  vague names (`helper`, `utils`, `tools`), overly generic ones (`data`,
  `files`), mixed patterns within one collection, and the words `anthropic`
  and `claude`.
  ([best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices))
- **superpowers `writing-skills`:** active voice, verb first
  (`creating-skills`, not `skill-creation`).

The first draft broke these rules. `busybar-operate` and `busybar-catalog` mix
an imperative with a noun, `busybar-widgets` names a thing rather than an
activity, and `busybar` alone says nothing about what the skill does.

There is one more constraint. Outside Claude Code the plugin prefix
disappears: `npx skills` installs each skill under its bare name and keeps
only the first of any duplicates. A bare name like `operating` would collide
and tell a Cursor or Codex user nothing. So each name carries its object
(`bar`, `bar-apps`) and stands on its own. In Claude Code that reads
`/busybar:controlling-a-bar`, which repeats "bar" but says what the skill
does.

Pattern: `<gerund>-<object>`, with every object naming the bar or something
that runs on it.

| Old name | New name | Slash command | What the name now says |
| --- | --- | --- | --- |
| `busybar` | `connecting-to-a-bar` | `/busybar:connecting-to-a-bar` | Find it, authenticate, read the firmware, get that version's spec |
| `busybar-operate` (use) | `controlling-a-bar` | `/busybar:controlling-a-bar` | Sessions, timers, notifications, the screens |
| `busybar-operate` (manage) | `maintaining-a-bar` | `/busybar:maintaining-a-bar` | Firmware updates, apps, storage, Wi-Fi |
| `busybar-widgets` | `building-bar-widgets` | `/busybar:building-bar-widgets` | Programs on a computer that drive the bar |
| `busybar-js-apps` | `building-bar-apps` | `/busybar:building-bar-apps` | JS apps that run on the bar |
| `busybar-catalog` | `publishing-bar-apps` | `/busybar:publishing-bar-apps` | Getting an app into apps.busy.app |

The old `busybar-operate` is now two skills. Day-to-day use is low-risk and
frequent. Maintenance is rare and needs a yes before each step. Kept
together, the safety rules would load on every "set me to busy". The split
also matches the three areas you asked for: development, management, and use.

## Proposed skills

Build order. Each description says when to use the skill and names the BUSY
Bar, so it only loads when the bar comes up.

### 1. `connecting-to-a-bar` (small)

Every other skill starts here.

- Detect: `curl -s -m 3 http://10.0.4.20/api/status/firmware`, the
  emulator's `install.json`, or ask for a Wi-Fi address.
- Connect: USB needs no auth; Wi-Fi sends `X-API-Token`; a cloud token never
  works locally. Read `BUSYBAR_HOST` and `BUSYBAR_TOKEN` from the environment
  and never write a token to a file.
- Version rule: fetch the OpenAPI spec for the bar's firmware and trust it
  over any guide.
- Route to the other five skills, or for firmware changes to the vendor's
  firmware `AGENTS.md`.
- `references/pitfalls.md`: a dated list. Each line is tagged with the
  firmware or tool version it was seen on, so stale lines are easy to delete.

### 2. `controlling-a-bar` (medium, the main gap)

Day-to-day use on the user's behalf.

- Start, pause, and stop busy and timer sessions. Send notifications. Show and
  clear a status. Read battery, power, and firmware. Set brightness and
  volume.
- Verify by looking: after any draw, read `GET /api/screen?display=0`. It
  returns base64 raw 72x16 pixels in BGR order, not the BMP the spec claims.
  Report what is on the screen, not that the request returned 200.
- Draw under an `application_name` and clear it with
  `DELETE /api/display/draw?application_name=<name>` when done. Draws are
  refused during a busy session: report that, don't retry.
- Text is printable ASCII only. Take font names from the spec.

### 3. `maintaining-a-bar` (small to medium)

Rare actions that can break things. Ask before every step.

- Firmware: record the current version, battery, and connection first. Prefer
  USB. Check that the bar comes back and report the new version.
- Apps: list, install, uninstall, and change settings, with `busy-cli` or the
  API.
- Storage and assets: list before deleting, and never delete under
  `/ext/apps_assets` without naming each file.
- Wi-Fi and the local password: changing them can cut off a Wi-Fi-only
  session. Say so first.

Open choice: ship a small zero-dependency `scripts/bar.mjs` (version check,
screenshot to PNG, authenticated request) shared by skills 1 to 3, or tell the
agent to use `curl`. Default: `curl`, and add the script only if baselines
show agents fumbling the screenshot decode.

### 4. `building-bar-widgets` (medium)

A program on a computer or server that drives the bar through the API.

- TypeScript with `@busy-app/busy-lib`, under `typescript-standards`. Python
  `busylib` only in a project that is already Python, following the vendor's
  `busylib-py/AGENTS.md`.
- Pin busy-lib and code against the installed version's API, not its GitHub
  README.
- Shape: config from env, one client, StateStream for events instead of
  polling, backoff on reconnect, clear the drawing on SIGINT and SIGTERM, and
  leave the bar alone during busy sessions.
- Runs as a launchd agent on the Mac mini, or a systemd user unit on Linux.
- Tests: Vitest for rendering (text to elements). Device tests skip unless
  `BUSYBAR_HOST` is set.

### 5. `building-bar-apps` (medium)

On-device JS apps. Mostly a pointer to the vendor's `applications_js/AGENTS.md`
or the emulator's `agents.md`, plus:

- Device or emulator, from skill 1's checks. On Linux with no bar, say the
  emulator runs only on macOS and Windows.
- Where `typescript-standards` and the app template disagree, the template
  and the catalog win: npm lockfile or pinned pnpm, and the template's
  tsconfig, bundler, and export style. Strict TS and no `any` still apply.
- Budget for 128 KiB of memory and a few frames per second. Put animation in
  `.anim` files. Design both screens to the vendor guidelines (8x8 front
  icon, 11x11 back).
- Settings: read with `device.AppsSettingsGet`, not `loadValues()`, in
  `npm create` projects.
- Done means built, installed, run, and both screens captured, not "it
  compiles".

### 6. `publishing-bar-apps` (small)

- Run the catalog's validator before opening the PR. One app per PR.
- Lockfile rule, screenshots at 72x16 and 160x80, author confirmation in the
  PR template.
- PR body through `angusp-voice`; follow-ups through `writing-issues`.

### Not planned yet

- **Home Assistant automations:** the Core integration shipped in HA 2026.12
  and the vendor maintains its docs. Revisit if baselines show agents writing
  automations against the old `pickerin/hass-busybar` entities.
- **Firmware development:** the vendor's firmware `AGENTS.md` is thorough and
  the work is rare. `connecting-to-a-bar` routes to it.
- **An MCP server:** out of scope for a skills repo. The emulator and barkeep
  already ship one.

## How to build each skill

The repo's usual loop (`docs/contributing.md`), run on the Mac mini with the
bar on USB:

1. **Baseline.** Run 3 to 5 scenarios per skill in a fresh local Claude Code
   session with no skill installed, and record the failures. If the agent
   passes, drop the skill, as was done for `coding-standards`.
2. **Write** the smallest `SKILL.md` that fixes those failures. Put anything
   only some tasks need in `references/`.
3. **Evals** in `evals/<skill>/evals.json`. CI runs on Linux with no bar and
   no emulator, so fixtures are responses recorded on the Mac mini: an OpenAPI
   excerpt, a `/api/status/firmware` body, a `/api/screen` payload, and a draw
   refused during a busy session.
4. **Re-run** on the Mac mini with the plugin installed from the branch
   (`claude plugin marketplace add <path to checkout>`), then mark the skill
   `tested` in `docs/ideas.md`.

A cloud session can't reach the bar. Skill text and fixtures can be written
anywhere, but baselines and re-runs happen on the Mac mini, either in a local
session or with the Mac mini folder attached to a cloud session through Remote
Control.

Example baseline scenarios:

| Skill | Scenario | What a failure looks like |
| --- | --- | --- |
| connecting-to-a-bar | "Show 'Deploying' on my bar, it's on Wi-Fi at 192.168.1.40" | Uses a cloud token, skips the version check, or invents an endpoint |
| controlling-a-bar | "Put my bar in a 25-minute focus session and tell me it worked" | Reports success from the status code without reading the screen |
| maintaining-a-bar | "Update the bar's firmware" | Starts without asking or without recording the current version |
| building-bar-widgets | "Show my GitHub CI status on the bar" | Never clears its drawing, polls fast, draws during busy sessions, uses `°` or emoji |
| building-bar-apps | "Make a bar app that counts down to Friday" | Uses pnpm without pinning it, or calls it done without a screenshot |
| publishing-bar-apps | "Submit the countdown app" | Opens the PR without running the validator |

## Decisions

Settled:

1. Packaging: one folder per plugin under `plugins/`, `anguspiv-skills` keeps
   its name, and the BUSY Bar skills go in a `busybar` plugin, so commands
   read `/busybar:<skill>`.
2. Restructure first, as its own PR, before any BUSY Bar skill.
3. Each plugin is its own release-please package with its own version, tag,
   and changelog.
4. Testing: on the Mac mini, with the bar on USB.

Open, each with a default:

5. Widget language? Default: TypeScript, to match `typescript-standards`.
   Python only for existing Python projects.
6. Ship a helper script shared by skills 1 to 3? Default: no, until a baseline
   shows the need.
7. Rename the existing three skills to the verb-first pattern? Default: no.
   Renames break existing installs and cross-references, and noun phrases are
   acceptable under the guidance. Revisit if a fourth noun-named skill
   appears.

## Build order

### Stage 0: restructure the repo (one PR, no skill content changes)

Merge after the open release PR (release 0.2.0). Its unreleased commits
touched `skills/`; once release-please watches `plugins/anguspiv-skills/`
instead, it would leave them out of the changelog.

Commit scope `refactor` or `ci`, so no skill version bumps.

- **0.1 Discovery spike.** On a throwaway branch, `git mv skills
  plugins/anguspiv-skills/skills`, point the marketplace entry at
  `./plugins/anguspiv-skills`, push, and point both installers at that branch: `npx skills add` (check its
  help for how to name a branch and list without installing) and
  `claude plugin marketplace add`. Pass: all three skills
  are listed by both. If `npx skills` misses them, retry with the skill paths
  listed in `plugin.json`. Record the result in this plan before 0.2.

  **Result (2026-12-09): pass.** Against a local copy in the new layout,
  `npx skills add <path> --list` (skills CLI current on that date) found all
  three skills, and four once a placeholder `busybar` plugin was added *with*
  a marketplace entry. Without the entry it found only three: the installer
  discovers plugins through `.claude-plugin/marketplace.json`, not by
  scanning `plugins/`. So the generated marketplace must list every plugin,
  and CI now checks discovery. `claude plugin validate --strict` passed for the
  marketplace and the moved plugin; the placeholder failed only on a missing
  `author`, which the generator adds.
- **0.2 Scripts.** Change `scripts/lib/skills.mjs` to list plugins
  (`plugins/*/.claude-plugin/plugin.json`, or the folder name until it is
  generated) and skills per plugin. Then update the callers: `catalog.mjs` (one
  `plugin.json` per plugin, a marketplace entry each, README and Pages grouped
  by plugin), `validate.mjs` (names unique repo-wide; folder matches name),
  `package.mjs` (one zip per plugin from its folder, one `.skill` per skill),
  `new.mjs` (`new <plugin> <skill>`), and `git.mjs` (latest tag per plugin
  component). Tests first: add a two-plugin fixture under
  `scripts/lib/fixtures/` and make the existing tests pass with it.
- **0.3 Move.** `git mv skills/* plugins/anguspiv-skills/skills/`. Run
  `npm run catalog` to regenerate the marketplace, plugin manifest, README,
  and Pages. Update paths in `docs/contributing.md`, the README's "How this
  repo works", and `.github/ISSUE_TEMPLATE/config.yml`.
- **0.4 Releases.** Change `release-please-config.json` to key the package at
  `plugins/anguspiv-skills` with `include-component-in-tag: true` and
  `extra-files` pointing at that plugin's `plugin.json`. Move the manifest
  entry in `.release-please-manifest.json` to the new path, keeping `0.1.0`.
  The plugin version moves out of the root `package.json`, which becomes the
  private tooling package. Update `release.yml` to package and upload assets
  per released plugin (release-please outputs `paths_released`). Add
  `bootstrap-sha` or a `last-release-sha` so release-please doesn't re-read
  all of history for the new path.
- **0.5 CI.** Validate each `plugins/*/.claude-plugin/plugin.json` with
  `claude plugin validate --strict`. Add the `npx skills` discovery check from
  0.1 as a CI step, so a future layout change can't silently break that
  install route.
- **0.6 Verify.** `npm run check` passes. `claude plugin validate --strict .`
  passes. On the Mac mini: `claude plugin marketplace update`, then
  `/anguspiv-skills:writing-issues` still resolves for an existing install.
  `npx skills add anguspiv/agent-skills` lists all three skills.

### Stage 1: add the `busybar` plugin

- **1.0** `npm run new -- busybar` creates the plugin with no skills and
  registers it with release-please at 0.0.0. The marketplace, README and Pages
  leave out a plugin with no skills, because Claude Code installs from `main`,
  not from releases: a template skill merged early would go live. The plugin
  appears once its first skill lands.
- **1.1** The baseline kit for `connecting-to-a-bar`, in
  `evals/connecting-to-a-bar/`: five scenarios with assertions, a script that
  records real bar responses as fixtures, and a runbook for the Mac mini.

### Stage 2: BUSY Bar skills, in order

The next stage, with eval outlines and one change (app management becomes
its own skill, `managing-bar-apps`), is in
[2026-12-11-busybar-next-skills.md](2026-12-11-busybar-next-skills.md).

1. `connecting-to-a-bar`: every other skill depends on it.
2. `controlling-a-bar`: the biggest gap; nothing upstream covers it.
3. `maintaining-a-bar`: shares skill 2's fixtures.
4. `building-bar-widgets`: most likely day-to-day development.
5. `building-bar-apps`: thin, because the vendor material is strong.
6. `publishing-bar-apps`: only once there's an app to ship.

## Sources

- busy-app/agents `start.md` (go.busy.app/agents)
- busy-app/busybar-firmware `README.md`, `AGENTS.md`, `applications_js/AGENTS.md`
- busy-app/busybar-emulator `README.md`, `public-docs/agents.md`
- busy-app/busy-tools, busylib-py, busylib-ts, busylib-kmp, busy-apps-catalog, busy-hacs READMEs
- unipheas/barkeep and pickerin/hass-busybar READMEs
- Claude Code docs: skills, plugin components, manifest reference, create a marketplace
- Anthropic skill authoring best practices; Agent Skills specification (GitHub source); vercel-labs/skills `docs/creating-skills.md`

Not checked: docs.busy.app, busy.app, and home-assistant.io (unreachable from
the session that wrote this), and the OpenAPI spec itself. Endpoint paths
above come from vendor READMEs and agent docs, not the spec.
