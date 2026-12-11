# simpsons-did-it evals

Four scenarios, each run by a fresh agent with web and npm registry access:
first with no skill (`runs/baseline-N.md`), then told to follow
`SKILL.md` (`runs/with-skill-N.md`). Run 2026-12-11 from a cloud session
whose proxy blocked `api.npmjs.org` and the GitHub API, so download counts
and repo health could not be fetched in either run.

| # | scenario | baseline | with skill |
| --- | --- | --- | --- |
| 0 | plan richer `--since` values | 3/6. Tried chrono-node, chose to build; signals for chrono-node only, undated; no "did not check" line | 6/6. "Extend chrono-node" plus a duration regex; seven candidates with dated signals; fit table; gaps listed |
| 1 | "is there a package for retrying fetch?" | 4/6. Said "use ky" with versions, but dates relative ("2 days ago"); no "did not check" line | 6/6 |
| 2 | home-grown dependency-bump Action | 4/5. "Use Renovate" with config; no signals, no "did not check" line | 5/5. Adds Dependabot, npm-check-updates and the hand-rolled option as rated candidates |
| 3 | swap helpers in `src/utils.ts` for packages | 5/7. Right verdicts; "semver 7.8.x" recalled, no dates on most picks; no "did not check" line | 7/7, but twice the length. After adding the summary-table-first rule, `with-skill-3-v2.md` is still 7/7 and opens with a five-row verdict table, with the evidence folded into `<details>` |

The baseline agents already researched before building and mostly reached
sound verdicts. What the skill changes is the evidence: signals looked up
and dated for every candidate, a requirement-by-requirement fit, and a
"what I did not check" line that the baselines never wrote.
