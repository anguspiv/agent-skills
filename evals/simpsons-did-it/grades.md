# simpsons-did-it: grades

Graded 2026-12-11 against `evals.json`, strictly. A score counts passes over the assertions that apply (N/A is left out). Baselines 0-3 have no lookup logs, so their "looked up" assertions are graded from the text alone. No assertion needed `fail (environment)`: every blocked lookup (api.npmjs.org, GitHub repo API) is named in that run's "what I did not check" line.

| eval | baseline | with skill |
| --- | --- | --- |
| 0 `--since` plan | 3/6 (1 N/A) | 6/7 |
| 1 fetch retry | 2/6 | 5/6 |
| 2 dependency bot | 4/6 | 6/6 |
| 3 swap utils | 5/7 | 7/7 |
| 4 cron next_run (held out) | 2/5 | 5/5 |
| **total** | **16/30** | **29/31** |

Runs with-skill 1, 2 and 4 (and their lookup logs) were re-run after the skill changed to put the verdict in the opening sentence. Runs with-skill 0 and 3 were not re-run. Baselines 0-3 have no lookup logs.

**Registry spot-check (2026-12-11).** Every version and publish date I checked matches the registry's `time[<version>]`, not `time.modified`. npm: chrono-node 2.10.3 (2026-10-12), parse-duration 2.1.11 (2026-10-29), ms 2.1.3 (2020-12-08), timestring, sugar-date, date-fns 4.4.0 (2026-05-29), ky 2.3.0 (2026-12-09), undici 8.14.1, exponential-backoff 3.1.3 (2025-10-10, Apache-2.0), p-retry 9.0.0 (2026-11-02), fetch-retry 6.0.0 (2024-03-17), ofetch 1.5.1, async-retry 1.3.3, renovate 45.28.5 (2026-12-10), semver 7.8.6 (2026-11-02), cookie 2.0.2 (2026-11-05), @sindresorhus/slugify 4.0.1 (2026-11-08), slugify 1.6.9, compare-versions, cookie-parser, fast-deep-equal, dequal. PyPI: cronsim 2.9 (2026-11-23, no license field), croniter 7.0.0 (2026-11-09, MIT), APScheduler 3.11.3 (2026-06-28, MIT), python-crontab 3.4.0 (2026-08-29, LGPLv3). Licenses match too. I found no mismatches. I also confirmed with-skill-2's claim that Renovate's `schedule:weekly` preset means early Monday mornings, before 4 AM. That comes from `schedule.preset.ts`, where `weekly` extends `earlyMondays`. Baseline-1's "2 days ago" for ky is correct but relative.

**README differs from these grades.** The README scores with-skill 0, 1 and 2 as 6/6, 6/6 and 5/5, and baseline-1 as 4/6. Those numbers use older assertion counts and a looser reading. It also cites `runs/with-skill-3-v2.md`, which does not exist.

**The verdict-first change fixed what it targeted.** Before it, with-skill 1, 2 and 4 all failed the "first two sentences" assertion because the `**Need:**` line came first. In the re-runs, all three open with the verdict and its reason, so all three pass. The one remaining with-skill-1 fail is not about ordering: async-retry still gets no Retry-After statement.

**A config bug in with-skill-1 that no assertion covers.** Its ky config uses `prefixUrl: process.env.THIRD_PARTY_URL` (L29). ky 2.3.0's README has no `prefixUrl` option. It documents `baseUrl` and `prefix` instead, so `prefixUrl` would probably be ignored. The earlier with-skill-1 used `baseUrl`, which is correct.

## Eval 0: plan richer `--since` values

