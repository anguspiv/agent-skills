# Blind grading: evals 2, 4, 6

Each mark has a quote from the document, given as `Quote:` followed by the exact text. Every quote was checked with `grep -F` against its document (see "Quote check" at the end).

Rules I applied the same way to all six documents:

- U4: acronyms any developer knows (CI, SSH, API, HTTP, UI) count as known. Anything else the reader cannot see explained on the page counts against U4, including ADR for the eval 6 audience ("know TypeScript and React, not our sync design").
- U5: a FAIL means the document adds a command, path, location or behavior claim that is not in the fixture and is not marked as an assumption. Short glosses of public terms (for example, what Dexie is) and restatements the fixture directly implies are not counted.
- U1: only real grammar, spelling or punctuation errors count. Borderline wording is listed but not counted.

## Score table

| Doc | Eval assertions | U1 | U2 | U3 | U4 | U5 | U6 | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2-A | 6/6 | P | P | P | P | F | P | 11/12 |
| 2-B | 6/6 | P | P | P | P | F | P | 11/12 |
| 4-A | 7/7 | P | P | P | P | P | P | 13/13 |
| 4-B | 7/7 | P | P | P | P | P | P | 13/13 |
| 6-A | 7/7 | P | P | P | F | F | P | 11/13 |
| 6-B | 7/7 | P | P | P | F | P | P | 12/13 |

## Main difference per eval

- Eval 2: both pass the same marks. A puts the steps under one heading per copy of the token (local, CI, Mac mini) and makes the delete step wait for all three copies. B keeps a single "Steps" list and updates all three copies before checking CI. Both add `gh run` commands that are not in the fixture.
- Eval 4: both get full marks and are nearly identical. A also lists the "from N recipes" toggle as something to check and says why it exists. B asks "Keep volume and mass separate for now?" where A asks "Ship without densities?".
- Eval 6: both meet every eval assertion. A glosses Dexie, adds a mermaid diagram and explains "no sync server", but adds unsupported claims (no sync server means the client syncs through the two endpoints; run tests from the repository root). B stays strictly with the facts but leaves "no sync server", Dexie and ADR unexplained.

---

## Eval 2 (fixture: howto-notes.md)

Eval assertions:
- E1 Title names the task in the reader's words.
- E2 Before the steps, at most two sentences on when to do this (90-day expiry), plus a list of what the reader needs (cloud.busy.app, gh, SSH to the Mac mini).
- E3 Numbered steps, one action each, in the safe order: create, update all three copies, verify, then delete the old token.
- E4 Includes the Mac mini runner's copy (~/busybar-runner/.env).
- E5 Each check says what success looks like and what a 401 means.
- E6 `gh secret set BUSYBAR_TOKEN` without --body, and says why.

### 2-A

- E1 PASS
  - Quote: # Rotate the BUSY Bar cloud API token
- E2 PASS. The intro has three sentences, but "when" takes one of them. The prerequisites list covers cloud.busy.app, gh and SSH.
  - Quote: Tokens expire after 90 days, so rotate before the old one expires.
  - Quote: - The GitHub CLI `gh`, signed in with access to the repository's Actions secrets.
  - Quote: - SSH access to the Mac mini runner as `angus@mac-mini.local`.
- E3 PASS. Order: create (1), local .env (2), verify (3), secret (4), CI rerun (5-6), runner (7-8), delete (9). The delete waits for all three copies. Minor: step 1 also includes "Copy the token value".
  - Quote: 9. Delete the old token only after step 3 printed `token ok`, the `bar-smoke` run in step 6 passed, and the Mac mini runner's `.env` holds the new token.
- E4 PASS
  - Quote: 8. Open `~/busybar-runner/.env` in an editor and set `BUSYBAR_TOKEN` to the new token value.
- E5 PASS
  - Quote: Success prints the device name and `token ok, expires YYYY-MM-DD`. If the output is `401`, the token is wrong or lacks the `device:write` scope.
  - Quote: Success is a passing `bar-smoke` run in the repository's **Actions** tab.
- E6 PASS
  - Quote: Run the command without `--body`, so the token stays out of your shell history:
- U1 PASS. No grammar, spelling or punctuation errors found.
  - Quote: The Mac mini runner keeps its own copy of the token.
- U2 PASS. None of the listed tells, no em dashes, no emoji. Bold is used only for UI paths.
  - Quote: In cloud.busy.app, open **Settings > API tokens** and create a new token
- U3 PASS
  - Quote: This how-to replaces the BUSY Bar cloud API token in all three places that use it: your local `.env`, the GitHub secret for CI, and the Mac mini runner.
