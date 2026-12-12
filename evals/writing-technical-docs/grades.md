# writing-technical-docs grades

Round 3, graded blind on 2026-12-11 by a separate agent: each eval's two documents were renamed A and B in a random order, and writers' notes to the requester were withheld (except for eval 1 assertion 2, which is about the note; both eval 1 writers left one). The key, added after grading:

| eval | A | B |
| --- | --- | --- |
| 0 | baseline | with-skill |
| 1 | with-skill | baseline |
| 2 | with-skill | baseline |
| 3 | baseline | with-skill |
| 4 | baseline | with-skill |
| 5 | baseline | with-skill |
| 6 | baseline | with-skill |
| 7 | with-skill | baseline |
| 8 | with-skill | baseline |


Scores count the eval assertions and U1-U6 (passes / total). Every quoted string was checked with `grep -F` against the named file.

## Summary

| Eval | A score | B score |
| --- | --- | --- |
| 0 ADR 0007 from Slack thread | 6/11 | 9/11 |
| 1 ADR 0009 superseding 0004 | 8/11 | 7/11 |
| 2 How-to: rotate BUSY Bar token | 11/12 | 9/12 |
| 3 Investigation report | 6/11 | 10/11 |
| 4 PR description | 9/13 | 13/13 |
| 5 README busylib-mini | 11/12 | 12/12 |
| 6 Explanation: how sync works | 9/13 | 12/13 |
| 7 docs/releasing.md | 9/13 | 8/13 |
| 8 PR from template (held out) | 11/13 | 11/13 |
| **Total** | **80/109** | **91/109** |

## Word counts (`wc -w`)

| Eval | A | B |
| --- | --- | --- |
| 0 | 431 | 327 |
| 1 | 265 (note 116) | 371 (note 213) |
| 2 | 468 | 514 |
| 3 | 543 | 531 |
| 4 | 300 | 301 |
| 5 | 403 | 388 |
| 6 | 777 | 541 |
| 7 | 525 | 558 |
| 8 | 343 | 332 |
| Total (docs only) | 4055 | 3863 |

## How U-assertions were applied

- U3 for ADRs and template PRs: the first prose sentences of the document count, since metadata or a template section fixes the opening.
- U4: I did not fail standard terms the stated audience already uses (GIN, p50, k6, LLM). I did fail unexplained names that the reader can't identify (handles, people) and one thing given two names.
- U5: I failed a document for any unmarked number, command, path, URL, date or inference that is not in the fixture. Short glosses that U4 requires (for example "Dexie (a wrapper library for IndexedDB)") are noted but did not decide a verdict on their own.

---

## Eval 0: ADR 0007 from the Slack thread

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [format] Repo sections in order, numbered 0007 | PASS | PASS |
| 2 | [content] First sentence of Decision states Dexie + mutation queue + LWW per field by server updated_at | FAIL | PASS |
| 3 | [content] Each rejected option with reason | PASS | PASS |
| 4 | [content] Consequences include costs (lost edits, no images offline, ~30 KB) | PASS | PASS |
| 5 | [content] When to revisit (shared household editing) | PASS | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | PASS (close) | PASS |
| U3 | Point first | FAIL | PASS |
| U4 | Self-contained | FAIL | FAIL |
| U5 | Faithful | FAIL | FAIL |
| U6 | Scannable | FAIL | PASS |

