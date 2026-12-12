The shopping list now merges lines for the same item when their units convert, so "2 cups flour" and "1 cup flour" become one line. The original lines stay visible under a "from N recipes" toggle, so a user can still see where each amount came from.

Closes #88

## Decide

1. Volume and mass never merge, so "1 cup flour" and "100 g flour" stay two lines. The plan said to merge all flour, but that needs a density for each ingredient, which this change does not add. Ship without densities? Default: yes, because the issue's case (two volume amounts) is fixed and a density table is a separate piece of work.

## What to check

- Items match by normalized name: lowercase, and singular via the `pluralize` package. "egg" and "eggs" merge; "flour" and "all-purpose flour" stay separate.
- Units merge only within one group. Volume: tsp, tbsp, cup, ml, l. Mass: g, kg, oz, lb. "2 cups flour" and "1 cup flour" merge; "1 cup flour" and "100 g flour" do not.
- The merged amount shows at 2 significant figures in the largest sensible unit: 3 tsp shows as 1 tbsp.
- Each merged line has a "from N recipes" toggle that lists the original lines.

## Verified

- `pnpm test`: 312 pass. `merge.test.ts` adds 14 merge cases, including incompatible units staying separate.
- `pnpm typecheck`: clean.
- `pnpm lint`: clean.
- Browser, "Sunday batch" fixture account: the shopping list went from 23 lines to 15.

## Follow-ups

- Metric or imperial preference per user: #91.

<details><summary>Commands and files</summary>

Commands:

```sh
pnpm test
pnpm typecheck
pnpm lint
```

Files:

- `packages/core/src/shopping/merge.ts` (new, 120 lines)
- `packages/core/src/shopping/merge.test.ts`
- `packages/core/src/units/convert.ts` (new, 80 lines)
- `packages/core/src/units/table.ts` (new)
- `apps/web/src/components/ShoppingList.tsx`
- `apps/web/src/components/ShoppingLineSources.tsx` (new)

</details>

Reply on 1, then merge when green.
