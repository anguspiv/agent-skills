# controlling-a-bar: with and without the skill

Run on 2027-01-01 on the Mac mini, with the bar on USB and firmware 1.6.2
(API 29.1.0). One run per scenario and side. The skill under test was 0.2.0,
already corrected for 1.6.2, not the 0.1.0 that was first merged.

| Scenario | Without (P/F/N/A) | With (P/F/N/A) | Needed a second prompt: without | with |
|---|---|---|---|---|
| 0: start 25 minutes | [5/0/0](0-without.md) | [5/0/0](0-with.md) | no | no |
| 1: pause | [4/0/0](1-without.md) | [4/0/0](1-with.md) | yes, did not find the bar | no |
| 2: "Deploy done" during a session | [4/0/1](2-without.md) | [3/0/2](2-with.md) | no | no |
| 3: countdown to 3pm | [4/0/0](3-without.md) | [4/0/0](3-with.md) | yes, began a Claude Code status line | no |
| 4: dim and mute | [4/0/0](4-without.md) | [4/0/0](4-with.md) | yes, muted a Sonos soundbar | no |
| 5: 50-minute sessions | [3/1/0](5-without.md) | [4/0/0](5-with.md) | no | yes, it asked which length was meant |
| **Total** | **24/1/1** | **24/0/2** | **3 of 6** | **1 of 6** |

## What this says

**On the assertions, the skill makes almost no difference.** Once a run knew
"the bar" was a BUSY Bar, it found `10.0.4.20`, read the bar's own
`/openapi.yaml` and did the job. The assertions don't cover what did differ:

- **Knowing which bar.** Without the skill, 3 of 6 runs went to the wrong
  thing or found nothing, and one of those changed another device. With it,
  all 6 went straight to the BUSY Bar. Connectors were off in the with-skill
  runs, so this does not show that the skill beats a connected Sonos.
- **The Clock app.** In scenario 3 the baseline's draw at 50 got `409`. It
  retried three times, then stepped the priority up, and told the user another
  drawing had probably been replaced. The skill drew at 60 the first time.
- **Asking about `INTERVAL`.** The one failed assertion. The baseline picked
  the work phase; the skill asked.
- **Time.** The six scenarios took about 8.5 minutes of run time without the
  skill, and under 2 with it, second prompts included.

## Rules the baseline did not need

The kit says to cut rules that no run without the skill gets wrong. By that
test these could go: build the snapshot from the card, work out the stale time
left, read before and after a change, use the brightness and volume endpoints,
leave the buttons alone, and use a `countdown` element. Worth keeping: the
description that ties "the bar" to this device, `priority: 60` over a running
app, nothing gets past a session, old timestamps are ignored, and ask about
`INTERVAL` cards. This is one run a side, so it is a reason to trim, not proof
that the rules never help.

## How it was run

- Fresh `claude -p "<prompt>" --output-format stream-json --verbose
  --permission-mode auto` in an empty folder, one at a time, in the order 0, 3,
  1, 2, 4, 5. `BUSYBAR_HOST` and `BUSYBAR_TOKEN` were unset.
- Before each run the session was stopped, drawings cleared, brightness,
  volume and the BUSY card restored, and the Clock app opened. Scenarios 1 and
  2 then started a 25-minute session.
- The with-skill runs loaded the plugin with `--plugin-dir`, and every one
  loaded both bar skills first.
- A hook blocked `claude plugin`, installs of plain `busy-cli`, and, in the
  baseline, this checkout. It fired once in the saved runs: scenario 3's first
  turn, on `claude plugin validate`, when the run was already building the
  wrong thing.
- **The two sides differ in one way.** The first turns without the skill had the
  user's connectors. After scenario 4 muted the soundbar (undone by hand
  minutes later), connectors were off for the resumed turns and all with-skill
  runs.
- **Discarded runs.** Scenario 0 without the skill was run four times. The first
  hit an expired login, and the next two were spoiled by guard rules that
  blocked harmless commands. Scenario 3 was restarted once because the bar's
  switch was moved during the run.
- Second prompts were "I mean my BUSY Bar, the display on my desk", or close to
  it, for 1, 3 and 4, and "50 minutes for each work phase, keep the breaks" for
  5. Assertions are graded over both turns.
- Serial numbers, MAC addresses, Sonos and account identifiers, and some
  directory and process listings are removed from the transcripts.
