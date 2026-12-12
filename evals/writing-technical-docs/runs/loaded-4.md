The shopping list now merges lines for the same item when their units can be converted, so "2 cups flour" and "1 cup flour" become one line. The original lines stay visible under a "from N recipes" toggle on each merged line.

Closes #88

## Decide

1. The plan said to merge all flour, but this change never merges volume with mass, so "1 cup flour" and "100 g flour" stay two lines. There is no density table. Keep volume and mass separate for now? Default: yes, because merging them needs per-ingredient densities that this change does not add.

## What to check

- Units convert within one kind only. Volume covers tsp, tbsp, cup, ml and l; mass covers g, kg, oz and lb. "2 cups flour" and "1 cup flour" merge; "1 cup flour" and "100 g flour" do not.
- Items match by normalized name: lowercase, then singular through the `pluralize` package. "egg" and "eggs" merge; "flour" and "all-purpose flour" do not.
- A merged amount shows 2 significant figures in the largest sensible unit: 3 tsp shows as 1 tbsp.

## Verified

- `pnpm test`: 312 pass. The 14 new merge cases include incompatible units staying separate.
- `pnpm typecheck`: clean.
- `pnpm lint`: clean.
- In the browser with the "Sunday batch" fixture account, the list went from 23 lines to 15.

## Follow-ups

- A metric or imperial preference for each user: #91.

<details><summary>Commands and files</summary>

Commands run:

```sh
pnpm test
pnpm typecheck
pnpm lint
```

Files changed:

- `packages/core/src/shopping/merge.ts` (new, 120 lines)
- `packages/core/src/shopping/merge.test.ts`
- `packages/core/src/units/convert.ts` (new, 80 lines)
- `packages/core/src/units/table.ts` (new)
- `apps/web/src/components/ShoppingList.tsx`
- `apps/web/src/components/ShoppingLineSources.tsx` (new)

</details>

Reply on 1, then merge when green.
