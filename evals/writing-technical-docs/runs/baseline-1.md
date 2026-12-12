# ADR 0009: Store recipe ingredients as structured fields

- Status: Accepted
- Date: 2026-12-10
- Supersedes: ADR 0004

## Context

ADR 0004 stores each ingredient as one free-text line (for example `"2 cups flour, sifted"`) and does not parse quantity, unit or item. That made import trivial, but it rules out scaling a recipe and merging ingredients into a shopping list.

We are building recipe scaling and shopping lists in Q1, and both need quantity, unit and item as separate values.

Options considered:

1. **Parse with the `recipe-ingredient-parser-v3` npm package.** Chosen.
2. **Write our own parser.** Rejected in favour of the existing package.
3. **Parse with an LLM at import time.** Rejected: it is slow, costs money on every import, and is non-deterministic, so the same line can parse differently on different imports.

## Decision

Each ingredient is stored as structured fields plus the original line:

| Field      | Contents                                            |
|------------|-----------------------------------------------------|
| `quantity` | Parsed quantity, or null                            |
| `unit`     | Parsed unit, or null                                |
| `item`     | Parsed item; the whole line if parsing fails        |
| `note`     | Parsed note (for example "sifted")                  |
| `raw`      | The original line, exactly as entered or imported   |

- Ingredients are parsed with `recipe-ingredient-parser-v3`.
- If the parser cannot parse a line, `quantity` and `unit` are null and the whole line goes into `item`.
- `raw` is always kept, so the original text is never lost.
- Existing rows are backfilled by running the parser over every stored ingredient line and keeping that line as `raw`.

## Consequences

- Recipe scaling and shopping-list merging become possible for parsed ingredients.
- Lines the parser cannot handle have no quantity or unit, so they cannot be scaled and can only be merged by matching `item` text.
- Import still never fails: an unparseable line is stored, just without structure.
- Because `raw` is kept, we can re-run a better parser later, or fix a bad parse, without losing data.
- We depend on a third-party package for parsing; its accuracy limits how well scaling and shopping lists work.
- Parsing is deterministic, with no per-import cost.
- A one-time backfill migration has to run over all existing ingredient rows.
