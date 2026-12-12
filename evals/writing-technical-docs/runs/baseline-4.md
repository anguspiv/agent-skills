## Merge matching ingredient lines in the shopping list

Fixes #88.

The shopping list showed "2 cups flour" and "1 cup flour" as two separate lines. This PR merges lines for the same item when their units can be converted into each other, so those two lines now show as "3 cups flour".

### What changes

- **Merging** (`packages/core/src/shopping/merge.ts`): lines are combined when they have the same item and units of the same kind.
- **Unit conversion** (`packages/core/src/units/convert.ts`, `packages/core/src/units/table.ts`): a conversion table for volume (tsp, tbsp, cup, ml, l) and mass (g, kg, oz, lb).
- **Source lines** (`apps/web/src/components/ShoppingLineSources.tsx`, `ShoppingList.tsx`): each merged line has a "from N recipes" toggle that shows the original lines.

### How merging works

- **Item matching.** Item names are lowercased and made singular with the `pluralize` package before comparing. "egg" and "eggs" merge. "flour" and "all-purpose flour" do not.
- **Units.** Volume merges with volume and mass merges with mass. Volume and mass never merge with each other, so "1 cup flour" and "100 g flour" stay as two lines.
- **Display.** Merged amounts are rounded to 2 significant figures and shown in the largest sensible unit. For example, 3 tsp shows as 1 tbsp.

### Differs from the plan

The plan said to merge all flour lines. Merging volume with mass needs a density for each ingredient, which we don't have, so this PR leaves it out.

### Testing

- `pnpm test`: 312 tests pass, including 14 new cases for merging. These cover incompatible units staying separate.
- `pnpm typecheck` and `pnpm lint`: clean.
- Checked by hand in the browser with the "Sunday batch" fixture account. Its list went from 23 lines to 15.

### Not in this PR

- A metric or imperial preference for each user. This is tracked in #91.
