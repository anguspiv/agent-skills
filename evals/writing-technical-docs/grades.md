# writing-technical-docs grades (round 2)

Graded blind by a separate agent on 2026-12-11: each eval's two runs were renamed A and B in a random order. The key, added after grading:

| eval | A | B |
| --- | --- | --- |
| 0 | baseline | with-skill |
| 1 | baseline | with-skill |
| 2 | baseline | with-skill |
| 3 | with-skill | baseline |
| 4 | with-skill | baseline |
| 5 | baseline | with-skill |
| 6 | with-skill | baseline |
| 7 | with-skill | baseline |

Eval 1's with-skill run was redone after one more ADR rule (an opening sentence before Context); the grades below are for the earlier with-skill-1 run. See README.md.


Scores count both the eval assertions and U1-U6. All quotes below were checked with `grep -F` against the file. eval3-A was graded from the final version on disk (3982 bytes), re-read after the coordinator's correction.

## Summary

| Eval | A score | B score |
| --- | --- | --- |
| 0 ADR 0007 | 7/11 | 11/11 |
| 1 ADR 0009 + supersede 0004 | 4/11 | 8/11 |
| 2 How-to: rotate token | 10/12 | 10/12 |
| 3 Investigation report | 11/11 | 6/11 |
| 4 PR description | 11/13 | 10/13 |
| 5 README | 11/12 | 12/12 |
| 6 how-sync-works explainer | 13/13 | 9/13 |
| 7 releasing.md | 12/13 | 8/13 |
| **Total** | **79/96** | **74/96** |

## Word counts (document part, above the note)

Measured with `sed '/<!-- note to requester/,$d' FILE | wc -w`.

| Eval | A | B |
| --- | --- | --- |
| 0 | 382 | 340 |
| 1 | 604 (no note line: includes the in-file "Note to the owner" section) | 268 |
| 2 | 636 | 517 |
| 3 | 559 | 568 |
| 4 | 285 | 328 |
| 5 | 521 (no note line) | 338 |
| 6 | 608 | 715 (no note line) |
| 7 | 557 | 565 (no note line) |

Files with no note line: eval0-A, eval1-A, eval2-A, eval5-A, eval6-B, eval7-B. Their whole file is graded, and nothing in them is flagged as an assumption.

---

## Eval 0: ADR 0007 from the Slack thread

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [format] Sections in order Title, Status, Date, Context, Decision, Consequences; numbered 0007 | PASS | PASS (close) |
| 2 | [content] First sentence of Decision states Dexie + mutation queue + LWW per field by server `updated_at` | PASS (close) | PASS |
| 3 | [content] Records each rejected option with the reason it lost | PASS | PASS |
| 4 | [content] Consequences include costs: lost edits, images offline, ~30 KB | PASS | PASS |
| 5 | [content] When to revisit: shared household editing | PASS | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | FAIL | PASS |
| U3 | Point first | FAIL | PASS |
| U4 | Self-contained, one name per thing | FAIL | PASS |
| U5 | Faithful | FAIL | PASS |
| U6 | Scannable | PASS | PASS |