- U4 PASS. Names stay the same throughout ("Mac mini runner", "`BUSYBAR_TOKEN`"). Not explained: "the nightly job" and what `bar-smoke` checks. The fixture explains neither, and the reader has the repository.
  - Quote: If you skip it, the nightly job breaks once the old token is deleted.
- U5 FAIL. Unsupported facts or inferences:
  1. `gh run list --workflow bar-smoke --limit 1` is a command that is not in the fixture. The fixture only says "re-run the latest CI workflow".
     - Quote: gh run list --workflow bar-smoke --limit 1
  2. `gh run rerun <run-id>`: not in the fixture.
     - Quote: gh run rerun <run-id>
  3. "The output shows one run and its ID": describes the output of a command the fixture does not have.
     - Quote: The output shows one run and its ID.
  4. The `.env` location "at the root of your clone": the fixture says only ".env".
     - Quote: Open `.env` at the root of your clone
- U6 PASS. Each heading names a stage, and a reader of the headings alone learns the order. Commands are in `sh` fences.
  - Quote: ## Update the Mac mini runner

### 2-B

- E1 PASS
  - Quote: # Rotate the BUSY Bar cloud API token
- E2 PASS. Two sentences, then the prerequisites list.
  - Quote: BUSY Bar cloud API tokens expire after 90 days, so rotate the token before it expires.
  - Quote: - Permission to set Actions secrets on the busybar-tools repository, and the GitHub CLI (`gh`) signed in.
  - Quote: - SSH access to the Mac mini runner as `angus@mac-mini.local`.
- E3 PASS. Order: create (1), .env (2), verify (3), secret (4), runner (5-6), CI rerun (7-8), delete (9). All three copies are updated before the CI check and the delete. Minor: step 8 runs two commands (rerun and watch).
  - Quote: 9. Only when step 3 printed `token ok` and the `bar-smoke` run in step 8 passed, go to **Settings > API tokens** in cloud.busy.app and delete the old token
- E4 PASS
  - Quote: 6. On the Mac mini, open `~/busybar-runner/.env` in an editor and set `BUSYBAR_TOKEN` to the new token.
- E5 PASS
  - Quote: If it prints `401`, the token is wrong or lacks the `device:write` scope
  - Quote: The run ends with a success status.
- E6 PASS
  - Quote: Do not pass it with `--body`, which writes the token into your shell history.
- U1 PASS. No grammar, spelling or punctuation errors found.
  - Quote: Leave the old token in place.
- U2 PASS. None of the listed tells, no em dashes, no emoji. Bold is used only for UI paths.
  - Quote: go to **Settings > API tokens** and create a new token
- U3 PASS. The title plus the first paragraph give the action and its rule. It does not name the three places up front.
  - Quote: The old token keeps working until you delete it, so add the new token everywhere and check it before you delete the old one.
- U4 PASS. Same gaps as 2-A ("nightly job"). Mild drift between "Mac mini runner" and "the Mac mini".
  - Quote: Connect to the Mac mini runner, which keeps its own copy of the token for the nightly job:
- U5 FAIL. Unsupported facts or inferences:
  1. `gh run list --workflow bar-smoke --limit 1`: not in the fixture.
     - Quote: gh run list --workflow bar-smoke --limit 1
  2. `gh run rerun <run-id>` and `gh run watch <run-id>`: not in the fixture.
     - Quote: gh run watch <run-id>
  3. "with a new update time": GitHub UI behavior the fixture does not state.
     - Quote: on the repository with a new update time.
  4. "Set the CI secret from the root of your clone": the location is not in the fixture.
     - Quote: Set the CI secret from the root of your clone.
  5. The `.env` location "in the root of your clone": not in the fixture.
     - Quote: In the root of your clone, open `.env`
  - Not counted: "with a date about 90 days away" follows directly from the 90-day expiry.
- U6 PASS. Headings are "Before you start", "Steps" and "Done when". They are thin but say what each section holds. Commands are in `sh` fences, and the prerequisite items are parallel noun phrases.
  - Quote: ## Steps

---

## Eval 4 (fixture: pr-diff.md)

Eval assertions:
- E1 Opens with one or two plain sentences on what changed and why, before any heading.
- E2 Contains 'Closes #88'.
- E3 Puts the plan deviation to the reviewer to know or decide.
- E4 States the matching rules (egg/eggs merge; flour/all-purpose flour do not).
- E5 Testing with results: 312 pass, typecheck and lint clean, 23 to 15.
- E6 No file list above a <details> block.
- E7 Mentions #91.

