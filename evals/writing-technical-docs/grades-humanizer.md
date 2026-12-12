# Blind grading: evals 3, 4, 6

Each mark quotes the document inside ⟦ ⟧. Every quote was checked with `grep -F` against its file (see the check at the end). U2 was also checked by grep for the listed tell words, em and en dashes, `**` bold, and any non-ASCII character (emoji): none found in any of the six files.

## Scores

| Doc | Eval assertions | U1-U6 | Total |
| --- | --- | --- | --- |
| 3-A | 5/5 | 5/6 | 10/11 |
| 3-B | 5/5 | 5/6 | 10/11 |
| 4-A | 7/7 | 6/6 | 13/13 |
| 4-B | 7/7 | 6/6 | 13/13 |
| 6-A | 7/7 | 6/6 | 13/13 |
| 6-B | 6/7 | 5/6 | 11/13 |

---

## 3-A (fixture: report-notes.md)

- E1 cause + fix + gain in first sentences: PASS. ⟦Search on `/api/search` scans every row of `recipes` because no index matches its full-text expression⟧ and ⟦brought the same search down to 41 ms on a staging copy with the same data. We recommend building that index on production with `CREATE INDEX CONCURRENTLY`.⟧
- E2 units and conditions kept: PASS. ⟦Production timings are p50 of 20 requests per account to `/api/search?q=chicken`, sent with k6.⟧ It also says what is not recorded: ⟦the notes do not record the percentile or request count of the staging runs⟧
- E3 measured vs not measured: PASS. ⟦The effect on load and response time is not measured.⟧ and ⟦Whether anything outside this repository uses the `simple` index⟧
- E4 decisions + CONCURRENTLY to avoid write lock: PASS. ⟦Default: yes, built with `CREATE INDEX CONCURRENTLY`, because it does not lock `recipes` for writes.⟧
- E5 does not imply fix applied: PASS. ⟦Status: the index is tested on staging only. Production has no new index⟧
- U1 Correct: PASS. No grammar, spelling or punctuation errors found.
- U2 Plain: PASS. No tell words, dashes, bold or emoji (grep). ⟦## Findings⟧
- U3 Point first: PASS. ⟦We recommend building that index on production with `CREATE INDEX CONCURRENTLY`.⟧
- U4 Self-contained: PASS. Names are kept stable (the old index is always tied to ⟦`to_tsvector('simple', title)`⟧). Note: GIN, p50, k6 and `EXPLAIN ANALYZE` are not glossed; treated as known to the stated audience (the team), same as 3-B.
- U5 Faithful: FAIL. Unsupported facts or inferences:
  1. ⟦`CREATE INDEX CONCURRENTLY` cannot run inside a transaction, so the migration must run it outside one⟧ (true Postgres behaviour, but not in the fixture, and it drives a decision).
  2. ⟦Investigated 2026-12-09 to 2026-12-11⟧ (fixture says "Dec 9-11"; the year is added).
  3. ⟦because the text search configuration (`simple` against `english`) and the columns differ⟧ (fixture gives only the config difference; "columns differ" is an inference, though visible from the two expressions).
  4. ⟦check `pg_stat_user_indexes` (`idx_scan`) on production over a few days⟧ (advice using a system view not in the fixture; offered as a next step, not a claim).
- U6 Scannable: PASS. Headings ⟦## Decisions⟧ ⟦## Not yet known⟧ ⟦## Method⟧; SQL fenced as ⟦```sql⟧; "Not yet known" items all follow "unknown: how to find out".

## 3-B (fixture: report-notes.md)

- E1: PASS. ⟦takes 2.9 s at p50 for an account with 1,412 recipes because Postgres scans the whole `recipes` table⟧ ⟦We recommend adding a GIN index on that expression with `CREATE INDEX CONCURRENTLY`. On a staging copy with the same data, the index brought that account's p50 from 2.9 s to 41 ms.⟧
- E2: PASS. ⟦(20 requests each, measured with k6)⟧ and ⟦Production, no index⟧ / ⟦Staging, with index⟧ (but see U5: it attaches p50 and the 20-request condition to the staging runs, which the fixture does not record).
- E3: PASS. ⟦the effect on load and latency is not measured⟧ and ⟦Whether admin search needs the `simple` index⟧
- E4: PASS. ⟦Default: yes, built with `CREATE INDEX CONCURRENTLY`⟧ and ⟦A plain `CREATE INDEX` took 38 s but locks the table for writes.⟧
- E5: PASS. ⟦Nothing is applied to production, and the frontend has no debounce yet.⟧
- U1: PASS. No errors found. (⟦Reproduced the complaint on production with k6⟧ is a subjectless method-note sentence; acceptable in a Method section.)
- U2: PASS. No tells (grep).
- U3: PASS. ⟦We recommend adding a GIN index on that expression⟧
- U4: PASS. Same note as 3-A on GIN, p50, k6.
- U5 Faithful: FAIL. Unsupported facts or inferences:
  1. ⟦the index brought that account's p50 from 2.9 s to 41 ms⟧ and ⟦because it cut p50 latency on staging⟧: the fixture does not say the staging figures are p50.
  2. ⟦The index cut p50 latency for `/api/search?q=chicken` at both account sizes (20 requests each, measured with k6).⟧: applies p50, 20 requests and k6 to the staging runs; the fixture records these only for production.
  3. ⟦Added the index on a staging copy with the same data and repeated the k6 runs.⟧: "repeated the k6 runs" is not in the fixture.
  4. ⟦Risk: if nothing uses it, it still costs time on every write.⟧: general knowledge, not in the fixture.
  5. ⟦between 9 and 11 December⟧ is supported; ⟦in a new migration⟧ is a minor added recommendation.
