Investigation notes (agent scratch), recipe-box, "search is slow" complaint, Dec 9-11.

- complaint: user says search takes "forever", account has 1,412 recipes.
- reproduced on prod: /api/search?q=chicken p50 180 ms for small accounts, 2.9 s for that account. measured with 20 requests each via k6.
- EXPLAIN ANALYZE shows seq scan on recipes, filter `to_tsvector('english', title || ' ' || body) @@ query`. no index on the expression. there IS a GIN index but on `to_tsvector('simple', title)` from migration 0031, which the query doesn't use since config differs.
- tried: added GIN index on to_tsvector('english', title || ' ' || body) on a staging copy w/ same data -> 2.9 s down to 41 ms for the big account. small accounts 180 -> 22 ms.
- index build on staging took 38 s, table locked for writes if not CONCURRENTLY. CREATE INDEX CONCURRENTLY takes ~2 min on staging, no lock.
- index size 210 MB vs table 1.1 GB.
- also noticed: frontend fires a search on every keystroke, no debounce. 6-8 requests per query typed. didn't measure the impact of that separately.
- not sure if the old 'simple' index is used by anything else; grep found one use in admin search (apps/admin/src/search.ts).
- not done: haven't applied to prod. haven't added debounce.
Write this up as a short report for Angus and the team to decide next steps. It goes in docs/reports/.
