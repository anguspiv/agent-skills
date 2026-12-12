# Recipe search: slow on large accounts because no index matches the query

Search on `/api/search` scans every row of `recipes` because no index matches its full-text expression, so an account with 1,412 recipes waits 2.9 s (p50) for results. Adding a GIN index on `to_tsvector('english', title || ' ' || body)` brought the same search down to 41 ms on a staging copy with the same data. We recommend building that index on production with `CREATE INDEX CONCURRENTLY`.

Status: the index is tested on staging only. Production has no new index and the web frontend has no debounce.

## Decisions

1. Add the GIN index to production? Default: yes, built with `CREATE INDEX CONCURRENTLY`, because it does not lock `recipes` for writes. Risk: the index adds 210 MB of disk, and `CREATE INDEX CONCURRENTLY` cannot run inside a transaction, so the migration must run it outside one.

   ```sql
   CREATE INDEX CONCURRENTLY <index-name>
     ON recipes USING GIN (to_tsvector('english', title || ' ' || body));
   ```

2. Keep the existing GIN index on `to_tsvector('simple', title)` from migration 0031? Default: yes, because admin search in `apps/admin/src/search.ts` uses it. A grep found that one use; other uses outside the repository are not ruled out.

3. Debounce search in the frontend? Default: yes, as a separate change, because the frontend sends a request on every keystroke, 6 to 8 requests per query typed. The effect on load and response time is not measured.

## Findings

The public search query filters on `to_tsvector('english', title || ' ' || body) @@ query`. `EXPLAIN ANALYZE` shows a sequential scan on `recipes` with that filter. The only full-text index, from migration 0031, is on `to_tsvector('simple', title)`. Postgres does not use it because the text search configuration (`simple` against `english`) and the columns differ.

Search for `q=chicken`:

| account | before, production (p50) | after, staging with the new index |
| --- | --- | --- |
| 1,412 recipes | 2.9 s | 41 ms |
| small accounts | 180 ms | 22 ms |

| index build on staging | time | write lock on `recipes` |
| --- | --- | --- |
| `CREATE INDEX` | 38 s | yes |
| `CREATE INDEX CONCURRENTLY` | about 2 min | no |

## Not yet known

- Build time on production: staging timings may not match. A concurrent build on a staging copy under production-like write load would show it.
- How many recipes the "small accounts" had: the notes do not record it. Re-running k6 against named accounts would fix this.
- What the keystroke requests cost: measure request count and p50 with and without a debounce.
- Whether anything outside this repository uses the `simple` index: check `pg_stat_user_indexes` (`idx_scan`) on production over a few days.

## Method

Investigated 2026-12-09 to 2026-12-11 after a user with 1,412 recipes reported slow search. Production timings are p50 of 20 requests per account to `/api/search?q=chicken`, sent with k6. The query plan came from `EXPLAIN ANALYZE`. The index was then added to a staging copy with the same data and the search re-timed; the notes do not record the percentile or request count of the staging runs.
