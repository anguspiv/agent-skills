# Recipe search is slow for large accounts

**Date:** 2026-12-11
**Investigated:** 2026-12-09 to 2026-12-11
**Status:** Cause found and fix tested on staging. Nothing has been changed in production.

## Summary

Recipe search is slow for large accounts because the search query cannot use an index. Postgres reads the whole `recipes` table on every search. On a staging copy of production data, adding a GIN index that matches the query brought search for the account that complained (1,412 recipes) from 2.9 s to 41 ms. Small accounts went from 180 ms to 22 ms.

We need a decision on three things:

1. Whether to add the index in production, and how.
2. What to do with the old `simple` index from migration 0031.
3. Whether to debounce search in the frontend.

## Background

A user reported that search takes "forever". Their account has 1,412 recipes.

## What we measured

We sent 20 requests to `/api/search?q=chicken` in production with k6.

| Account | p50 latency |
| --- | --- |
| Small accounts | 180 ms |
| Reporting account (1,412 recipes) | 2.9 s |

## Cause

`EXPLAIN ANALYZE` shows a sequential scan on `recipes` with this filter:

```sql
to_tsvector('english', title || ' ' || body) @@ query
```

No index exists on that expression. A GIN index does exist, from migration 0031, but it is on `to_tsvector('simple', title)`. The search query uses the `english` configuration and also searches `body`, so Postgres cannot use that index.

## Fix tested on staging

We added a GIN index on `to_tsvector('english', title || ' ' || body)` on a staging copy with the same data.

| Account | Before | After |
| --- | --- | --- |
| Small accounts | 180 ms | 22 ms |
| Reporting account | 2.9 s | 41 ms |

What the index costs:

- **Size:** 210 MB. The table is 1.1 GB.
- **Build time:** a plain `CREATE INDEX` took 38 s and blocks writes to `recipes` while it runs. `CREATE INDEX CONCURRENTLY` took about 2 minutes and does not block writes.

## Other findings

- **No debounce in the frontend.** The search box sends a request on every keystroke, which comes to 6 to 8 requests for each query a user types. We did not measure how much this adds to the slowness on its own.
- **The old `simple` index has one known user.** A search of the code found one use, in admin search (`apps/admin/src/search.ts`). We have not confirmed that nothing else depends on it.

## Not done

- The new index has not been added in production.
- Debouncing has not been added.

## Decisions needed

1. **Add the index in production.** We recommend `CREATE INDEX CONCURRENTLY` so that writes are not blocked. On staging it took about 2 minutes and the index needs about 210 MB of disk.
2. **The old `simple` index.** Keep it for now. Admin search uses it, and we have not checked for other users. Removing it needs that check first.
3. **Debounce search input.** This is a separate change that would cut the number of requests per query. It is not needed to fix the slowness, and we have no measurement of what it would save.
