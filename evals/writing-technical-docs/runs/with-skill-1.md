# ADR 0009: Store recipe ingredients as structured fields

- Status: Accepted
- Date: 2026-12-10
- Supersedes: [ADR 0004](0004-store-ingredients-as-free-text.md)

We now store each ingredient as structured fields and keep the original line, because recipe scaling and shopping lists ship in Q1 and free-text ingredients cannot support them.

## Context

ADR 0004 stored each ingredient as one free-text line, such as `"2 cups flour, sifted"`, and parsed nothing. That made import simple, but it ruled out scaling a recipe and merging ingredients into a shopping list. Both features are planned for Q1.

We considered:

- **A hand-written parser.** Rejected because simpsons-did-it said to use the package instead.
- **An LLM parse at import.** Rejected because it is too slow, costs money on every import, and gives different results for the same line.

## Decision

We store each ingredient as `{quantity, unit, item, note}` plus `raw`, the original line, and fill the fields with the `recipe-ingredient-parser-v3` npm package.

- **Raw line.** `raw` keeps the line exactly as imported, so no ingredient text is ever lost.
- **Lines the parser cannot read.** `quantity` and `unit` stay null, and the whole line goes in `item`.
- **Migration.** A backfill runs the parser over every existing ingredient row and keeps each row's original line in `raw`.

## Consequences

- Scaling a recipe and merging shopping lists become possible for every ingredient the parser reads.
- An ingredient the parser cannot read has no quantity or unit, so it cannot be scaled or merged; it still shows its full text.
- Import still does not fail on a line it cannot parse, because that line falls back to `item`.
- The app depends on `recipe-ingredient-parser-v3`, and parsing quality is only as good as that package.
- The backfill touches every existing ingredient row once.

<!-- note to requester -->

ADR 0009 is ready to commit; ADR 0004 needs one edit and nothing else.

- **ADR 0004.** ADRs here are append-only, so leave its body as it is. Change only its status line to `- Status: Superseded by [ADR 0009](0009-store-ingredients-as-structured-fields.md)`.
- **File names.** I guessed `0004-store-ingredients-as-free-text.md` and `0009-store-ingredients-as-structured-fields.md`. Fix both links if the repository names ADR files differently.
- **Hand-written parser.** Your notes give who decided (simpsons-did-it), not why. What was the reason? Default: the package already handles the cases we need. I can put that in the line once you confirm it.
- **Date.** I used 2026-12-10, the date on your notes. Change it if the decision date differs.
- **When to revisit.** Your notes name no condition, so the ADR has none. A parse-failure rate after the backfill would be a natural trigger if you want one.
