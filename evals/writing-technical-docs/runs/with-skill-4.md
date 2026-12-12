The shopping list now merges lines for the same item when their units can be converted, so "2 cups flour" and "1 cup flour" show as one line of 3 cups. The original lines stay visible under a "from N recipes" toggle, so a cook can still see which recipe asked for what.

Closes #88

## What to check

- **Items match by name** after lowercasing and singularizing. "egg" and "eggs" merge; "flour" and "all-purpose flour" do not.
- **Units convert within one kind.** Volume converts among tsp, tbsp, cup, ml and l; mass converts among g, kg, oz and lb.
- **Volume and mass never merge.** "1 cup flour" and "100 g flour" stay two lines.
- **Totals round** to 2 significant figures in the largest sensible unit: 3 tsp shows as 1 tbsp.

## You decide

1. The plan said to merge all flour, whatever the unit. Merging a cup with grams needs a density for each ingredient, so this branch leaves volume and mass as separate lines. Ship without densities? Default: yes; a wrong density gives a wrong amount, and two honest lines are safer.

## Verified

- Unit tests pass, 312 of 312, including 14 new merge cases.
- Typecheck and lint are clean.
- In the browser, the "Sunday batch" fixture account's shopping list drops from 23 lines to 15.

## Not in this PR

A metric or imperial preference for each user is follow-up #91.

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

Item names are singularized with the `pluralize` package.

</details>
<!-- note to requester -->
- The source does not say whether `pluralize` is a new dependency; no `package.json` or lockfile is in the file list, so check before merging.
- "Typecheck and lint are clean" and the 23-to-15 result come from the working agent's notes; I did not rerun them.