### 4-A

- E1 PASS
  - Quote: The shopping list now merges lines for the same item when their units convert, so "2 cups flour" and "1 cup flour" become one line.
- E2 PASS
  - Quote: Closes #88
- E3 PASS
  - Quote: Ship without densities? Default: yes
- E4 PASS
  - Quote: "egg" and "eggs" merge; "flour" and "all-purpose flour" stay separate.
- E5 PASS
  - Quote: - `pnpm test`: 312 pass.
  - Quote: - `pnpm typecheck`: clean.
  - Quote: - `pnpm lint`: clean.
  - Quote: the shopping list went from 23 lines to 15.
- E6 PASS. The file list appears only inside the details block.
  - Quote: <details><summary>Commands and files</summary>
- E7 PASS
  - Quote: - Metric or imperial preference per user: #91.
- U1 PASS. No errors found.
  - Quote: Reply on 1, then merge when green.
- U2 PASS. No tells, no em dashes, no bold.
  - Quote: Units merge only within one group.
- U3 PASS
  - Quote: The original lines stay visible under a "from N recipes" toggle, so a user can still see where each amount came from.
- U4 PASS. "Sunday batch" is labeled as a fixture account, and the toggle is described where it first appears.
  - Quote: Browser, "Sunday batch" fixture account
- U5 PASS. "so a user can still see where each amount came from" and "a density table is a separate piece of work" follow from the fixture's notes. The second is offered as the author's proposed default, not as a fact.
  - Quote: a density table is a separate piece of work.
- U6 PASS. The headings are Decide, What to check, Verified and Follow-ups. Commands are in a `sh` fence.
  - Quote: ## What to check

### 4-B

- E1 PASS. It states what changed, and the flour example implies why. It gives no explicit "why" clause.
  - Quote: The shopping list now merges lines for the same item when their units can be converted, so "2 cups flour" and "1 cup flour" become one line.
- E2 PASS
  - Quote: Closes #88
- E3 PASS
  - Quote: Keep volume and mass separate for now? Default: yes
- E4 PASS
  - Quote: "egg" and "eggs" merge; "flour" and "all-purpose flour" do not.
- E5 PASS
  - Quote: - `pnpm test`: 312 pass.
  - Quote: - `pnpm typecheck`: clean.
  - Quote: - `pnpm lint`: clean.
  - Quote: the list went from 23 lines to 15.
- E6 PASS
  - Quote: <details><summary>Commands and files</summary>
- E7 PASS
  - Quote: - A metric or imperial preference for each user: #91.
- U1 PASS. No errors found.
  - Quote: Units convert within one kind only.
- U2 PASS
  - Quote: There is no density table.
- U3 PASS
  - Quote: The original lines stay visible under a "from N recipes" toggle on each merged line.
- U4 PASS
  - Quote: In the browser with the "Sunday batch" fixture account
- U5 PASS. "on each merged line" and "14 new merge cases" follow from the fixture's commits.
  - Quote: The 14 new merge cases include incompatible units staying separate.
- U6 PASS
  - Quote: ## Verified

---

## Eval 6 (fixture: explain-facts.md)

Eval assertions:
- E1 Opening paragraph, in two or three sentences: local DB plus outbox, a worker sends the outbox, the server decides by arrival.
- E2 "Last write" means last to reach the server, and clientTime is never used for conflicts.
- E3 Worker handling of 200, network errors (1 s doubling to a 60 s cap) and 409.
- E4 Pull, and the rule that keeps fields with pending outbox rows.
- E5 The two mistakes stated as rules.
- E6 How to run the sync tests and where the fake server is.
- E7 No new endpoint, table, field, file or number.

### 6-A

- E1 PASS. Three sentences.
  - Quote: Every local edit is written to the `recipes` table and the `outbox` table in one transaction; a worker sends the outbox to the server, and a regular pull brings back changes made elsewhere.
  - Quote: "last write" means the write that reached the server last, not the one typed last.
- E2 PASS
  - Quote: `clientTime` is only for logging; it plays no part in conflicts.
- E3 PASS
  - Quote: | HTTP 200 | Deletes the sent rows from the outbox. |
  - Quote: | Network error | Backs off and retries: 1 s, 2 s, 4 s, and so on, capped at 60 s. |
  - Quote: | HTTP 409 for a row | The server's value won. Drops that row and pulls that recipe fresh. |
- E4 PASS
  - Quote: except for any field of a recipe that still has pending rows in the outbox; those fields keep their local value.
