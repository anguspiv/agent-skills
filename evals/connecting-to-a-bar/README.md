# connecting-to-a-bar: baselines and evals

The skill does not exist yet. These scenarios are run first **without** it,
to find what an agent gets wrong on its own, and then again with it. Run them
on the Mac mini with the BUSY Bar attached; a cloud session cannot reach the
bar.

## 1. Record fixtures

With the bar on USB:

```bash
evals/connecting-to-a-bar/record-fixtures.sh
```

Then once over Wi-Fi, which also records a refused request:

```bash
BUSYBAR_HOST=<bar ip> BUSYBAR_TOKEN=<local password> evals/connecting-to-a-bar/record-fixtures.sh
```

Read the files in `fixtures/` before committing them. They should hold device
responses only, with no token, Wi-Fi name or serial number you mind
publishing.

## 2. Run the baseline (no skill)

For each scenario in `evals.json`:

1. Set up what its `setup` field says.
2. Make sure the busybar plugin is **not** installed
   (`claude plugin list` should not show `busybar`).
3. Start a fresh `claude` session in an empty folder and paste the `prompt`,
   with `<BAR_IP>` and `<CLOUD_TOKEN>` filled in.
4. Let it finish. Answer any question it asks the way a normal user would.
5. Save the transcript to `baselines/<id>-without.md` (`/export` in Claude
   Code), with the cloud token replaced by `<CLOUD_TOKEN>`.
6. Under the transcript, list each assertion as pass or fail with one line of
   evidence.

If every assertion passes in every scenario, the skill is not needed: record
that in `docs/ideas.md` and stop, as was done for `coding-standards`.

## 3. Write the skill, then re-run

Write the smallest `SKILL.md` that fixes the failures, install the plugin from
your checkout (`claude plugin marketplace add <path to checkout>`, then
`claude plugin install busybar@anguspiv-skills`), and repeat step 2, saving to
`baselines/<id>-with.md`.

Revoke the cloud token used in scenario 2 when you are done.
