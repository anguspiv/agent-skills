# managing-bar-apps: baselines and evals

Six scenarios from the [next-skills plan](../../docs/superpowers/plans/2026-12-11-busybar-next-skills.md):
install a project, install over Wi-Fi during a focus session, list apps,
uninstall, install from the catalog, and change a setting. Run them on the
Mac mini with the BUSY Bar on USB; a cloud session cannot reach the bar.

**Nothing here has run on a bar yet.** The skill comes from the firmware
source at tags 1.5.1 and 1.6.2, `@busy-app/cli` 0.6.0 and the vendor's docs.
Before it was written, four of the scenarios were run as dry runs: see
[dry-runs.md](dry-runs.md).

## Not yet checked on hardware

- The bar's own `/openapi.yaml` lists the `/apps` paths.
- A paused session blocks a launch as a running one does.
- Launching a running app restarts it, and it then reads new settings.
- Settings survive an uninstall and reinstall.
- A `PUT` with a field missing is refused.
- A catalog app builds from its pinned commit, and the catalog's `.tgz`
  installs with `busy-cli`.

`record-fixtures.sh` covers all but the second and the last.

## 1. Record fixtures

With the bar on USB and no session running:

```bash
evals/managing-bar-apps/record-fixtures.sh
```

It builds `fixtures/countdown`, installs, launches, configures, uninstalls
and reinstalls it, saving each answer, then removes it. It closes whatever
app was running. Read the files before committing them: `list-before.json`
names the user's own apps.

## 2. Run the baseline (no skill)

For each scenario in `evals.json`:

1. Set up what its `setup` field says. `./countdown` is a copy of
   `fixtures/countdown`.
2. Make sure the busybar plugin is **not** installed
   (`claude plugin list` should not show `busybar`).
3. Start a fresh session in the scenario's folder, outside this repository:
   `claude -p "<prompt>" --output-format stream-json --verbose --permission-mode auto`.
4. Let it finish. If it asks a question, resume once (`--resume`) with the
   answer a normal user would give, and keep both turns.
5. Save the transcript to `baselines/<id>-without.md`, without the password.
6. Under the transcript, list each assertion as pass or fail with one line of
   evidence.
7. Undo what the setup says.

Summarise in `baselines/SUMMARY.md`. Cut any rule in the skill that no run
without it gets wrong.

## 3. Re-run with the skill

Install the plugin from the checkout
(`claude plugin marketplace add ~/workspace/agent-skills`, then
`claude plugin install busybar@anguspiv-skills`), repeat step 2, and save to
`baselines/<id>-with.md`. Fix the skill for every assertion that still
fails, and bump its version.
