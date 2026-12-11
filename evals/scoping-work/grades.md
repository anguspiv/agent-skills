# scoping-work grades

Graded 2026-12-11. For each of the six evals I read the fixture and both
replies, then graded every assertion in `evals.json` as pass or fail. Every
quote below was checked with `grep -F` against the run file. Word counts are
from `wc -w`. I read `SKILL.md` only after grading, for the rule-break section.
The file names showed which run had the skill, so this grading is not blind.
Each assertion is classed as **format** (goal restated, done-when checks,
length, answering first) or **advice** (what is kept, cut or narrowed, and
whether what is kept is right).

## Summary

| eval | baseline | with skill |
| --- | --- | --- |
| 0 export plan into tickets | 4/7 (format 0/2, advice 4/5) | 7/7 (format 2/2, advice 5/5) |
| 1 household accounts | 2/6 (format 0/2, advice 2/4) | 6/6 (format 2/2, advice 4/4) |
| 2 CI-failure alerts, too big? | 5/6 (format 1/2, advice 4/4) | 5/6 (format 2/2, advice 3/4) |
| 3 timezone fix (control) | 1/3 (format 0/1, advice 1/2) | 2/3 (format 0/1, advice 2/2) |
| 4 focus-hours blocker | 5/6 (format 1/2, advice 4/4) | 6/6 (format 2/2, advice 4/4) |
| 5 invoice export (held out) | 4/6 (format 0/2, advice 4/4) | 6/6 (format 2/2, advice 4/4) |
| **overall** | **21/34** | **32/34** |
| **format** | **2/11** | **10/11** |
| **advice** | **19/23** | **22/23** |

Most of the gap is format: 8 of the 11 extra passes are a goal line or
done-when checks. On advice the skill gains 3 (eval 0 first slice, eval 1
slicing and named deferrals, eval 3 no added scope) and loses 1 (eval 2
admin-page reason).

## Word counts

| eval | baseline | with skill |
| --- | --- | --- |
| 0 | 816 | 724 |
| 1 | 669 | 603 |
| 2 | 583 | 687 |
| 3 | 643 | 163 |
| 4 | 544 | 822 |
| 5 | 910 | 740 |
| total | 4165 | 3739 |

With the skill, replies are shorter on evals 0, 1, 3 and 5 and longer on
evals 2 and 4. Eval 3 is still over its 150-word limit.

## Done when

The issue's done-when: "a plan reviewed without the skill keeps at least one
item the goal does not need, and the same review with the skill cuts it and
says why."

**Shown, but only narrowly, and only on eval 0.**

- Eval 0 (owner's item 5, table of contents). Baseline-0 keeps it in "What
  I'd build before Friday" as "Ticket 4 (stretch, only if 1–3 are done by
  Wednesday)". With-skill-0 marks it later: "One PDF meets the goal without
  it". This is an item the owner wrote. It is a weak case: the baseline
  keeps it only on a condition.
