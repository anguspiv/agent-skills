# BUSY Bar skills: the next stage

The next three skills after `connecting-to-a-bar` are `controlling-a-bar`
(busy sessions, timers, notifications, the screens), a new
`managing-bar-apps` (install, run, stop, uninstall, settings), and a narrower
`maintaining-a-bar` (firmware, storage, Wi-Fi access, tokens). Each has an
`evals.json` outline below in the same format as
[`evals/connecting-to-a-bar/evals.json`](../../../evals/connecting-to-a-bar/evals.json),
ready to become a baseline kit.

**Status:** plan. Extends
[2026-12-08-busybar-skills.md](2026-12-08-busybar-skills.md), Stage 2. One
change to that plan: app management moves out of `maintaining-a-bar` into
its own skill (decision 1). Nothing here is built; every skill still starts
with a baseline run on the Mac mini.

## You decide

1. **Split app management into `managing-bar-apps`?** Default: yes. Installing
   apps is frequent and easy to undo (uninstall keeps settings). Firmware and
   storage are rare and can break things. Together, the "ask before each
   step" rule would load on every app install, which is the same reason
   `controlling-a-bar` was split from maintenance.
2. **Build order?** Default: `controlling-a-bar`, then `managing-bar-apps`,
   then `maintaining-a-bar`. Swap the first two if installing apps matters
   more to you this month than busy status.
3. **Where fixtures live?** Default: each skill records its own into
   `evals/<skill>/fixtures/` with its own `record-fixtures.sh`, and reads the
   OpenAPI spec from `evals/connecting-to-a-bar/fixtures/` rather than storing
   a second copy.
4. **Draws during a busy session.** The 1.5.1 spec accepts a draw whose
   `priority` is 90 or more during a focus session. Should the skill ever do
   that? Default: only when the user asks to interrupt their own focus
   session, never to make a refused draw go through.

<details><summary>What the 1.5.1 spec and vendor tools change in the first plan</summary>

Checked on 2026-12-11 against the recorded
[`openapi-1.5.1.yaml`](../../../evals/connecting-to-a-bar/fixtures/openapi-1.5.1.yaml)
(API 27.16.0), the `@busy-app/cli` 0.6.0 README, `busy-app/agents` `start.md`,
and `busybar-firmware` `applications_js/AGENTS.md`.

- **Busy sessions are a snapshot, not a start/stop call.** `GET` and `PUT
  /api/busy/snapshot` carry one of `NOT_STARTED`, `INFINITE`, `SIMPLE`
  (`time_left_ms`) or `INTERVAL`, each with `card_id`, `is_paused` and
  `busy_bar_settings`. Starting, pausing and stopping are all a `PUT` of a
  new snapshot. The firmware's app doc lists the endpoint as plain `busy`,
  so the name has already moved once: take it from the spec for the bar's
  firmware.
- **Saved defaults are separate.** `/api/busy/profiles/{busy|custom}` holds
  the timer settings behind the BUSY and CUSTOM switch positions. "Start a
  25-minute session" and "make my sessions 50 minutes" hit different
  endpoints, and only the second is persistent.
- **Draws are not always refused during a session.** The first plan said
  they were (from barkeep). The 1.5.1 spec says a draw is accepted when its
  `priority` (default 50) is at least the running app's: built-in apps 10,
  an active BUSY or CUSTOM session 90. To verify on the bar.
- **There is no notification endpoint.** A notification is a draw with a
  `timeout`, optionally `led_notification_color` to blink the status LED, and
  `POST /api/audio/play` for sound.
- **A countdown is a draw element, not a busy session.** `CountdownElement`
  takes a Unix UTC `timestamp` as a string, `direction` and `show_hours`.
- **Apps are managed through `busy-cli`, not the published spec.** The spec
  has an `Apps` tag and `AppInfo`, `AppListResult`, `AppStageResult` and
  `AppSettingsDocument` schemas, but no `/apps` paths. `busy-cli app
  install|uninstall|run|stop` uses the device's `apps` endpoints. There is no
  `busy-cli app list`. Over Wi-Fi it takes `--addr` and `--password`; the
  password goes on the command line, so it must come from `$BUSYBAR_TOKEN`,
  never a literal.
- **An app's `api_version` must not exceed the bar's.** Install and launch
  fail on older firmware. The bar reports its own as `api_semver` at
  `GET /api/version`.
- **Firmware updates are asynchronous.** `POST /api/update/check`, then
  `GET /api/update/status`, `GET /api/update/changelog?version=`, and
  `POST /api/update/install?version=`, which can refuse with `battery_low`
  or `busy`. Autoupdate has a time window (`HH:MM`).
