# Slow recipe search: investigation report

**Dates investigated:** December 9–11, 2026
**Audience:** Angus and the recipe-box team
**Status:** Fix tested on staging only. Nothing has been changed in production.

## Summary

Recipe search is slow because the search query has no matching index, so Postgres scans the whole `recipes` table on every search. Adding a GIN index on the expression the query uses made the large account's search about 70 times faster on a staging copy of production data (2.9 s to 41 ms). We need a decision on whether to apply the index in production, and on two related items: the old search index and the missing debounce in the frontend.

## The complaint

A user reported that search takes "forever." Their account has 1,412 recipes.

## What we measured

We reproduced the problem in production with k6, sending 20 requests per case to `/api/search?q=chicken`:

| Account | p50 latency |
| --- | --- |
| Small accounts | 180 ms |
| The reporting account (1,412 recipes) | 2.9 s |

## Cause

`EXPLAIN ANALYZE` shows a sequential scan on `recipes` with this filter:

```sql
to_tsvector('english', title || ' ' || body) @@ query
```

No index exists on that expression. There is a GIN index from migration 0031, but it is on `to_tsvector('simple', title)`. Postgres can't use it for this query because the text search configuration (`simple` versus `english`) and the indexed columns are different.

## Fix tested on staging

On a staging copy with the same data, we added this index:

```sql
CREATE INDEX ON recipes USING GIN (to_tsvector('english', title || ' ' || body));
```

| Account | Before | After |
| --- | --- | --- |
| Small accounts | 180 ms | 22 ms |
| The reporting account | 2.9 s | 41 ms |

Cost of the index on staging:

- **Size:** 210 MB, against a table size of 1.1 GB.
- **Build time with a plain `CREATE INDEX`:** 38 s. The table is locked for writes during the build.
- **Build time with `CREATE INDEX CONCURRENTLY`:** about 2 minutes, with no write lock.

These timings come from staging. We haven't measured how long the build takes in production.

## Other findings

- **No debounce on search input.** The frontend sends a search request on every keystroke, so one typed query produces 6 to 8 requests. We didn't measure how much this adds to the load or to the latency users see.
- **The old `simple` index has another user.** A code search found one use of it, in admin search (`apps/admin/src/search.ts`). We haven't confirmed that nothing else depends on it.

## Not done

- The new index has not been applied in production.
- The debounce has not been added.

## Decisions needed

1. **Apply the new index in production?** We recommend `CREATE INDEX CONCURRENTLY`, which avoids the write lock. It took about 2 minutes on staging and adds about 210 MB of storage.
2. **What to do with the old `simple` index from migration 0031.** Keep it for now, since admin search uses it. Dropping it would need a check of admin search and any other users first.
3. **Add a debounce to the search input?** This would cut the 6 to 8 requests per typed query to roughly one. Its effect on latency is unmeasured, and it is independent of the index change.
