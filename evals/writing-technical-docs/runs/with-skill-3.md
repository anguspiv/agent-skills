# Recipe search is slow: no index matches the search query

Search is slow for large accounts because the search query scans the whole
`recipes` table: no index matches the expression it filters on. Adding a GIN
index on that expression cut the 1,412-recipe account from 2.9 s to 41 ms on
a staging copy. We recommend adding the index in production with
`CREATE INDEX CONCURRENTLY`.

Status: the index was tested on a staging copy with the same data only.
Nothing has changed in production, and the frontend has no debounce yet.

## Decisions

1. Add the new search index in production? Recommended: yes, with
   `CREATE INDEX CONCURRENTLY`, because the index removes the full table
   scan and made small accounts faster too, 180 ms to 22 ms. A plain
   `CREATE INDEX` locks the `recipes` table for writes while it builds (38 s
   on staging); the concurrent build took about 2 minutes on staging and
   took no lock. The index adds 210 MB next to a 1.1 GB table.

   ```sql
   CREATE INDEX CONCURRENTLY <index-name>
     ON recipes USING GIN (to_tsvector('english', title || ' ' || body));
   ```

2. Drop the old `simple` index from migration 0031? Recommended: no, keep
   it for now, because admin search in `apps/admin/src/search.ts` uses it.
   A grep found only that one use.
3. Add a debounce to the search box? Recommended: yes, as a separate change
   after the index, because the frontend sends a search on every keystroke,
   6 to 8 requests for each query typed. Its effect on load is not
   measured yet.

## Findings

Production search on `/api/search?q=chicken` is about 16 times slower for
the 1,412-recipe account than for small accounts.

| Account | Production p50, no new index | Staging copy, with new index |
| --- | --- | --- |
| 1,412 recipes | 2.9 s | 41 ms |
| Small accounts | 180 ms | 22 ms |

Production figures are k6 p50 over 20 requests per account.

`EXPLAIN ANALYZE` on the search query shows a sequential scan on `recipes`
with the filter `to_tsvector('english', title || ' ' || body) @@ query`.
The table has one GIN index, from migration 0031, but it is on
`to_tsvector('simple', title)`. The query uses the `english` text search
configuration and both columns, so Postgres cannot use that index.

| Index build on the staging copy | Time | Write lock on `recipes` |
| --- | --- | --- |
| `CREATE INDEX` | 38 s | yes |
| `CREATE INDEX CONCURRENTLY` | about 2 min | no |

## Not yet known

- How long the concurrent build takes in production. The staging copy has
  the same data and took about 2 minutes; watch the production run to
  confirm.
- How much load the missing debounce adds. Compare request count and p50
  with and without a debounce.
- Whether anything besides admin search uses the old `simple` index.
  Check its usage statistics in production before dropping it.

## Method

The investigation ran from December 9 to 11, after a user with 1,412 recipes
reported that search takes "forever".

- Load: k6 against production `/api/search?q=chicken`, as above.
- Query plan: `EXPLAIN ANALYZE` on the search query.
- Fix test: the GIN index above on a staging copy, then the same search.
- Other uses of the old index: a grep of the repository.

<!-- note to requester -->

- `<index-name>` is a placeholder; pick a name that fits the migration
  naming in the repository. The SQL is built from the index expression in
  the notes, not copied from a tested command.
- The notes give no percentile or request count for the staging runs, and
  do not say whether the 2.9 s "before" figure was measured on staging or
  carried over from production. Confirm before sharing the table.
- The notes do not say where `EXPLAIN ANALYZE` ran, so the Method section
  leaves it unstated. "Check the query statistics" for the old index is a
  suggestion of mine, not from the notes.
- Added fact: `CREATE INDEX CONCURRENTLY` cannot run inside a transaction,
  so check that the migration tool does not wrap it in one.