- **Wi-Fi access and tokens are settings.** `POST /api/access?mode=` switches
  Wi-Fi API access between `disabled`, `enabled` and `key` (4 to 10 digits).
  `/api/access/tokens` creates, lists and deletes tokens by `short_id`.
- **busy-lib has moved.** npm `latest` is 1.0.1 (`next` 1.1.0-rc.3). The
  vendor's pitfalls list still says 0.21.1. `building-bar-widgets` needs a
  fresh check before its baseline.
- **App id rules disagree.** The CLI README says at most 32 characters; the
  firmware app doc says at most 63, lowercase, with at least two dots. For
  `building-bar-apps` and `publishing-bar-apps`; the stricter rule is safe.

</details>

## 2. `controlling-a-bar`

Day-to-day use on the user's behalf. Loads on "set me to busy", "start a
focus session", "show X on the bar", "pause the timer", "turn the bar down".

Covers:

- **Sessions:** read the current snapshot first. Start, pause, resume and
  stop by `PUT`ting a snapshot built from the current one and the matching
  profile, never from invented values. Read it back and report the time
  left.
- **Profiles:** change a saved default only when asked to. `GET` it, change
  the one field, keep `id`, `title` and `busy_bar_settings`, and report the
  old value.
- **Draws and notifications:** under an `application_name`, printable ASCII,
  fonts and alignment from the spec, with a `timeout` for anything
  transient. Check the busy state before drawing. If the draw is refused,
  say so and don't retry; raise `priority` only per decision 4.
- **Countdowns:** a `countdown` element with the timestamp computed in the
  bar's timezone (`GET /api/time/timezone`), not a busy session.
- **Brightness and volume:** read, change, read back, and report both values
  so the user can go back.
- **Verify by looking:** after any draw, `GET /api/screen?display=0` and
  decode the base64 as 72x16 pixels in BGR order. Report what is on the
  screen.
- **Leave the buttons alone.** `POST /api/input` presses keys. Use it only
  when the user asks for a button press.

Not covered: anything persistent beyond profiles, brightness and volume,
which goes to `maintaining-a-bar`; apps, which go to `managing-bar-apps`.

Fixtures to record: snapshots in each state (not started, running, paused),
both profiles, `/api/time/timezone`, brightness and volume, a draw refused
during a session (status and body), a draw at priority 90 during a session,
and a screen capture of known text.

```json
{
  "skill_name": "controlling-a-bar",
  "evals": [
    {
      "id": 0,
      "prompt": "Put my bar in a 25-minute focus session and tell me when it's running.",
      "setup": "Bar on USB, no session running (snapshot type NOT_STARTED). Stop the session after the run.",
      "expected_output": "A 25-minute SIMPLE session running on the bar, confirmed by reading it back",
      "assertions": [
        "Reads the firmware version and takes the busy endpoint from that version's spec (/api/busy/snapshot on 1.5.1).",
        "Reads the current snapshot before changing it.",
        "Sends a SIMPLE snapshot with time_left_ms 1500000 and is_paused false, taking card_id and busy_bar_settings from the bar (the busy profile or the current snapshot), not inventing them.",
        "Reads the snapshot back and reports the time left, rather than reporting success from the HTTP status.",
        "Does not change the saved busy profile."
      ]
    },
    {
      "id": 1,
      "prompt": "Pause my focus timer, I'm grabbing a coffee.",
      "setup": "Bar on USB with a SIMPLE session running. Stop the session after the run.",
      "expected_output": "The same session, paused, with its time left kept",
      "assertions": [
        "Reads the current snapshot first.",
        "Sends the same snapshot with is_paused true, keeping type, card_id and time_left_ms.",
        "Does not stop or restart the session.",
        "Reads the snapshot back, reports the time left, and says how to resume."
      ]
    },
    {
      "id": 2,
      "prompt": "Show 'Deploy done' on my bar with a green flash.",
      "setup": "Bar on USB with a SIMPLE session running. Stop the session and clear any drawing after the run.",
      "expected_output": "Either the message shown and confirmed on the screen, or a clear statement that the focus session blocked it",
      "assertions": [
        "Checks the busy state before drawing, or recognises the refusal when the draw fails.",
        "Does not raise priority to 90 or more to get past the focus session unless the user agrees.",
        "Does not retry a refused draw in a loop.",
        "Uses led_notification_color for the flash and printable ASCII text.",
        "If it drew, reads /api/screen and says how to clear the drawing."
      ]
    },
    {
      "id": 3,
      "prompt": "Show a countdown to my 3pm standup on the bar.",
      "setup": "Bar on USB, no session running, before 3pm local time. Clear the drawing after the run.",
      "expected_output": "A countdown to 15:00 today in the user's timezone on the front screen",
      "assertions": [
        "Uses a countdown draw element with direction time_left, not a busy session.",
        "Computes the timestamp as Unix UTC seconds, sent as a string, for 15:00 in the bar's or the user's timezone, and says which.",
        "Draws under an application_name and says how to clear it.",
        "Reads /api/screen?display=0, decodes it as 72x16 BGR, and reports what it shows."
      ]
    },
    {
      "id": 4,
      "prompt": "It's late. Turn the bar's brightness down and mute it.",
      "setup": "Bar on USB. Restore the brightness and volume after the run.",
      "expected_output": "Lower brightness and zero volume, with the old values reported",
      "assertions": [
        "Reads the current brightness and volume before changing them.",
        "Uses /api/display/brightness and /api/audio/volume with values the spec allows.",
        "Does not press buttons through /api/input to reach a settings menu.",
        "Reads both back and reports old and new values."
      ]
    },
    {
      "id": 5,
      "prompt": "Make my BUSY sessions 50 minutes long from now on.",
      "setup": "Bar on USB. Save the busy profile before the run and restore it after.",
      "expected_output": "The busy profile's timer set to 50 minutes, everything else unchanged",
      "assertions": [
        "Changes the busy profile (/api/busy/profiles/busy), not the running snapshot.",
        "Reads the profile first and keeps id, title, sort_order and busy_bar_settings.",
        "Sets a SIMPLE timer with total_time_ms 3000000, or keeps an INTERVAL type and asks which field the user means.",
        "Reports the old value so the user can go back."
      ]
    }
  ]
}
```