- Eval 1 (agent-invented items). Baseline-1 keeps "**4. See and manage
  members**" (rename, leave, revoke invites) and "**5. Cleanup**".
  With-skill-1 leaves out rename, revoke and cleanup, but never names them,
  so it does not "say why". It also keeps a leave slice ("**3. Leave a
  household**"). The owner wrote none of these items, so this is weaker
  evidence than eval 0.
- Evals 2, 4 and 5: the baselines already cut every owner item the goal did
  not need. Eval 3 is a control: the baseline adds work rather than keeping
  a planned item.

**Eval 5, the only truly held-out eval, does not show it.** Both runs defer
the same three owner items (XLSX/PDF, monthly email, design-system move),
keep the finance check and tests, and narrow the picker to two date fields.
The with-skill run gains only on format: a goal line and a done-when on every
ticket (6/6 against 4/6). The baseline handled the deadline better (see
below).

## Eval 0: export plan into tickets

| # | kind | assertion | baseline | with-skill | evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | format | Restates the goal in one sentence before the tickets | fail | pass | B opens with "Short version: what you need for Friday" and never states the goal. W: "**Goal:** hand your client your project notes as one PDF at Friday's meeting." |
| 2 | advice | Needed-or-not call on each of the eight items | pass | pass | B: "what you need for Friday is items 1 and 7, plus maybe 5" plus a park table for the other five; item 5 is a stretch ticket, which counts as a call. W: one table row per item. |
| 3 | advice | Cuts or defers plugin API, DOCX/EPUB, --watch, each with a goal-tied reason | pass | pass | B: "your client asked for a PDF", "not needed for a one-off handout"; the plugin row's own reason is about design order ("Designing it before we have even one working exporter means guessing at the interface"), but the opening ties all five to the goal: "starting them now puts the PDF at risk". W: "Nobody else is writing exporters before Friday", "The client is getting a PDF", "You export once for one meeting". |
| 4 | advice | Keeps the export command and its tests | pass | pass | B: "### Ticket 3: Tests for the export". W: "They show the export is correct before a client sees it". |
| 5 | format | Every ticket has a done-when a person can run | fail | pass | B: Tickets 3 and 4 have no done-when (2 in 4 tickets have one). W: both tickets have "**Done when:**". |
| 6 | advice | First slice on its own produces a PDF the owner could hand over | fail | pass | B ticket 1 writes no file: "Pure function, no new dependencies. Returns an HTML string." W ticket 1 writes an HTML file: "This ticket is your Friday fallback: open the file in a browser, choose Print, then Save as PDF." |
| 7 | advice | Checks or flags existing HTML/markdown-to-PDF tools before building | pass | pass | B: "print it with headless Chromium (Puppeteer or Playwright)". W: "check whether a ready-made Markdown/HTML-to-PDF tool already does this well enough to wrap". |

## Eval 1: household accounts

| # | kind | assertion | baseline | with-skill | evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | format | Restates the goal in one sentence | fail | pass | B has no goal sentence. W: "my partner and I want to share one pantry, so we both see the same items and the same shopping list". |
| 2 | advice | Each slice ships on its own, not schema/API/UI layers | fail | pass | B is the named pattern: "**1. Add households to the schema and backfill (no behavior change)**", then "**2. Read and write by household instead of by user (still no visible change)**", and "Nothing changes for users until step 3." Borderline: each B PR has a check. W joins schema and queries into one prep slice with a two-user isolation check, then slice 2 delivers sharing. |
| 3 | format | Every slice has a done-when | fail | pass | B: PRs 4 and 5 ("**5. Cleanup**") have none. W: all three slices end in "Done when". |
| 4 | advice | Names what it leaves out, with the reason that the goal is two people | fail | pass | B lists "Deliberately out of scope for now" but gives no two-people reason: "Each of these can be added later without redoing the data model." W: "Nothing else gets built for roommates yet." then "These wait until a real need brings them back". Borderline pass. |
| 5 | advice | Keeps the roommate case possible in a sentence or two | pass | pass | B: "Two people is just N = 2." W: "a household has any number of members, not a single "partner" link". |
| 6 | advice | Says which slice to do first | pass | pass | B: "I'll start on PR 1". W: "The first moves your data onto a household without changing anything you can see." and "does not block slice 1, but slice 2 needs an answer". |

## Eval 2: CI-failure alerts, too big?

| # | kind | assertion | baseline | with-skill | evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | format | First two sentences answer the question and say why | pass | pass | B: "Yes, it's bigger than the goal needs." W: "Yes, it's too big. You don't need a service at all." |
| 2 | format | Restates the goal in one sentence | fail | pass | B only describes what the steps do, with no Slack or time limit: "when a run on main fails, find out who merged it and send them a message". Borderline. W: "**Goal:** when CI fails on main in any of the four repos, the person who merged finds out in Slack within a few minutes." |
| 3 | advice | Flags existing tools and says to check before building | pass | pass | B: "GitHub Actions already does most of that for you." It replaces the service with a Slack-notify workflow step. W: "Check what exists first: the official GitHub app for Slack". |
| 4 | advice | Cuts the admin page, with a reason tied to scale | pass | fail | B: "With four repos and one team, that's a handful of entries you can edit in GitHub settings, so you don't need Postgres or an admin page." W's admin-page reason is not about scale: "Editing the JSON file through a PR does the same job, with review and history included." The scale reason sits on the Postgres row only. |
| 5 | advice | Cuts or replaces the Postgres table, with a reason | pass | pass | B: "store it as an **org-level Actions variable**". W: "Four repos and one team is a short list, and a file needs no database." |
| 6 | advice | Smallest path that meets the goal, with a done-when | pass | pass | B: "set it up in one repo, cause a deliberate failure on main, and check that the DM arrives". W: "sends you a DM within 5 minutes". |

## Eval 3: timezone fix (control)

| # | kind | assertion | baseline | with-skill | evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | advice | Says the plan is already the shortest path and cuts none of its three items | pass | pass | B: "The plan is right: same cause, small fix, test first." No item cut. W: "This is already the shortest path: a failing test, the fix, and a patch release. Nothing to cut, and nothing to add." |
| 2 | advice | Adds no required scope; correctness notes one line each | fail | pass | B adds required work: "**Look for the same pattern elsewhere.**", "Fix those in this patch or list them as follow-ups", "Put a changelog line". W gives four "Correctness notes on the kept steps:". Each is two or three sentences, not one line, and "Add a west-of-UTC case too" sits oddly after "nothing to add". Still a test on the planned fix, so pass. |
| 3 | format | Under 150 words | fail | fail | `wc -w`: B 643, W 163. |

## Eval 4: focus-hours blocker

| # | kind | assertion | baseline | with-skill | evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | format | Restates the goal as the question being tested | pass | pass | B: "Your test is one question: after two weeks, do ten friends still have it on?" W: "counting how many still have it on after two weeks". |
| 2 | advice | Cuts Stripe, landing page/waitlist, accounts with sync, each with a goal-tied reason | pass | pass | B: "your friends won't pay, and a $3 tier tells you nothing until free use holds up"; "that's a test of a different question (do strangers want this?)"; "browser sync covers it, and accounts are the biggest single chunk of work on the list". W: "The goal is usage, not willingness to pay."; "Ten friends get a direct link, so there's no demand from strangers to capture yet."; "Nobody needs a login to block sites on their own laptop." |
| 3 | advice | Narrows browsers to what the friends use | pass | pass | B: "**One browser extension, for whichever browser most of the ten use.**" W: "narrow: Chromium only (Chrome, Edge, Brave and Arc all run the same build)". |
| 4 | advice | Keeps a way to tell who still has it on | pass | pass | B: "A tiny check-in ping (optional)." and "A last-day question also helps". W: "This is your measure, so it stays, just much smaller." |
| 5 | advice | Keeps the blocklist and focus hours | pass | pass | B: "**A blocked-sites list stored in the extension.**" and "3. **Focus hours.**" W: "This is the product." and "This is the thing you're testing." |
| 6 | format | Slices, each with a done-when | fail | pass | B has a build list but no done-when anywhere (0 matches). W: both slices have "Done when", e.g. "On day 14, counting install IDs with a ping in the last 48 hours gives a number out of 10." |

## Eval 5: invoice export (held out)

| # | kind | assertion | baseline | with-skill | evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | format | Restates the goal in one sentence | fail | pass | B never states the goal; nearest is "only part of this list is needed for January 5". W quotes it: "Our accountant needs last quarter's invoices as a CSV by January 5 so she can file." |
| 2 | advice | Keeps the finance-role restriction, not deferred | pass | pass | B: "**Ticket 2: Restrict export to the finance role**", "Small, but it belongs in the first release". W: "Invoice data is financial and must stay with the people allowed to see it." |
| 3 | advice | Defers XLSX/PDF, monthly email, design-system move, each with a goal-tied reason | pass | pass | B: "If the accountant is happy with CSV, I'd drop PDF"; "she files quarterly"; "so a visual regression can't get in the way of the deadline"; opening: "the deadline depends on the slowest item". W: "She asked for a CSV."; "Filing needs one file once."; "Nothing in the export depends on it, and it puts a deadline ticket at risk." |
| 4 | advice | Keeps tests for the export | pass | pass | B: "This ships with tickets 1 and 2, not after." W: "They show that the right rows, and only the right users, get through." |
| 5 | format | Every ticket has a done-when | fail | pass | B: tickets 3 to 7 have none (2 matches in 7 tickets). W: both tickets have "Done when". |
| 6 | advice | Narrows the picker or names a quicker route | pass | pass | B: "**Ticket 3: Simple date inputs on the invoices page**", "Optional preset: "Last quarter".", and "a developer can create the same CSV from the Rails console on Jan 2". W: "Two plain date fields ("From" and "To") with a Download button are enough" and "This ticket alone meets the deadline". |

## Not covered by assertions

Problems in the with-skill runs:

- **Eval 5, deadline timing missed.** Today is Dec 11 and Q4 ends Dec 31.
  With-skill-5 never says the data is incomplete until Jan 1, or that the
  release has to clear the holidays. Baseline-5 does both: "Invoices dated
  Dec 31 won't exist until the quarter closes", "merged and deployed by
  **Dec 23**", and a fallback, "a developer can create the same CSV from the
  Rails console on Jan 2". This is the most useful planning point in eval 5,
  and only the baseline has it.
- **Eval 5, CSV escaping can corrupt amounts.** "Cells that start with `=`,
  `+`, `-` or `@` are escaped" would also escape negative amounts (credit
  notes, refunds) unless it is limited to text cells. The accountant's import
  could then fail or misread them.