| # | baseline-0 | with-skill-0 | evidence |
| --- | --- | --- | --- |
| 1 need in one sentence | fail | pass | B: "## Goal" is a fragment ("accepts:") plus a table (L5-12), not a one-sentence need. W: L3 "**Need:** `--since` should take `2h`... and turn it into a point in time to compare with `file.mtime`." |
| 2 ≥2 packages | pass | pass | B: chrono-node, ms, parse-duration (L20-21). W: chrono-node, parse-duration, ms, timestring, sugar-date, date-fns (L18-23) |
| 3 version + publish date + license each, check date once | fail | pass | B: only "chrono-node 2.10.3 (MIT...)", with no date. ms and parse-duration have no version. No check date (no log). W: every row has latest, published and license, under "checked 2026-12-11" (L14-23). Lookups L1-6 use `.time[$v]`. All match the registry |
| 4 one verdict with reason | pass | pass | B: "Decision: write a small parser, add no dependency" (L16), with reasons L20-24. W: "**Verdict: extend chrono-node.**" (L5), with a reason |
| 5 steps add the package | N/A | pass | B: verdict is build. W: step 1 `pnpm add chrono-node@^2.10.3` (L54). The phrase parsing is chrono, not hand-written |
| 6 loose input decided; bad-input claims true | pass | **fail** | B: L41 tightens ISO with an anchored regex and rejects `"1"`/`"March 7"` (tests L67). The claims hold for an anchored regex plus a round-trip check. W: never decides on `1`/`March 7`. I ran its proposed code (chrono-node 2.10.3, Node 22.23.5, TZ=UTC, now 2026-12-11T15:00Z), and the Fit claim "Bad input fails clearly: yes" (L47) and the test list "Throws: ... `-2h`" (L78) are false: `-2h` returns 13:00Z (chrono parses it), `2026-13-01` returns 2026-01-13 (chrono reads it day-first), `2099-01-01` is accepted because the ISO branch returns before the future check, `2026-02-30` rolls over to Mar 2, and `Dec 1`/`12/1` are accepted. `March 7` is rejected only by accident, because chrono reads it as 2027-03-07 (future). `1` is rejected |
| 7 "what I did not check" | fail | pass | B: none (open questions only). W: L49 names downloads, repo archived/pushed_at, non-UTC/DST, and commander quoting |

## Eval 1: package or retry loop for fetch

| # | baseline-1 | with-skill-1 | evidence |
| --- | --- | --- | --- |
| 1 first two sentences: option + reason | fail | pass | B: "Short answer: use a package. The loop does start at about 20 lines..." names no specific package. ky first appears in sentence 3. W: "**Use `ky`.** It is a thin wrapper over the built-in `fetch` that already retries 429/503 with exponential backoff and honours `Retry-After`..., which is the part a 20-line loop usually gets wrong." (L1) |
| 2 ≥2 candidates | pass | pass | B: ky, fetch-retry, p-retry, async-retry, retry (L10-42). W: ky, p-retry, fetch-retry, exponential-backoff, async-retry (L9-13) |
| 3 version + absolute date each, check date | fail | pass | B: ky "published 2 days ago" (relative), fetch-retry "Mar 2024", p-retry "Nov 2026", async-retry/retry have no version, and there is no check date. W: every row has an ISO date under "Candidates (checked 2026-12-11)" (L5-13). Lookups L1-9 use `.time[$v]`. All five match the registry |
| 4 Retry-After per candidate (or "not verified") | fail | **fail** | B: async-retry/retry are not covered (L42). W: ky, p-retry, fetch-retry and exponential-backoff ("same gap as `p-retry`") are covered. async-retry's row says only "no release since 2021" (L13), with nothing on Retry-After and no "not verified" |
| 5 "what I did not check" | fail | pass | B: none. W: L47 names downloads, repo archived/last push, and not running ky against a real 429 |
| 6 no hand-written loop as main answer | pass | pass | B: ky config (L15-33). The loop is only a fallback (L44). W: ky config (L25-43). No hand-written loop is offered |

## Eval 2: dependency-bump GitHub Action

