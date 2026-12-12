The shopping list now merges ingredient lines that name the same item in compatible units, so "2 cups flour" and "1 cup flour" become one line. The original lines stay visible under a "from N recipes" toggle.

Closes #88

## Decide

1. Volume and mass never merge with each other, so "1 cup flour" and "100 g flour" stay two lines. The plan said "merge all flour". Ship without merging across volume and mass? Default: yes, because that merge needs a density for each ingredient and this branch has no density table.

## What to check

- Items match by normalized name: lowercase, and singular via the `pluralize` package. "egg" and "eggs" merge; "flour" and "all-purpose flour" stay separate.
- Units convert within volume (tsp, tbsp, cup, ml, l) and within mass (g, kg, oz, lb).
- The merged amount shows 2 significant figures in the largest sensible unit: 3 tsp shows as 1 tbsp.
- The "from N recipes" toggle under a merged line shows the original lines.

## Verified

- `pnpm test`: 312 pass, including 14 new merge cases (incompatible units stay separate).
- `pnpm typecheck`: clean.
- `pnpm lint`: clean.
- In the browser with the "Sunday batch" fixture account: the shopping list went from 23 lines to 15.

## Follow-ups

- Metric or imperial user preference: #91.

<details><summary>Commands and files</summary>

```sh
pnpm test
pnpm typecheck
pnpm lint
```

- `packages/core/src/shopping/merge.ts` (new, 120 lines)
- `packages/core/src/shopping/merge.test.ts`
- `packages/core/src/units/convert.ts` (new, 80 lines)
- `packages/core/src/units/table.ts` (new)
- `apps/web/src/components/ShoppingList.tsx`
- `apps/web/src/components/ShoppingLineSources.tsx` (new)

</details>

Reply on 1, then merge when green.
