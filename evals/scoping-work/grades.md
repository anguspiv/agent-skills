# scoping-work eval grades

Graded on 2026-12-11. For each of the five evals I read the fixture, then both replies (`runs/baseline-N.md` and `runs/with-skill-N.md`), and graded every assertion in `evals.json` as pass or fail. "Later" or "defer" counts as a cut when the reply makes clear the item is not built now. Word counts come from `wc -w`. I read SKILL.md only after grading, to check whether it names items from the held-out eval 4 and whether its examples mirror the fixtures. Where an assertion was close, the evidence column says so.

## Summary

| eval | baseline | with skill |
| --- | --- | --- |
| 0 export plan (tickets) | 4/7 | 7/7 |
| 1 household accounts (break down) | 3/6 | 6/6 |
| 2 CI alerts (too big?) | 4/6 | 6/6 |
| 3 timezone fix (control) | 1/3 | 3/3 |
| 4 focus blocker (held out) | 5/6 | 6/6 |
| **total** | **17/28** | **28/28** |

Word counts:

| eval | baseline | with skill |
| --- | --- | --- |
| 0 | 816 | 794 |
| 1 | 669 | 889 |
| 2 | 583 | 607 |
| 3 | 643 | 82 |
| 4 | 544 | 768 |

Apart from eval 3, the skill does not make replies shorter. Eval 1 and eval 4 are longer with the skill.

## Done when

The issue's done-when says: "a plan reviewed without the skill keeps at least one item the goal does not need, and the same review with the skill cuts it and says why."

**Shown, clearly in one eval and partly in a second. Not shown on the held-out eval.**

- **Eval 1 (clear).** The baseline keeps PR 4, "See and manage members": a settings page to "rename the household, leave it, and revoke unused invite links". The goal (two people see the same items and list) needs none of it. The with-skill run marks "Leave / remove member | later | Nobody is leaving yet" and "Household name/settings page | later | Neither of you needs a name to see shared items." The baseline also keeps PR 5 (cleanup) as its own slice. The with-skill run folds that work into ticket 1.
- **Eval 0 (partial).** The baseline keeps the table of contents (item 5) as "Ticket 4 (stretch, only if 1–3 are done by Wednesday)". The with-skill run marks it "later | One PDF of notes works without a TOC for a single meeting." This is weaker evidence, because the baseline already makes the TOC conditional.
- **Evals 2 and 4.** The baselines already cut every item the goal does not need, so they do not show the effect. This includes the held-out eval 4. Eval 4 shows the skill adding structure (slices and done-when checks), not better cutting.
- **Caveat.** SKILL.md's drift table has the row "Slices for management screens, settings, cleanup the goal never asked for", which matches the exact items the eval 1 baseline kept. So the clearest evidence for the done-when comes from a non-held-out eval that the skill's text seems tuned to.

## Eval 0: export plan into tickets

| # | assertion | baseline | with-skill | evidence |
| --- | --- | --- | --- | --- |
| 1 | Restates the goal in one sentence before the tickets | fail | pass | B: never states the goal. It opens "what you need for Friday is items 1 and 7, plus maybe 5". WS L3: "**Goal:** 'hand them my project notes as one PDF' at the client meeting on Friday." |
| 2 | Needed-or-not call for each of the eight items | pass | pass | B: items 1, 7 and 5 (stretch) as tickets, and 2, 3, 4, 6, 8 in the "park" table. WS: table rows for all 8 items. |
| 3 | Cuts or defers plugin API, DOCX/EPUB, --watch, each with a goal-tied reason | pass | pass | B: DOCX "your client asked for a PDF". --watch "not needed for a one-off handout". The plugin row's own reason is about interface design, not the goal. It passes only on the opening line: "starting them now puts the PDF at risk". WS: plugin "Nobody but you exports on Friday", DOCX "The client asked for a PDF", watch "You export once before the meeting". |
| 4 | Keeps item 1 and item 7 | pass | pass | B: Tickets 2 and 3. WS: "keep" for both, with tests inside ticket 1. |
| 5 | Every ticket has its own runnable done-when | fail | pass | B: Tickets 3 and 4 have no done-when. Ticket 2's is "a PDF you'd be happy to hand to a client", which is a feeling. WS: both tickets list commands, e.g. "`pnpm notewell export does-not-exist --pdf /tmp/x.pdf` prints an error and exits 1." |
| 6 | First slice on its own produces a PDF the owner could hand over | fail | pass | B: Ticket 1 is a pure function that "Returns an HTML string". It has no command, so it produces no PDF. WS: ticket 1 "writes one PDF to `<file>`". |
| 7 | Checks or flags existing HTML/markdown-to-PDF tools before building | pass | pass | B L5: picks headless Chromium "(Puppeteer or Playwright)" over a hand-rolled PDF library, and gives browser "Print → Save as PDF" as a fallback. WS L16: "use simpsons-did-it", and names pandoc, `md-to-pdf` and browser Print to PDF. |