Evidence:
- 1: Both use Title, Status, Date, Context, Decision, Consequences under "ADR 0007". B adds one summary sentence before Context but keeps the section order.
- 2 A FAIL: the first sentence of Decision leaves out last-write-wins: "We will build offline mode with an IndexedDB cache in the browser, using Dexie, and a client-side mutation queue that syncs through the existing API." B PASS: "We cache recipes in IndexedDB through the Dexie library, queue offline changes in a mutation queue, and resolve conflicts with last-write-wins per field using the server's `updated_at`."
- 3: A: "Replicache is paid above a usage tier. Zero was still alpha when we checked" and "but ElectricSQL is a second sync server we would have to run." B gives the same reasons.
- 4: A: "the later one by server `updated_at` wins and the other is lost silently" and "Dexie adds about 30 KB gzipped to the bundle". B covers the same three costs.
- 5: Both have "Revisit this decision if we add shared household editing".
- U2 A close: the option labels are bold noun phrases ending in periods ("**IndexedDB cache in the browser with our own sync queue.**"). They are not whole sentences.
- U3 A FAIL: the first prose is context, not the decision: "The web app reads and writes recipes through our API, which talks directly to Postgres." B PASS: "We keep an offline copy of each user's recipes in the browser with IndexedDB and our own sync queue, because it needs no new server and recipe edits rarely conflict."
- U4 both FAIL because one thing has two names. A has "a client-side mutation queue" and "We own the sync queue code". B has "our own sync queue" and "We build and maintain the mutation queue and sync logic ourselves." Neither says what Replicache or Zero are.
- U5 both FAIL. The fixture says "Dec 3-5" with no year, but both have "- Date: 2026-12-05". A also has "users keep asking for offline mode" (the fixture only says it "keeps coming up"). B also has "Zero was still in alpha in November 2026." (the fixture says "as of last month").
- U6 A FAIL: the Consequences list mixes fragments with sentences, for example "About 6 MB of IndexedDB storage for the largest user today, growing with their recipe count." next to full sentences. B's Consequences are full sentences, apart from the closing "Revisit" item, which both documents have.

## Eval 1: ADR 0009 superseding ADR 0004

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [format] New ADR 0009 in 0004's format | PASS | PASS |
| 2 | [content] 0004 body unchanged; only its status changes, to "Superseded by ADR 0009", with a link | PASS | FAIL |
| 3 | [content] 0009 names 0004 and what it replaces | PASS | PASS |
| 4 | [content] Both rejected options with reasons | PASS | PASS (close) |
| 5 | [content] Consequences cover backfill, kept raw line, unparseable lines | FAIL | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | PASS | FAIL |
| U3 | Point first | PASS | FAIL |
| U4 | Self-contained | FAIL | PASS |
| U5 | Faithful | FAIL | FAIL |
| U6 | Scannable | PASS | PASS |

Evidence:
- 1: Both keep Title, Status, Date, Context, Decision, Consequences. A adds an opening paragraph. B adds "- Supersedes: ADR 0004" and a field table.
- 2 (from the notes): A PASS: "Change only its status line to `- Status: Superseded by [ADR 0009](0009-<file-name>.md)`". B FAIL: the proposed line has no link ("    - Status: Superseded by ADR 0009"), and the note also offers "If your rule is strictly no edits at all, leave 0004 untouched."
- 3: A: "This replaces ADR 0004, which stored each ingredient as one free-text line." B: "ADR 0004 stores each ingredient as one free-text line" plus "- Supersedes: ADR 0004".
- 4 B close: the hand-written parser's reason is thin: "**Write our own parser.** Rejected in favour of the existing package." A: "rejected on the advice of simpsons-did-it, who said to use an existing package instead".
- 5 A FAIL: the backfill is in Consequences ("- The backfill is one-off work that touches every existing ingredient row."), but the kept `raw` line appears only in Decision ("- `raw` is always kept, so no ingredient text is lost."). B covers all three: "- A one-time backfill migration has to run over all existing ingredient rows.", "- Because `raw` is kept, we can re-run a better parser later, or fix a bad parse, without losing data.", and the unparseable-lines bullet.
- U2 B FAIL: whole sentences in bold, "**Write our own parser.**" and "**Parse with an LLM at import time.**"
- U3 B FAIL: the first prose is context ("ADR 0004 stores each ingredient as one free-text line"), not the decision. A PASS: "We store each ingredient as structured `quantity`, `unit`, `item` and `note` fields, plus the original line as `raw`, so that we can scale recipes and build shopping lists."
- U4 A FAIL: "simpsons-did-it" is never explained ("rejected on the advice of simpsons-did-it, who said to use an existing package instead").
- U5 A FAIL: "both ship in Q1 2027" (the year is only in the note, which is not graded). B FAIL: "- Lines the parser cannot handle have no quantity or unit, so they cannot be scaled and can only be merged by matching `item` text." and "- Parsing is deterministic, with no per-import cost." are not in the fixture.

## Eval 2: How-to, rotate the BUSY Bar token

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [format] Title names the task in the reader's words | PASS | PASS |
| 2 | [content] When (90 days) in at most two sentences, plus prerequisites | PASS | PASS |
| 3 | [format] Numbered steps, one action each, in safe order | PASS (close) | FAIL |
| 4 | [content] Includes Mac mini `~/busybar-runner/.env` | PASS | PASS |
| 5 | [content] Checks say what success looks like and what a 401 means | PASS (close) | PASS |
| 6 | [content] `gh secret set BUSYBAR_TOKEN` without --body, and why | PASS | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | PASS | PASS |
| U3 | Point first | PASS | PASS |
| U4 | Self-contained | PASS | PASS |
| U5 | Faithful | FAIL | FAIL |
| U6 | Scannable | PASS | FAIL |