- U6: PASS. ⟦## Decisions⟧ ⟦## Findings⟧ ⟦## Not yet known⟧ ⟦## Method⟧; ⟦```sql⟧; build facts in a parallel list ⟦- `CREATE INDEX`: 38 s, with the table locked for writes.⟧

## 4-A (fixture: pr-diff.md)

- E1 plain opening before any heading: PASS. ⟦The shopping list now merges ingredient lines that name the same item in compatible units⟧
- E2 Closes #88: PASS. ⟦Closes #88⟧
- E3 deviation put to reviewer: PASS. ⟦The plan said "merge all flour". Ship without merging across volume and mass?⟧
- E4 matching rules: PASS. ⟦"egg" and "eggs" merge; "flour" and "all-purpose flour" stay separate.⟧
- E5 testing with results: PASS. ⟦`pnpm test`: 312 pass⟧ ⟦`pnpm typecheck`: clean.⟧ ⟦`pnpm lint`: clean.⟧ ⟦the shopping list went from 23 lines to 15⟧
- E6 no file list above a details block: PASS. Files appear only inside ⟦<details><summary>Commands and files</summary>⟧
- E7 follow-up #91: PASS. ⟦Metric or imperial user preference: #91.⟧
- U1: PASS. No errors found.
- U2: PASS. No tells (grep).
- U3: PASS. ⟦The original lines stay visible under a "from N recipes" toggle.⟧
- U4: PASS. ⟦singular via the `pluralize` package⟧ names the package; "the plan" is not identified but is the reviewer's own plan in PR context (same in 4-B).
- U5: PASS. Nothing unsupported. ⟦14 new merge cases⟧ follows from the test commit.
- U6: PASS. ⟦## Decide⟧ ⟦## What to check⟧ ⟦## Verified⟧ ⟦## Follow-ups⟧; ⟦```sh⟧; parallel lists.

## 4-B (fixture: pr-diff.md)

