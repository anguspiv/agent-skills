Branch: feat/shopping-list-merge (recipe-box). Issue #88: "Shopping list shows '2 cups flour' and '1 cup flour' as two lines".

Commits:
- feat(shopping): merge ingredient lines with same item and compatible units
- feat(units): add unit conversion table (volume: tsp/tbsp/cup/ml/l, mass: g/kg/oz/lb)
- test(shopping): 14 cases for merge, incl. incompatible units stay separate
- fix(shopping): keep original lines visible under a "from N recipes" toggle

Files changed: packages/core/src/shopping/merge.ts (new, 120 lines), packages/core/src/units/convert.ts (new, 80 lines), packages/core/src/units/table.ts (new), packages/core/src/shopping/merge.test.ts, apps/web/src/components/ShoppingList.tsx, apps/web/src/components/ShoppingLineSources.tsx (new)

Notes from the agent that did the work:
- volume and mass never merge with each other (no density table). "1 cup flour" + "100 g flour" stays two lines. Plan said "merge all flour" but that needs densities per ingredient; left out.
- items match by normalized item name (lowercase, singular via `pluralize` pkg). "egg" and "eggs" merge. "flour" and "all-purpose flour" do NOT merge.
- display rounds to 2 significant figures in the largest sensible unit (3 tsp -> 1 tbsp).
- ran: pnpm test (312 pass), pnpm typecheck clean, pnpm lint clean. manually checked in browser with the "Sunday batch" fixture account: 23 lines -> 15.
- not done: metric/imperial user preference (follow-up issue #91).