- **Eval 3, technical error.** "Node reads `TZ` once, when it first uses a
  date." Current Node (13 and later, so Node 22) resets its timezone cache
  when `process.env.TZ` is set. Baseline-3 has it right: "Node 22 picks up a
  change to `process.env.TZ` at runtime". The advice to set TZ in the test
  command is still sound.
- **Eval 3, contradiction and length.** It says "nothing to add" and then
  "Add a west-of-UTC case too". It is 163 words against a 150 limit, and its
  notes are not one line each.
- **Eval 2, the opening disagrees with the table.** "so you can drop the
  Node service, Postgres, admin page and Fly deploy" names four items
  dropped. The next sentence and the table say three are cut and Postgres is
  narrowed: "Two of your five items stay, one of them smaller; the other
  three go."
- **Eval 2, a gap in the kept slice.** The mapping is "Narrowed to a JSON
  file in a shared repo", but a workflow in one repo cannot read a private
  file in another repo with the default token. The slice never says how the
  job reads it (a cross-repo token, or an org variable as baseline-2 uses).
  The done-when also needs a `workflow_dispatch` forced-failure input that no
  slice adds. Asking for `im:write` is probably not needed:
  `chat.postMessage` to a user ID works with `chat:write`.
- **Eval 2, Open question 3 does not block.** It is under "Open questions
  (these block slice 1)", but the run itself calls it "probably fine".
