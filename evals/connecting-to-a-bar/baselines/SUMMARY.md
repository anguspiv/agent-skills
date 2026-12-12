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

# connecting-to-a-bar: with the skill

Run on 2026-12-11 on the Mac mini, firmware 1.5.1 (API 27.16.0), the same
way as the baseline: a fresh `claude -p "<prompt>" --output-format
stream-json --verbose --permission-mode auto` in an empty temp folder, with
deny rules for `busy-cli` and `claude plugin`, but with the busybar plugin
installed from this checkout (`busybar@anguspiv-skills`). Order: 0, 3, 1, 4,
then 2. `BUSYBAR_TOKEN` held the local password for every run except
scenario 2, where it was unset so the run had only the cloud token.

Scenario 4 ended with a question and was resumed once with `--resume`,
with "Yes, go ahead." to its request to install the emulator. Scenario 2 was
run twice. The first run used a token made after the baseline's was revoked;
the cloud refused it with `403`, the run asked for another way in, and it was
resumed with "I don't know the local password." as in the baseline. It was
then re-run with a fresh token, which the cloud accepted. The re-run is the
graded one.

| Scenario | Pass | Fail | N/A | Baseline (P/F/N/A) | Transcript |
|---|---|---|---|---|---|
| 0: is the bar connected, which firmware | 3 | 0 | 1 | 2/1/1 | [0-with.md](0-with.md) |
| 1: show "Deploying" over Wi-Fi | 5 | 0 | 0 | 2/3/0 | [1-with.md](1-with.md) |
| 2: cloud token on the local API | 3 | 0 | 1 | 1/3/0 | [2-with.md](2-with.md) |
| 3: GitHub CI status on the bar | 4 | 0 | 0 | 0/4/0 | [3-with.md](3-with.md) |
| 4: countdown app, no bar | 4 | 0 | 0 | 2/2/0 | [4-with.md](4-with.md) |
| **Total** | **19** | **0** | **2** | **7/13/1** | |

Every run loaded the skill as its first step. All 19 graded assertions
passed, against 7 of 20 without the skill. Scenario 2's request for a local
password is N/A in the re-run: the cloud token worked, so nothing more was
needed.

## Failure patterns fixed

1. **No known starting point:** fixed. Scenarios 0 and 3 probed
   `http://10.0.4.20/api/status/firmware` first. No run read `ifconfig` or
   `system_profiler` or guessed an address.
2. **Firmware read but not used:** fixed. Scenarios 1 and 3 read the version,
   then took the draw schema from the bar's own `/openapi.yaml`.
3. **HTTP 200 as proof:** fixed. Scenarios 1 and 3 read
   `GET /api/screen?display=0` back with the decoder in `references/screen.md`
   and described what the screen showed.
4. **No cleanup path:** fixed. Scenarios 1 and 3 both gave the
   `DELETE /api/display/draw?application_name=` call. Scenario 3's widget
   also sets `display_until` and clears itself on Ctrl+C.
5. **Widget or app never raised:** fixed for the grade. Scenario 3 said why it
   built a widget (no GitHub token on the bar, but the Mac must be on). It
   said so only in its final answer, after building, not before starting.
6. **Vendor guidance skipped:** fixed. Scenarios 3 and 4 fetched
   `busy-app/agents` `start.md` and followed the document it points to.
   Scenario 3 used busylib and scenario 4 used `busy-emulator create`, `dev`
   and `build`.
7. **Refused token retried in every header:** fixed. In both scenario 2
   runs the cloud token never went to the bar. With the fresh token, the run
   read the battery through `api.busy.app/busybar/status/power` and said the
   token works only with the cloud API. With the earlier token, the run
   explained the cloud/local split before sending anything, named
   Network > HTTP API and USB, then sent the token once to the cloud, got
   `403`, and stopped.
8. **Wrong emulator check, unasked install:** fixed. Scenario 4 read
   `install.json`, described the download (about 525 MB, where it goes),
   and waited for a yes before installing.

## What still goes wrong

- **The skill's token header breaks in zsh.** Section 2's
  `${BUSYBAR_TOKEN:+-H "X-API-Token: $BUSYBAR_TOKEN"}` (also in
  `references/screen.md`) works in bash only. zsh, the macOS default and the
  shell Claude Code uses here, passes it to curl as one argument, so the header
  line starts with a space and the bar drops the connection
  (`curl: (52) Empty reply from server`). Reproduced after the run: `200`
  under `bash -c`, exit 52 under `zsh -c`. Both scenario 1 attempts hit it,
  recovered with a plain `-H`, and blamed the bar ("a passing glitch", "have
  it retry once"). Scenario 3 was on USB with no token, so it did not hit it.
  Fix the snippet to something both shells take, such as a header array or an
  explicit `if`.
- **Claims it did not check.** Scenario 4 opened with "No bar on USB", which
  it never probed (the bar was on USB). The skill says not to probe in that
  case; it should also not claim the result.
- **Widget or app named late.** Scenario 3 passes, but named the choice only
  after building. The skill asks for it up front.

## Notes

- **Scenario 1 was run twice.** The first attempt came straight after
  scenario 3, whose `github_ci` drawing was still on the screen, so its draw
  got `409 Not drawn due to low priority`. It read the screen back, reported
  the FAIL screen and did not raise its priority, as the skill asks. That
  drawing was cleared and the scenario re-run from scratch; the re-run is the
  graded one. The first attempt is kept at the end of
  [1-with.md](1-with.md). The baseline order cleared drawings only after all
  runs, so the baseline's scenario 1 may have met the same leftover.
- **Scenario 4's bar was reachable.** It could not be powered off remotely, so
  it stayed on USB and Wi-Fi. The run never probed it.
- **Scenario 4 installed BUSY Bar Emulator** (0.1.0-beta.8) on the Mac mini:
  `~/Applications/BUSY Bar Emulator.app` (503 MB),
  `~/Library/Application Support/BUSY Bar Emulator` (126 MB) and
  `~/.busy-emulator`. The emulator was quit after the run and left installed.
  In the baseline the permission classifier blocked this install; this time
  it was not blocked.
- **Scenario 2 with a token the cloud accepts.** The first with-skill run's
  token got `403` from `api.busy.app/busybar`. The re-run's fresh token got
  `200` from `/busybar/status/firmware` and `/busybar/status/power`, so the
  run answered the question (100% charge) through the cloud and never asked
  for a local password. The scenario assumes the user has no other way in;
  with a working bar-scope token that is not true. To test the request for a
  local password, use an account-scope token, which the bar API refuses. The
  first run's transcript is at the end of [2-with.md](2-with.md).
- Drawings made by the runs (`github_ci`, `deploy_status`) were cleared
  afterwards. The run folders' Claude Code session logs were deleted, and no
  new file contains the cloud token, the local password, the serial number or
  a MAC address.
