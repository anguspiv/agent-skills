# Recipe search is slow for large accounts: the full-text query has no matching index

Search on `/api/search` takes 2.9 s at p50 for an account with 1,412 recipes because Postgres scans the whole `recipes` table: no index matches the query's `to_tsvector('english', title || ' ' || body)` expression. We recommend adding a GIN index on that expression with `CREATE INDEX CONCURRENTLY`. On a staging copy with the same data, the index brought that account's p50 from 2.9 s to 41 ms.

Status: the index was tested on staging only. Nothing is applied to production, and the frontend has no debounce yet.

## Decisions

1. Add the GIN index in production? Default: yes, built with `CREATE INDEX CONCURRENTLY`, because it cut p50 latency on staging for both small and large accounts ([Findings](#findings)). Risk: the index is 210 MB next to a 1.1 GB table, and the concurrent build took about 2 minutes on staging. A plain `CREATE INDEX` took 38 s but locks the table for writes. The command, in a new migration:

   ```sql
   CREATE INDEX CONCURRENTLY <index-name>
     ON recipes
     USING GIN (to_tsvector('english', title || ' ' || body));
   ```

2. Keep the old `to_tsvector('simple', title)` GIN index from migration 0031? Default: keep it, because admin search in `apps/admin/src/search.ts` may use it. Risk: if nothing uses it, it still costs time on every write. Check how admin search queries before dropping it.
3. Add a debounce to the search box? Default: measure first, then decide, because the frontend sends a search on every keystroke (6 to 8 requests for each query typed) but the effect on load and latency is not measured.

## Findings

The index cut p50 latency for `/api/search?q=chicken` at both account sizes (20 requests each, measured with k6).

| Account | Production, no index | Staging, with index |
| --- | --- | --- |
| Small accounts | 180 ms | 22 ms |
| Account with 1,412 recipes | 2.9 s | 41 ms |

`EXPLAIN ANALYZE` shows a sequential scan on `recipes` with the filter `to_tsvector('english', title || ' ' || body) @@ query`. The existing GIN index from migration 0031 is on `to_tsvector('simple', title)`. The query does not use it because the text search configuration differs (`simple` against `english`).

Building the new index on staging:

- `CREATE INDEX`: 38 s, with the table locked for writes.
- `CREATE INDEX CONCURRENTLY`: about 2 minutes, with no lock.
- Index size: 210 MB. Table size: 1.1 GB.

## Not yet known

- How long the concurrent build takes in production: time it when it runs.
- Whether admin search needs the `simple` index: a grep found one use, in `apps/admin/src/search.ts`; run `EXPLAIN ANALYZE` on the admin search query.
- The cost of searching on every keystroke: measure request counts and latency with and without a debounce.
- Latency at p95 and above: only p50 was measured.

## Method

Reproduced the complaint on production with k6, 20 requests each to `/api/search?q=chicken` for small accounts and the 1,412-recipe account, between 9 and 11 December. Read the plan with `EXPLAIN ANALYZE`. Added the index on a staging copy with the same data and repeated the k6 runs.