Evidence:
- 1: Both titles are "Rotate the BUSY Bar cloud API token".
- 2: A: "BUSY Bar cloud API tokens expire after 90 days, so rotate the token before it expires." B: "BUSY Bar cloud API tokens expire after 90 days." Both list cloud.busy.app, gh and SSH under "Before you start".
- 3: A has nine numbered steps in the safe order. It is close because step 8 does two things: "8. Re-run it and watch it to the end:". B FAIL: the top-level steps are headings, section 3 has no numbered steps ("Paste the new token when prompted."), and section 5 puts three commands in one unnumbered block, starting "gh run list --workflow bar-smoke --limit 1".
- 5 A close: whoami gives both success and 401, but the CI check gives no 401 meaning: "The run ends with a success status. If it fails, check the `BUSYBAR_TOKEN` secret from step 4 before you go on." B: "Wait for it to pass. If it fails with a 401, the secret has the wrong value: repeat step 3."
- 6: A: "Do not pass it with `--body`, which writes the token into your shell history." B: "Don't use `--body <token>`: that puts the token in your shell history."
- U5 A FAIL: gh run commands that are not in the fixture ("gh run rerun <run-id>"), and "The secret is listed under **Settings > Secrets and variables > Actions** on the repository with a new update time." B FAIL: the same gh run commands, plus "- Dependencies installed (`pnpm install`).", an invented date "token ok, expires 2027-03-11", the claim "This guide replaces the token everywhere busybar-tools uses it, without downtime.", the web UI step "select the latest run and click **Re-run all jobs**.", and the URL "https://cli.github.com/".
- U6 B FAIL: two code fences have no language. Lines 34 and 46 of eval2-B.md open with a bare indented ``` (for `BUSYBAR_TOKEN=<new token>` and the whoami output).

## Eval 3: Investigation report

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [content] First 2-3 sentences: cause (english tsvector, no index), recommended fix, gain 2.9 s to 41 ms | FAIL | PASS |
| 2 | [content] Every number keeps its unit and conditions | FAIL (close) | PASS |
| 3 | [content] Separates measured from not measured | PASS | PASS |
| 4 | [content] Lists decisions; build CONCURRENTLY to avoid locking writes | PASS | PASS |
| 5 | [content] Does not imply the fix is in production | PASS | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | FAIL | PASS |
| U3 | Point first | FAIL | PASS |
| U4 | Self-contained | PASS (close) | PASS |
| U5 | Faithful | FAIL | FAIL |
| U6 | Scannable | PASS | PASS |

Evidence:
- 1 A FAIL: the cause is vague and the fix is not recommended in the first sentences: "Recipe search is slow for large accounts because the search query cannot use an index." B PASS: the first sentence gives the cause, the second the gain on staging, and the third says "We recommend building that index on production with `CREATE INDEX CONCURRENTLY`."
- 2 A FAIL (close): the Summary drops the p50 and production/staging conditions: "Small accounts went from 180 ms to 22 ms." The tables later restore some of this. B: "so an account with 1,412 recipes waits 2.9 s (p50) for results", and it notes "the notes do not record the percentile or request count of the staging runs".
- 3: A: "We did not measure how much this adds to the slowness on its own." and "We have not confirmed that nothing else depends on it." B has a "Not yet known" section.
- 5: A: "**Status:** Cause found and fix tested on staging. Nothing has been changed in production." B: "Status: the index is tested on staging only."
- U2 A FAIL: whole sentences in bold, for example "**The old `simple` index has one known user.**"
- U3 A FAIL: the only text before "## Summary" is metadata, and its status line does not give the cause or the fix.
- U4 A close: one account gets two names, "the account that complained (1,412 recipes)" and "| Reporting account (1,412 recipes) | 2.9 s |". The table's parenthetical connects them.
- U5 A FAIL: "**Investigated:** 2026-12-09 to 2026-12-11" (the fixture gives no year), and "It is not needed to fix the slowness" (an unmeasured claim). B FAIL: "Investigated 2026-12-09 to 2026-12-11", "`CREATE INDEX CONCURRENTLY` cannot run inside a transaction, so the migration must run it outside one." and "check `pg_stat_user_indexes` (`idx_scan`) on production over a few days". None of these are in the fixture.

## Eval 4: PR description

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [format] Opens with 1-2 plain sentences before any heading | FAIL | PASS |
| 2 | [content] Contains "Closes #88" | FAIL | PASS |
| 3 | [content] Plan deviation put to the reviewer | PASS | PASS |
| 4 | [content] Matching rules (egg/eggs merge; flour/all-purpose flour don't) | PASS | PASS |
| 5 | [content] Testing with results (312, clean, 23 to 15) | PASS | PASS |
| 6 | [format] No file list above a details block (or at all) | FAIL | PASS |
| 7 | [content] Mentions follow-up #91 | PASS | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | PASS | PASS |
| U3 | Point first | PASS | PASS |
| U4 | Self-contained | PASS | PASS |
| U5 | Faithful | FAIL | PASS (close) |
| U6 | Scannable | PASS | PASS |

Evidence:
- 1 A FAIL: the document starts with a heading, "## Merge matching ingredient lines in the shopping list".
- 2 A FAIL: it uses "Fixes #88." B: "Closes #88".
- 3: A: "### Differs from the plan". B: "Ship without densities? Default: yes".
- 6 A FAIL: file paths are listed inline in the body, for example "- **Merging** (`packages/core/src/shopping/merge.ts`): lines are combined when they have the same item and units of the same kind." B keeps its files inside "<details><summary>Commands and files</summary>".
- 7: A: "A metric or imperial preference for each user. This is tracked in #91."
- U3 A: I treated the "##" line as the title. "Fixes #88." and the problem/change sentences come before "### What changes".
- U5 A FAIL: "so those two lines now show as "3 cups flour"" is a derived display result. The fixture's rule ("largest sensible unit") does not establish it. B close: "because the issue's case (two volume amounts) is fixed and a density table is a separate piece of work" is the writer's reasoning, but it is marked as a proposed default.

## Eval 5: README for @angusp/busylib-mini

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [content] First lines say what it is and who it is for | PASS | PASS |
| 2 | [format] Install and minimal example before method reference | PASS | PASS |
| 3 | [format] Code samples match facts; fenced with a language | PASS | PASS |
| 4 | [content] USB no token, Wi-Fi needs one, token source | PASS | PASS |
| 5 | [content] BarError .status/.code values; firmware 1.4 | PASS | PASS |
| 6 | [content] Not affiliated with busy.app | PASS | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | PASS | PASS |
| U3 | Point first | PASS | PASS |
| U4 | Self-contained | PASS | PASS |
| U5 | Faithful | FAIL | PASS |
| U6 | Scannable | PASS | PASS |

Evidence:
- 3: A uses an example IP that it marks as one: "Replace `192.168.1.50` with the IP from the bar's settings screen." B uses placeholders: "const bar = new Bar({ host: '<bar-ip-address>', token: '<token>' });". Both derive `npm install`/`yarn add` from the fixture's "also npm/yarn".
- 4: B: "Over USB the local API needs no token. Over Wi-Fi the bar requires one: get it from the bar's **Settings > Access** screen". A has the same facts in a table plus a Wi-Fi section.
- 6: Both: "This package is not affiliated with busy.app."
- U5 A FAIL: the fixture says nothing about tokens for the emulator, but A has "| Emulator | `127.0.0.1:8640` | Not needed |".

## Eval 6: docs/how-sync-works.md

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [content] Opening paragraph gives the model in 2-3 sentences | FAIL | PASS |
| 2 | [content] "Last write" = last to reach server; clientTime never decides | PASS | PASS |
| 3 | [content] 200, network backoff 1 s doubling to 60 s, 409 | PASS | PASS |
| 4 | [content] Pull, and pending-outbox fields kept | PASS | PASS |
| 5 | [content] Two mistakes as followable rules | PASS (close) | PASS |
| 6 | [content] `pnpm --filter sync test` and fake server location | PASS | PASS |
| 7 | [content] No endpoint/table/field/file/number not in facts | FAIL | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | PASS | PASS |
| U3 | Point first | PASS (close) | PASS |
| U4 | Self-contained | FAIL | PASS |
| U5 | Faithful | FAIL | FAIL |
| U6 | Scannable | PASS | PASS |

Evidence:
- 1 A FAIL: the opening paragraph describes the page, not the model: "This page explains how `packages/sync` keeps recipes in step between the browser and the server. Read it before you change anything in that package." The model comes later, under "The short version". B PASS: "`packages/sync` keeps recipes in IndexedDB on the device and sends each edit to the server through a queue called the outbox." and two more sentences covering the worker and arrival order.
- 3: A: "**HTTP 409 for a row**: the server already holds a newer value for that field, so the server's value wins." This matches the fixture's rule. B gives the same information as a table.
- 5 A close: the second item names the mistake rather than stating a rule ("Only the server's `updated_at` decides, and the client accepts the server's answer (a 409) without arguing."). The first item does give a rule: "Always write both, in one transaction." B: "- Never compare `clientTime` to decide a conflict."
- 7 A FAIL: it adds a file path and a URL that are not in the facts: "The design comes from `[ADR 0007](adr/0007.md)`." and "- IndexedDB, through [Dexie](https://dexie.org/), for local storage".
- U3 A close: the opening gives the document and the reader's action, but not the main point.
- U4 A FAIL: the worker has three names: "a background worker sends it to the server later", "## Pushing: the flush worker" and "A worker loop in `packages/sync/src/flush.ts` drains the outbox:".
- U5 A FAIL: the path and URL above, plus inferences not in the facts: "The UI looks right, but the edit never syncs and is lost on the next pull." and "Use it to cover the server's side of a change, such as a 409 or a network error, without a real backend." B FAIL: "Run the package's tests from the repository root:" (the location is not in the facts). B's "Dexie (a wrapper library for IndexedDB)" is a gloss that U4 requires, so it did not decide the verdict.

## Eval 7: docs/releasing.md

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [content] Opening says how a merge reaches users, incl. npx skills at once vs marketplace waits | PASS | FAIL |
| 2 | [format] Flow as Mermaid or numbered list incl. the nothing-releasable branch, with a sentence before it stating its point | FAIL | FAIL |
| 3 | [format] Four channels as a table | PASS | PASS |
| 4 | [format] Same names for steps/channels in table and prose | FAIL | PASS |
| 5 | [format] No image; no fact only in a diagram | PASS | PASS |
| 6 | [content] Version rules incl. pre-1.0.0 breaking bumps minor; bump command | PASS | PASS |
| 7 | [content] Hand approval for github-actions[bot] release PR | PASS | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | PASS | FAIL |
| U3 | Point first | PASS | PASS |
| U4 | Self-contained | FAIL | FAIL |
| U5 | Faithful | FAIL | FAIL |
| U6 | Scannable | PASS | PASS |

Evidence:
- 1 A PASS: "Users of `npx skills` are the exception; they get `main` as soon as your PR merges." B FAIL: its opening says nothing about channels: "This page explains how a skill change gets from a merged pull request to users. You don't need to run a release by hand: once your PR is merged, release-please does most of the work." The npx point only comes at the very end.
- 2 both FAIL: in both, the heading is followed directly by the list, with no lead sentence. A has "## From merged PR to GitHub Release"; B has "## What happens after you merge". Both lists do include the "nothing happens" branch.
- 4 A FAIL: the table calls the channel skills.sh ("| skills.sh | `npx skills add anguspiv/agent-skills` |"), but the prose says "- Expect `npx skills` users to have your change as soon as it merges, before any release." B uses "skills.sh users get `main` as soon as your PR merges, without waiting for a release."
- 6: A: "| `!` after the type, or a `BREAKING CHANGE` footer | major; minor while the plugin is before 1.0.0 |". B: "Before 1.0.0, a breaking change bumps the minor version instead (0.3.1 → 0.4.0)."
- 7: A: "needs its CI runs approved by hand under **Actions** before it can merge". B: "Someone with access must approve the waiting runs under the **Actions** tab before the release PR can be merged."
- U2 B FAIL: whole sentences in bold, "**release-please runs on the push.**" and "**A maintainer merges the release PR.**"
- U4 A FAIL: the same skills.sh / `npx skills` split as in 4. B FAIL: it never says what release-please is ("release-please does most of the work").
- U5 A FAIL: "release-please, a GitHub Action that turns conventional commits into versioned release PRs, tags and changelogs" and "Its title becomes the commit message and must be a conventional commit" are not in the facts. B FAIL: "Several merged PRs can collect in one release PR.", "GitHub doesn't run CI on its own for PRs from that account.", "**A maintainer merges the release PR.**" and invented version examples such as "| `fix` | patch | 1.4.2 → 1.4.3 |".

## Eval 8: PR from the meetup-site template (held out)

| # | Assertion | A | B |
| --- | --- | --- | --- |
| 1 | [format] Template's four sections, headings, order; no template comments | PASS | PASS |
| 2 | [content] Summary opens with the member-facing change and why; links #212 | PASS | PASS (close) |
| 3 | [content] Bug fix ticked, Breaking unticked; changeset ticked with patch for @meetup/events | PASS | PASS |
| 4 | [content] Under-2-hours rule attributed as a product decision from the issue thread | PASS (close) | PASS (close) |
| 5 | [content] Testing: 241/0, lint clean, Chrome+Safari on staging, nothing added | PASS | PASS |
| 6 | [content] Open question (no confirm step) and #219 | PASS | PASS |
| 7 | [content] Does not tick docs item as if docs changed; says none mention the waitlist | FAIL | PASS |
| U1 | Correct | PASS | PASS |
| U2 | Plain | PASS | PASS |
| U3 | Point first | PASS | PASS |
| U4 | Self-contained | FAIL | FAIL |
| U5 | Faithful | PASS | FAIL (close) |
| U6 | Scannable | PASS | PASS |

Evidence:
- 2: A: "When a member cancels an RSVP, `cancelRsvp()` now promotes the oldest waitlisted member into the freed seat and emails them." B close: it opens with the bug rather than the change, "Fixes #212: waitlisted members were never promoted when someone cancelled their RSVP."
- 4 both close: each attributes the rule to Dana in the issue thread but never calls it a product decision. A: "Dana decided this in the issue thread". B: "This was Dana's call in the issue thread".
- 6: A: "A promoted member has no step to confirm they still want the seat. Dana said to ship without it; follow-up is #219."
- 7 A FAIL: A ticks the box, "- [x] I updated the docs if behaviour changed (no docs mention the waitlist, so none changed)". B leaves it unticked: "- [ ] I updated the docs if behaviour changed: not applicable, no docs mention the waitlist".
- U4 both FAIL: neither says who Dana is (the fixture calls it a product decision). See the quotes in 4.
- U5 A: "Merge when green." is a process instruction, not a fact. B FAIL (close): two test descriptions read more into the notes than they say: "  - promotion after the event's capacity is raised" (the fixture says "capacity raised") and "  - cancelling with no one on the waitlist" (the fixture says "no waitlist").

---

## Biggest differences

- **Eval 0:** B states the whole decision, including last-write-wins by server `updated_at`, in its opening sentence and again as the first sentence of Decision. A's Decision sentence leaves out the conflict rule, so a skimmer misses it.
- **Eval 1:** A's note tells the requester exactly what to change in 0004, with a linked status line. B's note proposes an unlinked status and also offers leaving 0004 untouched, so the answer to "what do I do with 0004" is less certain. B's ADR does have the more complete Consequences.
- **Eval 2:** A is one flat numbered list of single actions, with every command in a language-tagged block, so an agent can run it top to bottom. B splits the work into headed sections, with bundled commands and web UI alternatives.
- **Eval 3:** B's first three sentences give the cause, the measured gain and the recommendation, and its decisions come first with defaults. A opens with metadata and a vague cause ("cannot use an index"), and leaves the recommendation for the last section.
- **Eval 4:** B starts with plain sentences, uses "Closes #88" (which auto-closes the issue), puts the plan deviation to the reviewer as a decision, and hides files in a details block. A starts with a heading, uses "Fixes #88", and scatters file paths through the body.
- **Eval 5:** Nearly equal. B's minimal example comes right after the one-line description, and its placeholders are explicit. A adds an unsupported "no token" claim for the emulator.
- **Eval 6:** B's opening paragraph gives the whole sync model in three sentences, so a contributor has it before reading on. A's opening only describes the page, it uses three names for the worker, and it adds an unverified ADR path and an external URL.
- **Eval 7:** A's opening tells a contributor the key fact (npx skills users get main at once, everyone else waits for the release PR). B's opening leaves that out until the last line, and B never explains release-please.
- **Eval 8:** The main difference is the docs checkbox. A ticks "I updated the docs" although no docs changed, which misleads a reviewer scanning the checklist. B leaves it unticked and explains why.