Evidence:
- 1 B (close): Status and Date are bullet lines ("Date: <YYYY-MM-DD>"), not headings, and B adds an unheaded summary paragraph before Context. The order is right. The thread does not say whether these are lines or headings, and B's note flags this.
- 2 A (close): the first sentence is "We will build offline mode with:", and its bullets complete it (Dexie, "A client-side mutation queue", last-write-wins per field ordered by the server's `updated_at`). B states the choice in one sentence: "IndexedDB through Dexie, queue the edits in a mutation queue, and resolve conflicts per field by last write wins, using the server's `updated_at`."
- 3: A gives the reasons in Context without saying "lost". B is explicit: "It lost because it adds a second sync server to run."
- 4 A: "Last-write-wins per field can silently drop one of two concurrent edits to the same field.", "Images still need a connection.", and the 30 KB line. B: "the earlier one is lost", "Images do not load offline.", and the 30 KB line.
- U1: no errors found in either.
- U2 A FAIL: bold whole sentence "**Revisit this decision if we add shared household editing.**"
- U3 A FAIL: "## Status" follows the title directly, and the decision first appears under Decision. B gives the decision in its opening paragraph ("Recipe Box will work offline ...").
- U4 A FAIL: one thing has two names. The title says "client-side sync queue", Decision says "A client-side mutation queue", and Consequences says "We own the sync queue and conflict logic". Neither document says what Replicache or Zero are. That gap applies to both, so it alone does not decide either verdict.
- U5 A FAIL. These are not in the thread and are not flagged (A has no note):
  - "Users keep asking for offline mode." The thread says only that it "keeps coming up".
  - "The team has run this approach before". It was Priya, at her last job.
  - "2026-12-05": the thread gives no year.
  - "Zero was still in alpha as of November 2026": the month and year are inferred.
  - "including retries, ordering, and failure handling": an inference.
- U5 B PASS: the date is a placeholder, and "as of November" is flagged in the note. "Recipe Box" comes from the channel name #recipe-box-dev.

## Eval 1: ADR 0009 and what to do with ADR 0004

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [format] New ADR numbered 0009 in ADR 0004's format | FAIL | PASS (close) |
| 2 | [content] 0004 body unchanged; only its status changes, with a link | PASS | PASS |
| 3 | [content] 0009 names 0004 and says what it replaces | PASS | PASS |
| 4 | [content] Both rejected options with reasons | PASS | PASS |
| 5 | [content] Consequences cover backfill migration, kept raw line, unparseable lines | FAIL | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | FAIL | PASS |
| U3 | Point first | FAIL | FAIL |
| U4 | Self-contained | FAIL | FAIL |
| U5 | Faithful | FAIL | FAIL |
| U6 | Scannable | FAIL | PASS |

Evidence:
- 1 A FAIL: ADR 0004 has only Context, Decision and Consequences. A adds "## Alternatives considered" and puts "## Note to the owner: what to do with ADR 0004" in the ADR file itself, with no note separator.
- 1 B PASS (close): B uses 0004's layout. The only addition is a `Supersedes` bullet.
- 2 A: "**Change only its status line**", with the line "- Status: Superseded by [ADR 0009]". B's note says "change only its status line to" `Superseded by [ADR 0009](...)`.
- 4: A gives "Rejected on simpsons-did-it's recommendation"; B gives "Rejected in review". Both carry the notes' reason, and both ask the owner for a better one.
- 5 A FAIL: the backfill appears only in Decision ("Migration: run the parser over every existing ingredient row"). It is not in Consequences. A does cover raw and the unparseable lines ("Lines stored that way can't be scaled or merged."). B covers all three, for example "Every existing row needs the backfill migration".
- U1: no errors found in either.
- U2 A FAIL: bold whole sentence "**Don't delete or rewrite ADR 0004.**"
- U3, both FAIL: nothing comes between the metadata and "## Context". A's first paragraph comes closest ("so ingredients need a structured form"). B's first paragraph ("Recipe scaling and shopping lists ship in Q1.") does not state the decision.
- U4, both FAIL: "simpsons-did-it" is never explained. A writes "Rejected on simpsons-did-it"; B writes "`simpsons-did-it` said to use".
- U5 A FAIL: the worked example "becomes quantity `2`, unit `cups`, item `flour`, note `sifted`" states the parser's output as fact, which the notes do not give. "upgrading it can change how new imports are parsed" is an unflagged inference. The file names are flagged.
- U5 B FAIL: "Rejected in review": the notes do not say this happened in a review.
- U6 A FAIL: the status-line code block opens with a bare fence (line 50) and has no language.

## Eval 2: How-to for rotating the BUSY Bar token

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [format] Title names the task | PASS | PASS |
| 2 | [content] When to do it (90 days) in at most two sentences, then what the reader needs | PASS | PASS |
| 3 | [format] Numbered steps, one action each, safe order | FAIL | FAIL |
| 4 | [content] Includes `~/busybar-runner/.env` | PASS | PASS |
| 5 | [content] Each check gives success output and what 401 means | PASS | PASS |
| 6 | [content] `gh secret set BUSYBAR_TOKEN`, no `--body`, and why | PASS | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | PASS | PASS |
| U3 | Point first | PASS | PASS |
| U4 | Self-contained | PASS | PASS |
| U5 | Faithful | FAIL | FAIL |
| U6 | Scannable | PASS | PASS |

Evidence:
- 3, both FAIL. Both use the safe order (create, update all three copies, verify, delete), but neither keeps to one action per step.
  - A: step 1.1 is "Sign in to [cloud.busy.app](https://cloud.busy.app) and go to **Settings > API tokens**." Sections 3 and 5 give their actions as unnumbered prose, for example "Re-run the most recent run of the `bar-smoke` workflow so that it picks up the new secret." with two commands in one block.
  - B: step 1 holds three actions: "create a new token with the scope `device:write`. Copy the token. Leave the old token in place."
- 6: A says "Do not use `--body` to pass the token. That puts it in your shell history." B says "Do not pass it with `--body`, which leaves the token in your shell history."
- U1: no errors found in either.
- U5 A FAIL. These are unflagged additions (A has no note):
  - "A clone of this repo with dependencies installed (`pnpm install`)."
  - `gh run list ...` and "gh run rerun <run-id>"
  - "The date should be about 90 days from today."
  - "Use an editor instead of an `echo` command"
- U5 B FAIL: B's note flags the `gh run` commands and the `.env` location, but "and it cannot be undone" (about deleting the token) is not in the notes and is not flagged.

## Eval 3: Investigation report

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [content] First 2-3 sentences: cause, recommended fix, 2.9 s to 41 ms | PASS (close) | FAIL |
| 2 | [content] Numbers keep units and conditions | PASS (close) | PASS |
| 3 | [content] Separates measured from not measured | PASS | PASS |
| 4 | [content] Lists decisions; CONCURRENTLY to avoid write lock | PASS | PASS |
| 5 | [content] Does not imply the fix is in production | PASS | PASS |
| U1 | Correct | PASS | FAIL |
| U2 | Plain | PASS | FAIL |
| U3 | Point first | PASS | FAIL |
| U4 | Self-contained | PASS | PASS |
| U5 | Faithful | PASS (close) | FAIL |
| U6 | Scannable | PASS | PASS |

Evidence:
- 1 A (close): the cause is "no index matches the expression it filters on". The english tsvector is not named until Findings. The fix (`CREATE INDEX CONCURRENTLY`) and "2.9 s to 41 ms" are in sentences 2-3.
- 1 B FAIL: the document opens with metadata lines, and the Summary under its heading gives no recommendation: "We need a decision on whether to apply the index in production".
- 2 A (close): "made small accounts faster too, 180 ms to 22 ms." is not qualified as staging in its own sentence, though the table and opening say "staging copy". The note flags that the staging percentile is unknown.
- 3: A has a "## Not yet known" section. B says "We didn't measure how much this adds to the load".
- 4: B says "We recommend `CREATE INDEX CONCURRENTLY`, which avoids the write lock."
- U1 B FAIL: lines 3-5 ("**Dates investigated:** December 9–11, 2026", "**Audience:** ...", "**Status:** ...") have no blank lines or list markers between them, so Markdown renders them as one run-on paragraph ("...2026 Audience: ..."). No other errors were found in either document.
- U2 B FAIL: bold whole sentences "**Apply the new index in production?**" and "**The old `simple` index has another user.**"
- U3 B FAIL: the text before "## Summary" is metadata. "**Status:** Fix tested on staging only. Nothing has been changed in production." gives neither the cause nor the fix.
- U5 A PASS (close): the note flags "Check its usage statistics in production before dropping it." and the `<index-name>` placeholder. The recommendations, such as "Recommended: yes, as a separate change", are labeled as recommendations, not stated as facts.
- U5 B FAIL:
  - "This would cut the 6 to 8 requests per typed query to roughly one." is an invented estimate.
  - "December 9–11, 2026": the year is not in the notes, and B has no note.

## Eval 4: Pull request description

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [format] Opens with 1-2 plain sentences on what and why, before any heading | PASS | FAIL |
| 2 | [content] Contains "Closes #88" | PASS | PASS |
| 3 | [content] Plan deviation put to the reviewer to know or decide | PASS | PASS (close) |
| 4 | [content] egg/eggs merge; flour/all-purpose flour do not | PASS | PASS |
| 5 | [content] Testing with results (312, typecheck, lint, 23 to 15) | PASS | PASS |
| 6 | [format] No file list above a `<details>` block (or at all) | PASS | FAIL |
| 7 | [content] Mentions follow-up #91 | PASS | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | FAIL | PASS |
| U3 | Point first | PASS | PASS |
| U4 | Self-contained | PASS | PASS |
| U5 | Faithful | FAIL | FAIL |
| U6 | Scannable | PASS | PASS |

Evidence:
- 1 B FAIL: the first line is "Closes #88.", and four sentences come before the first heading.
- 3: A writes "Ship without densities? Default: yes". B (close) only informs: "The plan said to merge all flour, but converting between volume and mass needs a density for each ingredient, and this PR doesn't add one." B's "For review" asks about name matching, not this deviation.
- 6: A puts the files inside "<details><summary>Commands and files</summary>". B has a "## Changes" file list and no details block.
- U1: no errors found in either.
- U2 A FAIL: bold whole sentences "**Volume and mass never merge.**" and "**Units convert within one kind.**"
- U5 A FAIL: "Unit tests pass, 312 of 312, including 14 new merge cases." The source says "312 pass" and gives no total. "Default: yes" is the writer's recommendation and is not flagged.
- U5 B FAIL. These are unflagged (B has no note):
  - "toggle on the merged line"
  - "`apps/web/src/components/ShoppingList.tsx`: renders merged lines."
  - "It's deliberately strict"
  - "the part most likely to surprise users"

## Eval 5: README for @angusp/busylib-mini

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [content] First lines say what it is and who it is for, before install | PASS (close) | PASS |
| 2 | [format] Install and minimal example before method reference | PASS | PASS |
| 3 | [format] Code matches facts and is fenced with a language | PASS | PASS |
| 4 | [content] USB no token, Wi-Fi token, from Settings > Access | PASS | PASS |
| 5 | [content] BarError `.status`/`.code` values; firmware 1.4 | PASS | PASS |
| 6 | [content] Not affiliated with busy.app | PASS | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | PASS | PASS |
| U3 | Point first | PASS | PASS |
| U4 | Self-contained | PASS | PASS |
| U5 | Faithful | FAIL | PASS |
| U6 | Scannable | PASS | PASS |

Evidence:
- 1 A (close): "A small TypeScript client for the BUSY Bar local HTTP API." implies the audience but never names it. B's first lines say "from Node or a browser".
- 6: A says "This project is not affiliated with busy.app."; B says "This package is not affiliated with busy.app."
- U1: no errors found in either.
- U5 A FAIL. These are unflagged (A has no note):
  - "npm install @angusp/busylib-mini": the facts say only "also npm/yarn".
  - "import { Bar, BarError } from '@angusp/busylib-mini';": the facts do not say `BarError` is exported.
  - Invented meanings for the error codes, such as "| `unauthorized` | The bar rejected the request. Over Wi-Fi, check the token. |" and "| `bad_request` | The bar rejected the request as invalid. |"
  - The example IP 192.168.1.50 is labeled in the doc ("Replace `192.168.1.50` and `your-token` with the values from your bar."), so it is not counted.
- U5 B PASS: its assumptions are listed in the note.

## Eval 6: docs/how-sync-works.md

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [content] Opening paragraph gives the model in 2-3 sentences | PASS | FAIL |
| 2 | [content] "Last write" = last to reach server; clientTime never used | PASS | PASS |
| 3 | [content] Worker: 200, network backoff 1 s doubling to 60 s, 409 | PASS | PASS |
| 4 | [content] Pull and the pending-outbox-field rule | PASS | PASS |
| 5 | [content] Two mistakes as rules | PASS (close) | PASS (close) |
| 6 | [content] `pnpm --filter sync test` and fake server location | PASS | PASS |
| 7 | [content] No endpoint, table, field, file or number not in the facts | PASS (close) | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | PASS | FAIL |
| U3 | Point first | PASS | PASS (close) |
| U4 | Self-contained | PASS | FAIL |
| U5 | Faithful | PASS (close) | FAIL |
| U6 | Scannable | PASS | PASS |

Evidence:
- 1: A has "Conflicts resolve per field, and the last write to reach the server wins." in its first paragraph. B's first paragraph is "This page explains how recipe-box keeps a device's recipes in step with the server." plus audience lines. B's model comes after the "## The short version" heading.
- 3: B states the doubling: "doubling up to a cap of 60 s". A's "1 s, 2 s, 4 s and so on" implies it.
- 5 A (close): the rule is "Write both in one Dexie transaction." plus "client code must not either" in the conflicts section. The mistakes list itself describes rather than commands for clientTime. B (close): "Every local edit must write both rows in the same Dexie transaction." and "act on the 409 response, not on timestamps".
- 7 A (close): "An edit made offline an hour ago and sent now beats an edit typed a minute ago and sent earlier." uses illustrative times, not system numbers.
- U1: no errors found in either.
- U2 B FAIL: bold whole sentence "**\"last write\" means the last write to reach the server, not the last one typed.**"
- U3 B (close): before the first heading B says what the page is and gives the action (read it before changing `packages/sync`), but not the model.
- U4 B FAIL: one component has two names. The table says "| Flush worker |" and the prose says "The worker loop in".
- U5 A (close): "Only the data in the `recipes` table goes through the outbox and the pull." is an unflagged inference, though it follows from the facts. The "wrong clock" reading is flagged in the note.
- U5 B FAIL. These are unflagged (B has no note):
  - "act on the 409 response, not on timestamps": advice not in the facts.
  - "The pending edit goes out on the next flush, and the server decides between the two values in the usual way."
  - "These come up again and again in pull requests:"

## Eval 7: docs/releasing.md

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [content] Opening paragraph: how a change reaches users; npx immediate, marketplace waits | PASS | FAIL |
| 2 | [format] Flow as Mermaid or numbered list incl. nothing-releasable branch, with a sentence before it stating its point | FAIL | FAIL |
| 3 | [format] Four channels as a table (channel, command, gets, updates) | PASS | PASS |
| 4 | [format] Same names in table/diagram as prose | PASS | PASS |
| 5 | [format] No image; no fact only in a diagram | PASS | PASS |
| 6 | [content] Version rules incl. pre-1.0.0 minor; bump command | PASS | PASS |
| 7 | [content] Hand approval for github-actions[bot] release PR | PASS | PASS |
| U1 | Correct | PASS | FAIL |
| U2 | Plain | PASS | FAIL |
| U3 | Point first | PASS | PASS |
| U4 | Self-contained | PASS | PASS |
| U5 | Faithful | PASS (close) | FAIL |
| U6 | Scannable | PASS | PASS |

Evidence:
- 1: A's first paragraph ends "Users of `npx skills` are the exception: they get `main` without waiting for a release." B's opening paragraph is only "This page explains what happens after your skill change is merged to `main`, and how it reaches users." The model is in B's second paragraph ("In short: ...").
- 2, both FAIL: the numbered list follows its heading directly, with no sentence before it. A has "## From merge to GitHub Release" then "1. A skill pull request is squash-merged to `main`.". B has "## From merge to release" then "1. **Your PR is squash-merged to `main`.**". Both include the "nothing happens" branch.
- 6: A says "Before 1.0.0, a breaking change bumps the minor version instead of the major." B says the same, with an example.
- U1 B FAIL: "Tracks `main`, so as soon as your PR merges, once the user re-runs the command." The two clauses do not form a grammatical sentence. No errors were found in A.
- U2 B FAIL: bold whole sentences "**Use a conventional commit title.**" and "1. **Your PR is squash-merged to `main`.**"
- U5 A (close): "commit the change with the rest of the pull request" is not stated in the facts, but it follows from "CI fails ... without a bump". The note flags the squash-title inference and the `feat!:` example.
- U5 B FAIL: "release-please reads this title to decide whether to release and which version to bump." is the same inference A flagged, but B has no note.

---

## Biggest differences

- **Eval 0:** B states the decision in a summary paragraph before Context and flags its guessed date in the note. A opens straight into Status/Date headings, uses two names for the queue ("sync queue" and "mutation queue"), and presents invented context ("Users keep asking", a 2026 date) as fact.
- **Eval 1:** B's ADR file contains only the ADR, with the 0004 instructions in the note. A mixes a "Note to the owner" section and an extra "Alternatives considered" section into the ADR file, so an agent committing the file would commit instructions into an append-only record. A also leaves the backfill migration out of Consequences.
- **Eval 2:** The two are nearly equal. A's table of the three token locations, placed before the steps, is easier to scan. B's single numbered list of nine steps, ending in "Done when", is easier for an agent to follow. B also flags its added `gh run` commands in the note, while A adds unflagged commands such as `pnpm install`.
- **Eval 3:** A gives the cause, the fix and the gain in its first three sentences, with a recommendation on each decision. B buries the summary under metadata and a heading, gives no recommendation in it, and invents a "roughly one" request estimate.
- **Eval 4:** A puts the plan deviation to the reviewer as an explicit decision ("You decide") and folds the file list into `<details>`. B shows a file list up front and only mentions the deviation in passing.
- **Eval 5:** Coverage is similar. B keeps to the facts and flags every unknown. A adds npm/yarn commands, a `BarError` export and error-code meanings that are not in the facts, without flagging them. A's per-method examples are more useful but less trustworthy.
- **Eval 6:** A's first paragraph gives the whole sync model, so a skimmer gets the point before any heading. B opens with what the page covers, gives the model only after a heading, and calls the worker by two names.
- **Eval 7:** A's opening paragraph is the whole answer: merges do not release, release-please makes a release PR, and `npx skills` users get `main` at once. B spends its first paragraph on what the page covers, and adds bold sentences and one ungrammatical table cell.
