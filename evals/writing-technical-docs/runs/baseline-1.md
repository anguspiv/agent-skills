# ADR 0009: Store recipe ingredients as structured fields

- Status: Accepted
- Date: 2026-12-10
- Supersedes: [ADR 0004](0004-store-recipe-ingredients-as-free-text.md)

## Context

ADR 0004 stores each ingredient as one free-text line and does not parse quantity, unit or item. That kept import simple, but it rules out recipe scaling and shopping-list merging. Both features are planned for Q1, so ingredients need a structured form.

## Decision

Each ingredient is stored with these fields:

| Field      | Contents                                                        |
|------------|-----------------------------------------------------------------|
| `quantity` | Parsed amount, or null if the parser can't find one             |
| `unit`     | Parsed unit, or null if the parser can't find one               |
| `item`     | The ingredient. If the line can't be parsed, the whole line goes here |
| `note`     | Extra text such as "sifted"                                     |
| `raw`      | The original line, exactly as imported                          |

For example, `"2 cups flour, sifted"` becomes quantity `2`, unit `cups`, item `flour`, note `sifted`, and `raw` keeps `"2 cups flour, sifted"`.

We parse with the `recipe-ingredient-parser-v3` npm package, both at import and in the migration.

Migration: run the parser over every existing ingredient row to fill in the new fields. Each row's current text is copied into `raw` unchanged.

## Alternatives considered

- **Write our own parser.** Rejected on simpsons-did-it's recommendation to use the existing package.
- **Have an LLM parse ingredients at import.** Rejected because it makes import slow, costs money for every import, and gives different results for the same input.

## Consequences

- Recipe scaling and shopping-list merging become possible.
- No data is lost. `raw` always holds the original line, so we can re-parse later or fall back to showing it.
- Import still never fails: a line the parser can't handle is stored with null quantity and unit and the whole line in `item`.
- Lines stored that way can't be scaled or merged. How the scaling and shopping-list features show them is still to be decided.
- We now depend on `recipe-ingredient-parser-v3`. Its output becomes stored data, so upgrading it can change how new imports are parsed compared with existing rows.

---

## Note to the owner: what to do with ADR 0004

**Don't delete or rewrite ADR 0004.** Leave its Context, Decision and Consequences exactly as they are, because they record why we chose free text in August.

**Change only its status line** to say it has been superseded and to link the new ADR:

```
- Status: Superseded by [ADR 0009](0009-store-recipe-ingredients-as-structured-fields.md)
```

Without this change, someone who opens 0004 has no sign that it no longer applies. In append-only ADR repos, the status line is normally the one field you're allowed to edit. If your repo doesn't even allow that, leave 0004 completely untouched. ADR 0009's `Supersedes` line still records the link, though only in one direction.

Commit the status change in the same commit as ADR 0009, so there's never a point where one exists without the other.

Check these before you commit:

1. **The reason the hand-written parser was rejected.** Your notes only say that simpsons-did-it recommended the package. "Someone said so" won't mean much to a future reader. If there was a real reason (for example, the package already handles fractions and unit synonyms), put it in that bullet.
2. **The file names.** I assumed `0004-store-recipe-ingredients-as-free-text.md` and `0009-store-recipe-ingredients-as-structured-fields.md`. Change the links if your naming is different.
3. **The date.** I used 2026-12-10, the date of your notes. Change it if you'd rather use the merge date.
4. **"Q1".** I left it as you wrote it. Add the year (presumably 2027) if the ADR should still make sense out of context.
