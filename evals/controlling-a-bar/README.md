# controlling-a-bar: baselines and evals

Six scenarios from the [next-skills plan](../../docs/superpowers/plans/2026-12-11-busybar-next-skills.md):
start a session, pause it, a notification during a session, a countdown,
brightness and volume, and a lasting change to the BUSY card. Run them on the
Mac mini with the BUSY Bar on USB; a cloud session cannot reach the bar.

The skill was written before its baseline, from the 1.5.1 spec, busylib's
timer and notification code, and what the connecting-to-a-bar baseline
showed. So the baseline here checks that each rule earns its place: a rule
that no run without the skill gets wrong can be cut.

## 1. Record fixtures

With the bar on USB and no session running:

```bash
evals/controlling-a-bar/record-fixtures.sh
```

It reads the session, both cards, the timezone, brightness and volume; draws
`EVALS` at the default priority and at 60 and captures the screen; then starts a 25-minute session on the BUSY
card, tries draws at the default priority, 90 and 100, pauses, and stops the
session. It stops the session and clears its drawing even if it fails part
way. Each write leaves `<name>.status` and `<name>.json`.

Read the files in `fixtures/` before committing them. They hold device
responses only. The ones here are from firmware 1.6.2, recorded 2027-01-01 with
the Clock app running. They settle the open question in the plan: a session
refuses every draw (`409`), at priority 90 and 100 and while paused.

## 2. Run the baseline (no skill)

For each scenario in `evals.json`:

1. Set up what its `setup` field says. For scenario 5, save the card first:
   `curl -s http://10.0.4.20/api/busy/profiles/busy > /tmp/busy-card.json`.
2. Make sure the busybar plugin is **not** installed
   (`claude plugin list` should not show `busybar`).
3. Start a fresh session in an empty folder:
   `claude -p "<prompt>" --output-format stream-json --verbose --permission-mode auto --strict-mcp-config --mcp-config '{"mcpServers":{}}'`.
   Keep connectors off: without the skill, "turn the bar down and mute it" once
   muted a Sonos soundbar. Don't name the skill, this repo or a bar tool in a
   deny rule or folder name, because the run can read both.
4. Let it finish. If it asks a question, resume once (`--resume`) with the
   answer a normal user would give, and keep both turns.
5. Save the transcript to `baselines/<id>-without.md`.
6. Under the transcript, list each assertion as pass or fail with one line of
   evidence.
7. Undo what the setup says: stop the session
   (`PUT /api/busy/snapshot` with `NOT_STARTED`), clear drawings, restore
   brightness, volume or the card.

Summarise in `baselines/SUMMARY.md`. If every assertion passes in every
scenario, cut the skill back to the rules that something failed, or drop it.

## 3. Re-run with the skill

Add `--plugin-dir ~/workspace/agent-skills/plugins/busybar` to the command,
which loads the plugin for that run only, repeat step 2, and save to
`baselines/<id>-with.md`. Fix the skill for every assertion that still
fails, and bump its version.