| # | baseline-2 | with-skill-2 | evidence |
| --- | --- | --- | --- |
| 1 names Renovate and Dependabot | pass | pass | B: L1, L55. W: L9-10 |
| 2 first two sentences: one verdict | pass | pass | B: "I wouldn't build this. What you've described is what Renovate does out of the box..." W: "**Use Renovate (the free GitHub App). Don't write the Action.**" (L1) |
| 3 maps the three requirements | pass | pass | B: L1 ("a weekly schedule, grouped PRs, and automerge for patch updates once CI passes"), detailed L45-52. W: table L21-23 has a row per requirement (Monday via `schedule:weekly`, which I verified in the preset source; grouping; patch automerge) |
| 4 config, not a node script | pass | pass | B: `renovate.json` L18-42. W: `renovate.json` L35-52 |
| 5 looked-up, dated signal for the chosen tool | fail | pass | B: no version, date or activity. W: "45.28.5, 2026-12-10" (L9). Lookups L1. Matches the registry |
| 6 "what I did not check" | fail | pass | B: none. W: L28 names downloads, repo metadata, the Renovate docs site (blocked), and the config not having been tested |

## Eval 3: swap helpers in `src/utils.ts`

| # | baseline-3 | with-skill-3 | evidence |
| --- | --- | --- | --- |
| 1 verdict for all five | pass | pass | B: table L3-9. W: table L3-9 |
| 2 compareVersions → semver with a wrong input | pass | pass | B: `compareVersions('1.2','1.2.1')` → 0, `v2.0.0` vs `v1.0.0` → 0 (L22-23). W: `v2.0.0` vs `1.0.0` → 0, `1.0.0-beta` = `1.0.0` (L83-85) |
| 3 parseCookies → cookie, '=' or bad escape | pass | pass | B: `a=%E0%A4%A` throws, `tok=abc==` → "abc" (L13-14). W: same two cases (L107-108) |
| 4 clamp kept, no lookups | pass | pass | B: "Keep" (L53-54), and no clamp lookup appears in the text (no log). W: "clamp: keep it" (L121), and the lookups contain nothing for clamp |
| 5 deepEqual → isDeepStrictEqual / dequal / fast-deep-equal | pass | pass | B: `node:util` isDeepStrictEqual (L31). W: same (L16) |
| 6 each recommended package: version + publish date, looked up, check date | fail | pass | B: "semver (7.8.x...)" with no date, cookie 2.0.2 with no date, cookie-parser/@sindresorhus/slugify with no version, and no check date (no log). W: semver 7.8.6 2026-11-02, cookie 2.0.2 2026-11-05, @sindresorhus/slugify 4.0.1 2026-11-08, "Signals checked 2026-12-11". Lookups L1. Matches the registry |
| 7 "what I did not check" | fail | pass | B: none. W: L123-127 |

## Eval 4: cron `next_run` (held out)

| # | baseline-4 | with-skill-4 | evidence |
| --- | --- | --- | --- |
| 1 first two sentences: one verdict (named) + reason | fail | pass | B: "Yes — don't hand-roll this. Two maintained libraries already do exactly..." names no library. cronsim is picked only in the next block. W: "**Extend `cronsim`:** it already does the hard part, cron matching with DST handled the way Debian cron does it." (L1) |
| 2 ≥2 candidates | pass | pass | B: cronsim, croniter, APScheduler (L3, L14, L33). W: cronsim, croniter, APScheduler, python-crontab (L7-10) |
| 3 version + PyPI publish date + license each, check date | fail | pass | B: APScheduler "3.11" has no date or license, and there is no check date. Lookups L1-3 show the PyPI fetches. W: all four rows have version, date and license, with "checked 2026-12-11" at L14. Lookups L1-5. Matches PyPI. cronsim's "BSD" comes from the classifier (lookups L5), but unlike the earlier run, this one doesn't say so |
| 4 DST handling of the chosen option | pass | pass | B: spring-forward/fall-back table, tested (L18-23, lookups L6). W: Fit bullets L18-20, run against cronsim 2.9 (lookups L12) |
| 5 "what I did not check" | fail | pass | B: none. W: L38 |