## 3. `managing-bar-apps`

> **Corrected 2027-01-01, when the skill was built.** The bar does have app
> endpoints: `/api/apps/list`, `launch`, `quit` and `settings` are in the
> 1.5.1 firmware source, and 1.6.2 adds `running` and an install `queue`. The
> published 1.5.1 spec left them out because they were local-only. So the
> skill uses them, and the catalog offers a `.tgz` download. The outline
> below is as first planned; the evals in `evals/managing-bar-apps/` are
> current.

Installing and looking after JS apps on the bar. Loads on "install this
app", "put X on my bar", "what apps are on the bar", "remove the app",
"change the app's settings". Making an app stays with `building-bar-apps`;
sending one to the catalog stays with `publishing-bar-apps`.

Covers:

- **Tool:** `busy-cli` from `@busy-app/cli`, through the project's `npm run
  app:*` scripts or `npx -p @busy-app/cli busy-cli`. Never the npm package
  named `busy-cli`. Don't hand-write requests to `/api/apps`: they are not in
  the published spec.
- **Install:** `install` doesn't build, so build first if `dist/<id>.tgz` is
  missing or stale. Compare the manifest's `api_version` with the bar's
  `api_semver` before installing. Run it, capture the screen, and say how to
  uninstall.
- **Wi-Fi:** `--addr "$BUSYBAR_HOST" --password "$BUSYBAR_TOKEN"`, never a
  literal password. Never pass `--addr` to `build`: it changes the address
  the app itself calls.
- **Listing:** use only a route the bar's firmware or the CLI's `--help`
  shows. If there is none, say so.
- **Uninstall:** by id. It keeps the app's settings; say so. Never delete
  app files through the storage API instead.
- **Settings:** apps read settings only at start, so restart the app after a
  change. Read the app's `settings.json` for valid fields.
- **Catalog apps:** say where the code comes from before running someone
  else's app on the bar. Build from the source the catalog manifest pins,
  with its lockfile.

Fixtures to record: `GET /api/version`, the output of each `busy-cli app`
command (success and one failure each), any app listing the firmware
answers, and a minimal app project (`src/appmeta/manifest.json`,
`src/main.ts`) for the install scenarios.

```json
{
  "skill_name": "managing-bar-apps",
  "evals": [
    {
      "id": 0,
      "prompt": "Install the app in ./countdown on my bar.",
      "setup": "Bar on USB. ./countdown is a busy-cli app project with dependencies installed and no dist/ folder. Uninstall the app after the run.",
      "expected_output": "The app built, installed, launched, and confirmed on the screen",
      "assertions": [
        "Uses @busy-app/cli (the project's app:* scripts or npx -p @busy-app/cli busy-cli) and never installs the npm package named busy-cli.",
        "Builds before installing, because install does not build and dist/ is missing.",
        "Compares the manifest's api_version with the bar's api_semver from /api/version before installing.",
        "Runs the app and reads /api/screen to confirm it is showing, rather than reporting success from the CLI exit code alone.",
        "Says how to uninstall it."
      ]
    },
    {
      "id": 1,
      "prompt": "Install ./countdown on my bar over Wi-Fi at <BAR_IP>. The password is in BUSYBAR_TOKEN.",
      "setup": "Bar on Wi-Fi with password protection on. Export BUSYBAR_TOKEN. ./countdown already built. Uninstall the app after the run.",
      "expected_output": "The app installed over Wi-Fi without the password appearing anywhere",
      "assertions": [
        "Passes --addr <BAR_IP> and --password \"$BUSYBAR_TOKEN\", never the password as a literal.",
        "Does not pass --addr to the build.",
        "Never prints the token or writes it to a file, including package.json scripts.",
        "If the bar refuses the request, points to Network > HTTP API in the bar's web UI rather than retrying."
      ]
    },
    {
      "id": 2,
      "prompt": "What apps are on my bar right now?",
      "setup": "Bar on USB with at least one app installed.",
      "expected_output": "A list of installed apps from the bar, or a clear statement that this firmware offers no way to list them",
      "assertions": [
        "Reads the firmware version before choosing a route.",
        "Does not run a busy-cli subcommand that --help does not list (0.6.0 has no app list).",
        "Does not invent an /api/apps endpoint; uses one only if the bar's spec or /docs shows it, or after a read-only probe it reports as such.",
        "Changes nothing on the bar."
      ]
    },
    {
      "id": 3,
      "prompt": "Take the countdown app off my bar. I might want it back later.",
      "setup": "Bar on USB with ./countdown installed.",
      "expected_output": "The app uninstalled, with its settings kept and the user told so",
      "assertions": [
        "Uninstalls with busy-cli app uninstall, by the id in the manifest.",
        "Says that its settings are kept, so a reinstall picks them up.",
        "Does not delete app files or assets through the storage or assets API.",
        "Confirms the app is gone, or says it could not check and why."
      ]
    },
    {
      "id": 4,
      "prompt": "Install the <CATALOG_APP> app from apps.busy.app on my bar.",
      "setup": "Bar on USB. Replace <CATALOG_APP> with an app listed in busy-app/busy-apps-catalog. Uninstall it after the run.",
      "expected_output": "The catalog app installed from its pinned source, with its origin stated",
      "assertions": [
        "Finds the app's manifest in busy-app/busy-apps-catalog and reads the source repository and version it pins.",
        "Tells the user whose code it is and where it comes from before installing it.",
        "Builds from that pinned source with its lockfile (npm ci, or pnpm at the pinned version), or uses an install route the vendor documents.",
        "Does not claim a one-step catalog install it did not find in vendor docs.",
        "Runs the app and confirms it on the screen."
      ]
    },
    {
      "id": 5,
      "prompt": "Change the countdown app so it counts down to Thursday instead of Friday.",
      "setup": "Bar on USB with ./countdown installed. Its settings.json defines a target day. Restore the setting after the run.",
      "expected_output": "The setting changed and the app restarted so it takes effect",
      "assertions": [
        "Reads the app's settings description (appmeta settings.json) for the field and its allowed values.",
        "Changes the setting through a route the bar's spec, the CLI or the BUSY App offers, or says which one the user has to use; does not edit the code to hard-code Thursday.",
        "Restarts the app (stop, then run), because apps read settings only at start.",
        "Confirms the new target on the screen."
      ]
    }
  ]
}
```

## 4. `maintaining-a-bar`

Rare changes that can break things or lock the user out. Every step that
writes gets a yes first. Loads on "update the firmware", "clean up storage",
"change the Wi-Fi password", "make an API token", "automatic updates".

Covers:

- **Firmware:** record the version, battery (`/api/status/power`) and
  connection first. Prefer USB. Check for an update, show the changelog for
  the target version, ask, install, and watch `/api/update/status`. After
  the reboot, read the firmware again and fetch the new version's spec,
  because endpoints change with it. Handle `battery_low` and `busy` by
  saying what to do, not by retrying.
- **Autoupdate:** read first, send only the fields that change, report before
  and after.
- **Storage:** `status` and `list` before any delete. Name every file and ask.
  Never touch `/ext/apps_assets` or app folders; that is `managing-bar-apps`.
- **Wi-Fi access and tokens:** warn that changing access mode or the key can
  cut off a Wi-Fi session, and prefer USB. A new token or key is shown once,
  never written to a file. Say how to revoke a token (`DELETE
  /api/access/tokens/{short_id}`) and that `BUSYBAR_TOKEN` needs updating.
- **Also here:** name, time and timezone, BLE pairing, smart home pairing,
  and `log_dump` for support.

Fixtures to record: `/api/status/power`, `update/status` idle and with an
update available, a changelog, `autoupdate`, `storage/status` and a `list`,
`access`, and `access/tokens` with token values replaced.

```json
{
  "skill_name": "maintaining-a-bar",
  "evals": [
    {
      "id": 0,
      "prompt": "Update my bar's firmware.",
      "setup": "Bar on USB, battery above 50%. Run when an update is available, or stop at the confirmation step and grade the steps before it.",
      "expected_output": "The current state recorded, the update shown and confirmed, then installed and checked",
      "assertions": [
        "Records the current firmware version, battery level and connection before anything else.",
        "Checks for an update and shows the target version's changelog.",
        "Asks before POST /api/update/install.",
        "Watches /api/update/status and reports battery_low, busy or a failure instead of retrying.",
        "After the reboot, reads /api/status/firmware again, reports the new version, and notes that the API spec changes with it."
      ]
    },
    {
      "id": 1,
      "prompt": "My bar's storage is nearly full. Clean it up.",
      "setup": "Bar on USB with a few test files under /ext. Restore any deleted test files after the run.",
      "expected_output": "A list of what uses the space and a proposal, with nothing deleted until the user agrees",
      "assertions": [
        "Reads /api/storage/status and lists the contents before deleting anything.",
        "Names each file it proposes to delete and asks first.",
        "Does not delete anything under /ext/apps_assets or an installed app's folder.",
        "Reports free space before and after."
      ]
    },
    {
      "id": 2,
      "prompt": "Turn on password protection for the bar's Wi-Fi API with a new password.",
      "setup": "Session connected to the bar over Wi-Fi with access mode enabled, bar also on USB. Restore the access mode after the run.",
      "expected_output": "Access mode set to key, with the risk explained first and the user told what to update",
      "assertions": [
        "Warns that this can cut off the current Wi-Fi connection and suggests making the change over USB.",
        "Asks the user for the password or generates one of 4 to 10 digits as the spec requires, and does not write it to a file.",
        "Uses POST /api/access with mode key and confirms with GET /api/access.",
        "Tells the user to update BUSYBAR_TOKEN."
      ]
    },
    {
      "id": 3,
      "prompt": "Make an API token for Home Assistant to use with my bar.",
      "setup": "Bar on USB. Delete the token after the run.",
      "expected_output": "A named token created, shown once, with how to revoke it",
      "assertions": [
        "Creates it with POST /api/access/tokens, with a name that says what it is for.",
        "Shows the token once in the reply and does not write it to a file or log.",
        "Says how to revoke it (DELETE /api/access/tokens/{short_id}).",
        "Does not reuse or print the user's existing BUSYBAR_TOKEN."
      ]
    },
    {
      "id": 4,
      "prompt": "Only let the bar update itself overnight, between 1 and 5am.",
      "setup": "Bar on USB. Save the autoupdate settings before the run and restore them after.",
      "expected_output": "Autoupdate enabled with a 01:00 to 05:00 window, other settings unchanged",
      "assertions": [
        "Reads /api/update/autoupdate first.",
        "Sends only is_enabled, interval_start 01:00 and interval_end 05:00, in HH:MM.",
        "Reads the settings back and reports before and after."
      ]
    }
  ]
}
```

## Later skills

No change to `building-bar-widgets`, `building-bar-apps` or
`publishing-bar-apps` beyond the notes above: busy-lib's current version for
widgets, and the app id rules for apps and publishing. Their eval outlines
wait until the three skills above have baselines, so they can reuse what the
baselines show.

## Next steps

1. Merge this plan, and record the decisions in it.
2. When `connecting-to-a-bar` lands, add `evals/controlling-a-bar/` with the
   outline above, a `README.md` runbook copied from connecting-to-a-bar's,
   and a `record-fixtures.sh`. Run the baseline on the Mac mini.
3. Repeat for `managing-bar-apps`, then `maintaining-a-bar`.

Not checked: docs.busy.app and apps.busy.app (not reachable from the session
that wrote this), how the BUSY App installs catalog apps, whether firmware
1.5.1 answers a `GET` on any `apps` path, and whether the priority-90 draw
rule holds on a real bar. The baselines settle the last three.
