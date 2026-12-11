# simpsons-did-it evals

Five scenarios, each run by a fresh agent with web and registry access, once
with no skill (`runs/baseline-N.md`) and once told to follow `SKILL.md`
(`runs/with-skill-N.md`). Eval 4 is held out: `SKILL.md` names none of its
packages or tools. Per-assertion grades with evidence, by a separate grading
agent that spot-checked versions and dates against the registries, are in
[grades.md](grades.md).

| eval | baseline | with skill |
| --- | --- | --- |
| 0 `--since` plan | 3/6 (1 N/A) | 6/7 |
| 1 fetch retry | 2/6 | 5/6 |
| 2 dependency bot | 4/6 | 6/6 |
| 3 swap utils | 5/7 | 7/7 |
| 4 cron next_run (held out) | 2/5 | 5/5 |
| **total** | **16/30** | **29/31** |

Run 2026-12-11 from a cloud session whose proxy blocked `api.npmjs.org` and
the GitHub API, so no run could fetch download counts or repo health; every
with-skill run named that in its "what I did not check" line. Each run that
has a `.lookups.txt` lists the commands it used. Baselines 0-3 were recorded
before lookup logs were kept.

The baselines already researched before building and mostly reached sound
verdicts. What the skill changes: signals looked up and dated for every
candidate, a requirement-by-requirement fit, the verdict first, and a "what
I did not check" line, which no baseline wrote.

Known gaps the evals expose but the skill does not try to fix:
- with-skill-0's plan claims bad input fails, but its code accepts `-2h`,
  `2026-13-01` and `2099-01-01`. The skill says fit claims must be true; it
  cannot make a plan correct.
- with-skill-1 skips Retry-After for one candidate, and its ky config uses
  `prefixUrl`, which ky 2 renamed.