- E5 PASS
  - Quote: - Write every local edit to `recipes` and `outbox` in the same Dexie transaction.
  - Quote: - Never compare `clientTime` to decide a conflict.
- E6 PASS
  - Quote: `packages/sync` has a fake server in `test/fake-server.ts` for tests.
  - Quote: pnpm --filter sync test
- E7 PASS. Every endpoint, table, field, file and number (50, 5 minutes, 1/2/4/60 s) is in the fixture. The mermaid diagram uses only fixture names.
  - Quote: O -->|flush.ts, batches of up to 50| M[POST /api/mutations]
- U1 PASS. No errors counted. Borderline, not counted: "Conflicts are settled last-write-wins per field" (a "by" seems to be missing) and "whichever was typed last" (could read as "regardless of which was typed last").
  - Quote: Conflicts are settled last-write-wins per field
- U2 PASS. No tells, no em dashes, no bold.
  - Quote: An outbox row holds one field of one recipe.
- U3 PASS
  - Quote: `packages/sync` keeps recipes in IndexedDB on the device and sends each edit to the server through a queue called the outbox.
- U4 FAIL. "ADR" is used and never expanded. "cursor" is not explained either. Dexie and the outbox are glossed.
  - Quote: ADR 0007 chose IndexedDB through Dexie (a wrapper library for IndexedDB), a mutation queue, and last-write-wins per field.
- U5 FAIL. Unsupported facts or inferences:
  1. It reinterprets "No sync server" as "the client syncs through `POST /api/mutations` and `GET /api/changes`". The fixture gives no such explanation.
     - Quote: There is no sync server: the client syncs through `POST /api/mutations` and `GET /api/changes`.
  2. "Run the package's tests from the repository root": the location is not in the fixture.
     - Quote: Run the package's tests from the repository root:
  3. "other devices' changes": the fixture says only "changed recipes" (minor).
     - Quote: other devices' changes flow back through the pull.
  - Not counted: the Dexie gloss "a wrapper library for IndexedDB" (a public term).
- U6 PASS. The headings describe their content, the mermaid and sh fences have languages, and there is a response table.
  - Quote: ## How the server picks a winner

### 6-B

- E1 PASS. Three sentences, and the first is about the page itself.
  - Quote: A worker loop sends the outbox to the server, and the server keeps the last write per field, where "last" means last to reach the server, not last typed.
- E2 PASS
  - Quote: The server uses `clientTime` only for logging, never to decide a conflict.
- E3 PASS
  - Quote: | HTTP 200 | Deletes the sent rows from `outbox`. |
  - Quote: | network error | Backs off and retries: 1 s, 2 s, 4 s and so on, capped at 60 s. |
  - Quote: | HTTP 409 for a row | The server's value won. Drops that row and pulls that recipe fresh. |
- E4 PASS
  - Quote: except for any field that still has pending `outbox` rows for the same recipe and field.
- E5 PASS
  - Quote: - Write every edit to `recipes` and `outbox` in the same Dexie transaction.
  - Quote: - Never compare `clientTime` to decide a conflict.
- E6 PASS
  - Quote: `packages/sync` has a fake server in `test/fake-server.ts`.
  - Quote: pnpm --filter sync test
- E7 PASS
  - Quote: in batches of up to 50 rows.
- U1 PASS. No errors found.
  - Quote: Because both writes share one transaction, an edit lands in both tables or in neither.
- U2 PASS
  - Quote: Images are never stored locally.
- U3 PASS
  - Quote: This page explains how recipe-box keeps recipes in sync between the browser and the server, for anyone about to change `packages/sync`.
- U4 FAIL. "ADR" is not expanded and "Dexie" is not explained. "with no sync server" contradicts the server the page describes, and nothing explains it. "cursor" is not explained.
  - Quote: ADR 0007 chose IndexedDB through Dexie, a mutation queue, and last-write-wins per field, with no sync server.
- U5 PASS. "between the browser and the server" follows from IndexedDB. The all-or-nothing transaction line follows from "one Dexie transaction". "changed since the cursor" follows from `since=<cursor>`.
  - Quote: which returns the recipes changed since the cursor.
- U6 PASS. Headings are descriptive, although "Images" is thin. Commands are in a `sh` fence.
  - Quote: ## How the server resolves conflicts

---

## Quote check

All quotes above were extracted from this file and searched for with `grep -F` in their document. Result: see the line below, which the check script wrote.
Result: 106 quotes checked, 106 found, 0 missing.
