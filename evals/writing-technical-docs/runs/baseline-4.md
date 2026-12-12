Closes #88.

The shopping list now merges lines for the same item when their units can be converted to each other, so "2 cups flour" and "1 cup flour" become one line: "3 cups flour". The original lines are still there under a "from N recipes" toggle on the merged line.

On the "Sunday batch" fixture account, the list goes from 23 lines to 15.

## What merges and what doesn't

- **Same item, same kind of unit:** merges. Volume units (tsp, tbsp, cup, ml, l) convert to each other, and so do mass units (g, kg, oz, lb).
- **Volume plus mass:** does not merge. "1 cup flour" and "100 g flour" stay two lines. The plan said to merge all flour, but converting between volume and mass needs a density for each ingredient, and this PR doesn't add one.
- **Item names** are matched after lowercasing and singularizing with the `pluralize` package. "egg" and "eggs" merge. "flour" and "all-purpose flour" do not.

Merged amounts are shown rounded to 2 significant figures, in the largest unit that makes sense (3 tsp shows as 1 tbsp).

## Changes

- `packages/core/src/units/table.ts`, `convert.ts` (new): the unit conversion table and conversion functions.
- `packages/core/src/shopping/merge.ts` (new): groups lines by normalized item name and sums amounts when units are compatible.
- `packages/core/src/shopping/merge.test.ts`: 14 cases, including incompatible units staying separate.
- `apps/web/src/components/ShoppingList.tsx`: renders merged lines.
- `apps/web/src/components/ShoppingLineSources.tsx` (new): the "from N recipes" toggle that shows the original lines.

## Testing

- `pnpm test`: 312 passing
- `pnpm typecheck` and `pnpm lint`: clean
- Checked by hand in the browser with the "Sunday batch" fixture account (23 lines down to 15).

## Not in this PR

- Volume-to-mass merging (needs per-ingredient densities).
- A metric/imperial preference for display units. Tracked in #91.

## For review

The item-name matching is the part most likely to surprise users. It's deliberately strict, so "flour" and "all-purpose flour" stay separate. Please say if you think it should be looser.