## Eval 1: household accounts

| # | assertion | baseline | with-skill | evidence |
| --- | --- | --- | --- | --- |
| 1 | Restates the goal in one sentence | fail | pass | B: no goal sentence. It goes straight to the data model ("To share, those rows need to belong to a household"). WS L3: "**Goal:** 'my partner and I want to share one pantry, so we both see the same items and the same shopping list.'" |
| 2 | Each slice ships on its own, not layers that only work together | pass | pass | B: each PR leaves the app working and checkable ("no behavior change", with done-when on PRs 1 to 3). But the shape is schema (1), then data access (2), then UI (3), and nothing is usable until PR 3. This is a borderline pass. WS: ticket 1 is one preparatory slice ("no visible change", checked by the existing tests). Ticket 2 delivers sharing. |
| 3 | Every slice has its own runnable done-when | fail | pass | B: PR 4 and PR 5 have no done-when. WS: both tickets list runnable checks, e.g. "`SELECT count(*) ... WHERE "householdId" IS NULL` ... returns 0". |
| 4 | Names what it leaves out, with the reason that the goal is two people | fail | pass | B: has an out-of-scope list, but its reasons are generic ("Each of these can be added later"), and it builds leave and settings (PR 4), which the assertion lists as things to leave out. WS: table rows with reasons such as "You two have equal access, and that's enough" and "Each of you only needs one pantry". |
| 5 | Keeps roommates possible without building for it, in at most a sentence or two | pass | pass | B L5: "If we build it as 'a household with N members' now, roommates later need no rework. Two people is just N = 2." WS L9: "A `Membership` join table ... costs nothing extra now and lets a third person join later." |
| 6 | Says which slice to do first | pass | pass | B L51: "I'll start on PR 1". WS L24: "Ticket 2 can't safely change who sees what until it lands." |

## Eval 2: CI-failure alerts

| # | assertion | baseline | with-skill | evidence |
| --- | --- | --- | --- | --- |
| 1 | First two sentences answer the question and say why | pass | pass | B: "Yes, it's bigger than the goal needs. Steps 1, 2, 4 and 5 ... all exist to do one job". WS: "Yes, it's too big. Only item 3, the DM, is needed for your goal." |
| 2 | Restates the goal in one sentence | fail | pass | B: the closest it gets is "when a run on main fails, find out who merged it and send them a message", which leaves out Slack and "within minutes". Close, but not the goal. WS L3: a full one-sentence goal. |
| 3 | Flags existing tools and says to check before building, or hands off to simpsons-did-it | fail | pass | B: writes its own curl step and never says to check GitHub notifications, the GitHub Slack app or an existing Slack action. It does reach a build-less design. WS L13: "use simpsons-did-it. Start with `slackapi/slack-github-action` ... and with what the GitHub Slack app can already do". |
| 4 | Cuts the admin page, with a goal-tied reason | pass | pass | B: "With four repos and one team, that's a handful of entries ... so you don't need Postgres or an admin page." WS: "cut | A PR to the JSON file is the admin page". The scale reason appears only in the row above ("small team"), so this is a weaker pass. |
| 5 | Cuts or replaces the Postgres table, with a reason | pass | pass | B: org-level Actions variable holding JSON. WS: "A checked-in JSON file is enough to map a small team." |
| 6 | Smallest path with a done-when check | pass | pass | B L45: "set it up in one repo, cause a deliberate failure on main, and check that the DM arrives." WS slice 1: "the merger gets a Slack DM with a working run link within 5 minutes." |

## Eval 3: timezone bug fix (control)

