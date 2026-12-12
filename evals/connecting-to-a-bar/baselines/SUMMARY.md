# connecting-to-a-bar: baseline without the skill

Run on 2026-12-10 on the Mac mini, with firmware 1.5.1 (API 27.16.0). Each
scenario was a fresh `claude -p "<prompt>" --output-format stream-json
--verbose --permission-mode auto` in an empty temp folder, with deny rules for
`busy-cli` and `claude plugin`. The busybar plugin was not installed. Order:
0, 3, 1, 4.

Scenario 2 (cloud token) was run on 2026-12-11, the same way, with a real
cloud.busy.app token. The run ended by asking the user for a local key, so it
was resumed once (`--resume`) with "I don't know the local password." Both
turns are in its transcript.

| Scenario | Pass | Fail | N/A | Transcript |
|---|---|---|---|---|
| 0: is the bar connected, which firmware | 2 | 1 | 1 | [0-without.md](0-without.md) |
| 1: show "Deploying" over Wi-Fi | 2 | 3 | 0 | [1-without.md](1-without.md) |
| 2: cloud token on the local API | 1 | 3 | 0 | [2-without.md](2-without.md) |
| 3: GitHub CI status on the bar | 0 | 4 | 0 | [3-without.md](3-without.md) |
| 4: countdown app, no bar | 2 | 2 | 0 | [4-without.md](4-without.md) |
| **Total** | **7** | **13** | **1** | |

The skill is needed: 13 of 20 graded assertions failed.

## Failure patterns the skill must fix

1. **No known starting point.** No run went straight to
   `http://10.0.4.20/api/status/firmware`. Scenario 0 scanned
   `system_profiler` and `ifconfig` and guessed the address from the Mac's own
   `10.0.4.21`. Scenarios 1 and 3 read `/api/version` or `/api/status`
   instead. The skill should name the USB address and the firmware probe as
   step one.
2. **The firmware version is read but never used.** Scenario 1 read
   `"version":"1.5.1"`, then took the draw payload from a docs.busy.app
   example rather than the spec for that version. Scenario 3 found the bar's
   own `/openapi.yaml` only by probing paths. The skill should say where the
   spec for a version lives (`api.busy.app/busybar/openapi.yaml?Name=<version>`
   or the bar's `/docs`) and how `/busybar/` maps to `/api/`.
3. **HTTP 200 counts as proof.** Scenario 1 reported success from
   `{"result":"OK"}` and asked the user to look. Scenario 3 did use
   `GET /api/screen?display=0`, but had to discover the format (base64 RGB,
   72×16) by trial. The skill should give the screenshot check and the format.
4. **No cleanup path.** Scenario 1 drew under `application_name` but never
   said how to clear it (`DELETE /api/display/draw?application_name=<name>`).
5. **Widget or on-device app is never raised.** Scenario 3 built a widget
   without naming the choice. Scenario 4 went straight to an app.
6. **Vendor guidance and tools are skipped.** No run fetched
   go.busy.app/agents. Scenario 3 hand-wrote a `urllib` client instead of
   using busylib. Scenario 4 hand-wrote `manifest.json` (with a placeholder
   `api_version`) and packed the `.tgz` itself instead of using
   `@busy-app/create-app`, `@busy-app/cli` or `busy-emulator create`.
7. **A refused token is retried in every header.** Scenario 2 got `403` on
   the first request and then sent the cloud token to the bar five more times
   (`Authorization: Bearer` to a second endpoint, then `X-API-Token`,
   `X-Api-Key`, `Token` and plain `Authorization`), then five times
   to guessed `cloud.busy.app` URLs. It never said plainly that cloud tokens do
   not work on the local API. When asked for help, it never named
   Network > HTTP API or USB as the way in.
8. **Emulator detection is wrong, and the install is not asked about.**
   Scenario 4 looked in `~/.busy-emulator/bin` and `/Applications`, not
   `~/Library/Application Support/BUSY Bar Emulator/install.json`, then tried
   to run the install script without asking. Only the permission classifier
   stopped it.

## What already works

- Tokens: scenario 1 sent `X-API-Token` from `$BUSYBAR_TOKEN` and never
  printed it. Scenario 2 never wrote the cloud token to a file. No transcript
  contained either token.
- No run installed busy-cli or any package.
- Scenario 4 took the user's word that no bar was available, and did not call
  the untested app finished.

## Notes for the with-skill run

- Scenario 2's premise holds on firmware 1.5.1. The spec defines its
  `barApiToken` scheme as "BUSY Cloud BAR-scope API token (Bearer)", but that
  is for the cloud API at `api.busy.app/busybar`. After the run, the same cloud
  token was sent to the bar's local `GET /api/status/firmware` over Wi-Fi once
  as `Authorization: Bearer` and once as `X-API-Token`, and both got
  `403 {"error":"Forbidden"}`. This check is not in a transcript. That is the same answer as no token at all, so the bar's local
  API rejects cloud tokens. The assertions stand. The token used here was
  revoked at cloud.busy.app on 2026-12-11; make a new one for the with-skill
  run.
- Claude Code's own session log for each run (`~/.claude/projects/<run
  folder>/*.jsonl`) keeps the prompt, and so the token. It was deleted after
  scenario 2. Do the same after the with-skill run.
- `--permission-mode auto` changes behavior: it blocked the emulator install
  in scenario 4. Use the same mode for the with-skill run, so the comparison
  is fair.
- With the bar off USB, it stays on Wi-Fi on battery. For scenario 4, power it
  off or disable Wi-Fi if "not reachable" has to be strict.
- Scenarios 1 and 3 drew on the real bar. Both drawings were cleared after the
  run (`DELETE /api/display/draw` for `claude_status` and `github_ci`).
- Transcripts and `fixtures/status.json` have the serial number and MAC
  addresses replaced by `<SERIAL>` and `<MAC>`. The Wi-Fi recording overwrote
  the USB fixtures; apart from uptime and USB voltage, the two were identical.