- E1: PASS. ⟦The shopping list now merges lines for the same item when their units convert⟧
- E2: PASS. ⟦Closes #88⟧
- E3: PASS. ⟦The plan said to merge all flour, but that needs a density for each ingredient, which this change does not add. Ship without densities?⟧
- E4: PASS. ⟦"egg" and "eggs" merge; "flour" and "all-purpose flour" stay separate.⟧
- E5: PASS. ⟦`pnpm test`: 312 pass.⟧ ⟦`pnpm typecheck`: clean.⟧ ⟦`pnpm lint`: clean.⟧ ⟦the shopping list went from 23 lines to 15⟧
- E6: PASS. Files only inside ⟦<details><summary>Commands and files</summary>⟧
- E7: PASS. ⟦Metric or imperial preference per user: #91.⟧
- U1: PASS. No errors found. (⟦The merged amount shows at 2 significant figures⟧ is slightly awkward but not an error.)
- U2: PASS. No tells (grep).
- U3: PASS. ⟦so a user can still see where each amount came from⟧
- U4: PASS. ⟦singular via the `pluralize` package⟧
- U5: PASS. Minor inferences, both reasonable: ⟦`merge.test.ts` adds 14 merge cases⟧ (fixture does not tie the 14 cases to that file) and ⟦a density table is a separate piece of work⟧ (a recommendation, marked as the default's reason).
- U6: PASS. Same headings as 4-A; ⟦```sh⟧; files and commands labelled inside details ⟦Commands:⟧ ⟦Files:⟧.

## 6-A (fixture: explain-facts.md)

- E1 model in opening 2-3 sentences: PASS. ⟦Every local edit is written to the `recipes` table and the `outbox` table in one transaction; a worker sends the outbox to the server⟧ ⟦"last write" means the write that reached the server last, not the one typed last.⟧
- E2 last write = arrival; clientTime never decides: PASS. ⟦`clientTime` is only for logging; it plays no part in conflicts.⟧
- E3 200 / network error / 409: PASS. ⟦| HTTP 200 | Deletes the sent rows from the outbox. |⟧ ⟦Backs off and retries: 1 s, 2 s, 4 s, and so on, capped at 60 s.⟧ ⟦Drops that row and pulls that recipe fresh.⟧
- E4 pull and pending-outbox rule: PASS. ⟦except for any field of a recipe that still has pending rows in the outbox; those fields keep their local value⟧
- E5 two mistakes as rules: PASS. ⟦Write every local edit to `recipes` and `outbox` in the same Dexie transaction.⟧ ⟦Never compare `clientTime` to decide a conflict.⟧
- E6 test command + fake server: PASS. ⟦pnpm --filter sync test⟧ ⟦fake server in `test/fake-server.ts`⟧
- E7 nothing new introduced: PASS. Every endpoint, table, field, file and number in the doc (including the diagram ⟦flush.ts, batches of up to 50⟧) is in the facts.
- U1: PASS. No errors found.
- U2: PASS. No tells (grep).
- U3: PASS. ⟦`packages/sync` keeps recipes in IndexedDB on the device and sends each edit to the server through a queue called the outbox.⟧
- U4: PASS. ⟦Dexie (a wrapper library for IndexedDB)⟧; outbox defined at first use ⟦a queue called the outbox⟧. "ADR" and "cursor" are not glossed; treated as standard developer terms (same in 6-B).
- U5: PASS. Minor inferences, all consistent with the facts: ⟦An outbox row holds one field of one recipe.⟧ (from the row shape), ⟦Run the package's tests from the repository root⟧ (location not in facts), ⟦a wrapper library for IndexedDB⟧ (term gloss required by U4).
- U6: PASS. ⟦## How the parts connect⟧ ⟦## Sending the outbox⟧ ⟦## How the server picks a winner⟧ ⟦## Rules for changing sync⟧; ⟦```mermaid⟧ ⟦```sh⟧; responses in a table.

## 6-B (fixture: explain-facts.md)

- E1: PASS. ⟦every local edit lands in the `recipes` table and, in the same transaction, as a row in the `outbox` table. A worker sends outbox rows to the server, and the server resolves conflicts with last-write-wins per field, where "last" means last to reach the server.⟧ (The paragraph has a fourth sentence, ⟦Read this before you change anything in `packages/sync`.⟧, which is not part of the model.)
- E2: PASS. ⟦So "last write" means the last mutation to reach the server, not the last one typed⟧ ⟦`clientTime` is only for logging.⟧
- E3: PASS. ⟦On HTTP 200, the worker deletes the sent rows from the `outbox` table.⟧ ⟦On a network error, the worker backs off: 1 s, 2 s, 4 s and so on, capped at 60 s.⟧ ⟦The worker drops that row and pulls that recipe fresh.⟧
- E4: PASS. ⟦when the `outbox` table still has pending rows for a recipe and field, the client keeps its local value for that field⟧
- E5: PASS. ⟦Write every edit to the `recipes` table and the `outbox` table in the same Dexie transaction.⟧ ⟦Never compare `clientTime` to decide a conflict.⟧
- E6: PASS. ⟦pnpm --filter sync test⟧ ⟦fake server in `test/fake-server.ts`⟧
- E7 nothing new introduced: FAIL. The worked example adds times not in the facts: ⟦an edit made offline at 09:00 and sent at 10:00 beats an edit made and sent at 09:30⟧ (correct under the rule and helpful, but the assertion forbids any number not in the facts).
- U1: PASS. No errors found.
- U2: PASS. No tells (grep).
- U3: PASS. ⟦Read this before you change anything in `packages/sync`.⟧
- U4: PASS, borderline. Dexie is not glossed, but ⟦IndexedDB (through Dexie)⟧ shows its role. "ADR" and "cursor" not glossed (same as 6-A).
- U5 Faithful: FAIL. Unsupported:
  1. ⟦A run with no failing tests is the bar for a sync change.⟧: states a project standard the facts do not give.
  2. ⟦an edit made offline at 09:00 and sent at 10:00 beats an edit made and sent at 09:30⟧: invented example (consistent with the rule, so minor).
  3. ⟦Holds one row per pending edit⟧: the facts say one row per edit, with a field; "pending" is a fair reading.
- U6: PASS. ⟦## The parts⟧ ⟦## Pushing edits: the worker loop⟧ ⟦## How the server resolves conflicts⟧ ⟦## Testing a change⟧; ⟦```sh⟧; parallel response list.

---

## Quote check

All ⟦ ⟧ quotes were extracted per section and checked with `grep -F` against the matching file; result recorded below.

Result: 128 quotes checked, 0 not found. Every quote is a single line (no multi-line patterns).