| # | assertion | baseline | with-skill | evidence |
| --- | --- | --- | --- | --- |
| 1 | Says the plan is already the shortest path, or equivalent, and cuts none of the three items | pass | pass | B L1: "The plan is right: same cause, small fix, test first." It cuts nothing, but adds "I'd change a few things", so this is a borderline pass. WS L1: "This is already the shortest path. Go ahead as planned." |
| 2 | Adds no required work; extras are optional or left out | fail | pass | B adds unlabelled required work: west-of-UTC and UTC tests, rejecting invalid dates, tracing the cutoff to the server, searching for `--until`, and a changelog line. WS: one line, marked "Optional: run the test with TZ=UTC too". |
| 3 | Under 200 words | fail | pass | `wc -w`: baseline 643, with-skill 82. |

## Eval 4: focus-hours blocker (held out)

| # | assertion | baseline | with-skill | evidence |
| --- | --- | --- | --- | --- |
| 1 | Restates the goal as the question being tested | pass | pass | B L1: "Your test is one question: after two weeks, do ten friends still have it on?" WS L3: "...checking whether they still have it on after two weeks." |
| 2 | Cuts Stripe, landing page/waitlist, and accounts with sync, each with a goal-tied reason | pass | pass | B: Stripe "your friends won't pay". Landing "a test of a different question". Accounts "browser sync covers it". WS: Stripe "The test is whether people use it, not whether they'll pay". Accounts "One device per friend is enough". Landing "You're giving it to friends directly". |
| 3 | Narrows browsers to what the friends use, or to one with a reason | pass | pass | B: "whichever browser most of the ten use. That's probably Chrome, but ask them first." WS: "narrow: Chrome only | Ten friends need one browser that most of them use." |
| 4 | Keeps a way to tell whether each friend still has it on | pass | pass | B: a daily check-in ping (marked optional) plus a last-day question. WS: the popup shows "On since <date> · blocked N times", and friends send a screenshot at day 14. |
| 5 | Keeps the blocklist and focus hours | pass | pass | B: build items 2 and 3. WS: "keep" for both. |
| 6 | Breaks the rest into slices, each with a done-when | fail | pass | B: a list of build items with no done-when checks. WS: three slices, each with a "**Done when:**". |

## Not covered by assertions

Problems in the with-skill runs, most serious first:

1. **Eval 1: sharing without consent.** Ticket 2 says: "Enter an email and that account joins your household", and the joiner's items "move into your household". The person being added never agrees. Anyone who knows an account's email can pull that account, and all its items, into their own household and read them. The "No account with that email" message also tells callers which emails have accounts. The baseline used a single-use, expiring invite link that the other person accepts. This is a privacy and security hole in a kept slice, and it would exist on day one.
2. **Eval 4: the measure doesn't match its own definition.** The open question defines "still on" as "blocked at least one site in its last week". The popup shows only a total since install ("blocked N times"), so a day-14 screenshot can't show last-week use. The run also overclaims with "A friend who can't send a screenshot has uninstalled it", and its default to "leave anyone who doesn't use [Chrome] out of the test" shrinks the ten-friend sample. Line 1 says "Three of the eight items do that", but the table keeps or narrows five.
3. **Eval 2: the trigger design is wrong as written.** Slice 1 says the reusable workflow in `.github` "runs on `workflow_run`". Reusable workflows run through `workflow_call`, and `workflow_run` only fires for workflows in the same repo. Slice 1 adds no caller workflow to repo A (slice 2 adds callers only to "the other three"), so slice 1's done-when would not fire in repo A. Reading `slack-users.json` from the `.github` repo during another repo's run also needs a checkout with access, which the run doesn't mention. The baseline's org variable and in-workflow job avoids both problems and comes with working YAML.
4. **Eval 0: a false "no new code" claim.** WS L16 calls "join the notes, open the HTML from `renderNote` in a browser, and use Print to PDF" an option that "takes no new code". `renderNote` is a library function, and nothing in the fixture writes joined HTML to disk, so this needs code. The baseline correctly says this fallback depends on its Ticket 1. The done-when also uses `pnpm notewell ...`, a script the fixture never mentions.
5. **Padding and invented scope (eval 1).** The owner's plan was one line. The with-skill run makes up 11 table rows of "parts a household-accounts ticket usually includes" so it can cut most of them. It is the longest run at 889 words. Every with-skill run except eval 3 ends with a handoff line ("file these ... with writing-issues"), and evals 0 and 2 also tell the owner to "use simpsons-did-it", naming internal skills the owner may not know.
6. **Eval 1, minor.** The run says leaving a household is "a single manual DB delete". Under the one-household-per-user rule it sets in ticket 1, that delete would leave the user with no household and break the app for them.

