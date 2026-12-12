# ADR 0009: Store recipe ingredients as structured fields

- Status: Accepted
- Date: 2026-12-10

We store each ingredient as structured `quantity`, `unit`, `item` and `note` fields, plus the original line as `raw`, so that we can scale recipes and build shopping lists. This replaces ADR 0004, which stored each ingredient as one free-text line.

## Context

ADR 0004 kept ingredients as free text so that import was simple and never failed. Free text rules out scaling a recipe and merging ingredients into a shopping list, and both ship in Q1 2027.

We considered:

- A hand-written parser: rejected on the advice of simpsons-did-it, who said to use an existing package instead.
- Parsing with an LLM at import: too slow, it costs money on every import, and its results are not deterministic.

## Decision

We store each ingredient as `{quantity, unit, item, note}` plus the original line in `raw`, and parse lines with the `recipe-ingredient-parser-v3` npm package.

- When the parser cannot read a line, `quantity` and `unit` stay null and the whole line goes in `item`.
- `raw` is always kept, so no ingredient text is lost.
- Migration: backfill every existing ingredient row by running the parser on it, keeping its `raw` line.

## Consequences

- Scaling recipes and merging shopping lists become possible for every ingredient the parser can read.
- A line the parser cannot read still imports, but with no quantity or unit it cannot be scaled.
- The ingredient data depends on `recipe-ingredient-parser-v3`, a new dependency.
- The backfill is one-off work that touches every existing ingredient row.