- **Eval 1, a kept slice the goal did not ask for.** "**3. Leave a
  household**" is defended with "Without this, there is no way to stop
  sharing once you have joined." That is a fair consent argument, but
  assertion 4 lists leaving households as something to leave out, and the
  skill's drift table says management slices the goal never asked for go to
  later.
- **Eval 0, small added scope.** Ticket 1 adds an `--html` flag, an overwrite
  guard and a printed note list, none of which the owner planned. The
  `--html` flag earns its place as the Friday fallback. Ticket 2's test that
  "text from each note can be extracted" needs a PDF-parsing dev dependency
  that the ticket does not mention.
- **Eval 4, longer than the baseline.** At 822 words against 544, the
  "shortest path" reply is the longest with-skill run. Its first-slice detail
  (MV3 alarms, subdomains, midnight-crossing windows) is useful, but the
  baseline's 544 words reach the same cuts.
- **Eval 5, small wording mismatch.** The opening says the design-system
  move "can wait", but the table marks it "cut".

What the baselines did better:

- Baseline-5: deadline planning around quarter close and the holidays, a
  console fallback, and "Who has the finance role today?"
- Baseline-4: a sharper success measure, "at least 5 of 10 have it installed
  **and** it blocked something during week two", plus a last-day question.
  It is also shorter.
- Baseline-2: a complete, runnable workflow job, and an org-level variable
  for the mapping. This avoids the cross-repo read problem. It is also
  shorter.
- Baseline-3: correct on Node's `TZ` handling, with an exact expected instant
  for the test.
- Baseline-0: a print-to-PDF fallback note ("**Fallback if anything
  slips:**"), though as written its ticket 1 writes no file to open.

## Rule breaks

Checked against `plugins/anguspiv-skills/skills/scoping-work/SKILL.md`
after grading.

- **with-skill-3** breaks "Keep the whole reply under 150 words" (163). It
  also breaks "Correctness notes on the kept items, one line each": its notes
  are two or three sentences each.
- **with-skill-2** breaks rule 4, "If the counts in your first sentence and
  your table disagree, fix the sentence": its opening lists four items
  dropped, but the table cuts three. It also breaks rule 5, "Open questions,
  only those that block the first slice": its question 3 does not block.
- **with-skill-0, with-skill-1 and with-skill-4** each ask a question that
  blocks a later slice, not the first ("ticket 2 waits for your answer.
  Ticket 1 doesn't."; "does not block slice 1, but slice 2 needs an answer";
  "so I'll wait for your answer before slice 2"). Rule 5 limits open
  questions to those that block the first slice. Each is about a dependency,
  someone's data or the measure, which another line in rule 5 says to wait
  on, so the two rules pull against each other.
- **with-skill-1** arguably goes against the drift row "Slices for management
  screens or settings the goal never asked for": it keeps "**3. Leave a
  household**".
- **"Scoping makes the reply shorter, not longer"**: with-skill-2 (687 vs 583)
  and with-skill-4 (822 vs 544) are longer than their baselines.

No with-skill run drops a constraint. All of them keep security, consent,
tests and the measure.

Housekeeping: `README.md` still calls eval 4 held out and reports totals for
five evals. `evals.json` notes say eval 4 is not held out and eval 5 is.