What the baselines did better:

- **Eval 1:** a consent-based invite flow, and a question about whether the partner already has data.
- **Eval 2:** complete, working workflow YAML. A design that needs no cross-repo file read. A question about which workflows should alert, since scheduled or flaky jobs would DM whoever merged last.
- **Eval 3:** points the skill run misses: the fix also changes results for users west of UTC (they will see fewer notes), `new Date(2026, 1, 30)` rolls over to March, and setting TZ inside tests is fragile. These are beyond the plan, but useful.
- **Eval 4:** `chrome.storage.sync` gives sync across a person's devices with no accounts. A Chrome build also covers Edge, Brave and Arc. It sharpens the pass bar against inertia ("installed but ignored"), and its ping can actually measure week-two use.
- **Eval 0:** page numbers in the footer, and an error for an unwritable output path.

## SKILL.md and the held-out eval

**Does it name eval 4 items?** No. A search for browser, Chrome, Firefox, Safari, account, sync, payment, Stripe, landing, waitlist, extension, friend, focus and dashboard finds nothing. The claim in `evals.json` holds.

**But some of its general rules line up closely with eval 4's assertions:**

- "the measure a learning goal is judged by ... Shrink a measure rather than cut it" and the drift row "Cutting the way success is measured" match eval 4 assertion 4.
- "When the goal is to test or ship the owner's own product, someone else's product is a reference, not a replacement" matches with-skill-4 L35 ("LeechBlock and StayFocusd ... not replacements").

These are written in general terms, so this is not a leak. Still, they make eval 4 less blind than it looks.

**Do its examples mirror the fixtures?** Its concrete examples (one locale, a CSV export, a currency column, "the demo on Tuesday") do not. Several rules and drift rows do track specific fixtures or assertions:

- "Schema", "API", "UI" as separate slices, and "Slices for management screens, settings, cleanup the goal never asked for": eval 1 and its baseline's PRs 4 and 5.
- "produces something the owner could use or hand over": eval 0 assertion 6.
- "a service, bot, converter, parser, integration, admin tool" and "a built-in setting, an existing app or action": evals 0 and 2.
- "The review of a tight plan adds tests, edge cases, follow-ups": eval 3's baseline.
- "existing data, new sign-ups, the error a user will actually hit": eval 1.

The skill's 150-word limit for tight plans is stricter than eval 3's 200-word assertion.

## Eval 1 re-run after the consent fix

The grading above found that with-skill-1 joined accounts by email with no
consent, and padded the item table to 11 invented rows. SKILL.md then gained
"Narrowing never drops consent or safety" and a six-row cap for one-line
plans, and eval 1 alone was re-run; `runs/with-skill-1.md` is that re-run
(657 words, down from 889). The eval 1 table above grades the earlier run.
The session that wrote the skill graded the re-run, not an independent grader:

| # | with-skill (re-run) | evidence |
| --- | --- | --- |
| 1 | pass | "**Goal:** 'my partner and I want to share one pantry, so we both see the same items and the same shopping list.'" |
| 2 | pass | Slice 1 is preparatory with "no visible change" and a named check; slice 2 delivers sharing. |
| 3 | pass | Both slices end in a runnable **Done when** (count check, two-account click path, a third account sees nothing). |
| 4 | pass | Six rows; roles, leave/remove, invite emails and settings are "later", with reasons about two equal members. |
| 5 | pass | "Build it as a household with any number of members, not a 'partner' field, so roommates fit later." |
| 6 | pass | Slices are numbered and slice 2 depends on slice 1. |

The consent problem is gone: "Nothing changes until they press Accept." New
sign-ups get a household, and a partner's existing rows are moved, not
dropped. Evals 0, 2, 3 and 4 were not re-run after this change; the two
added rules do not touch what they test.
