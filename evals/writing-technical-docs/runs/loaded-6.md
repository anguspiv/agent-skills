# How sync works

This page explains how recipe-box keeps recipes in sync between the browser and the server, for anyone about to change `packages/sync`. Every local edit is written to IndexedDB twice in one transaction: once to the `recipes` table and once as a mutation row in the `outbox` table. A worker loop sends the outbox to the server, and the server keeps the last write per field, where "last" means last to reach the server, not last typed.

## The design choice

ADR 0007 chose IndexedDB through Dexie, a mutation queue, and last-write-wins per field, with no sync server.

## Writing an edit

Every local edit runs one Dexie transaction that writes to two tables:

- the `recipes` table, so the UI updates at once;
- the `outbox` table, as one row with the fields `id`, `recipeId`, `field`, `value` and `clientTime`.

Because both writes share one transaction, an edit lands in both tables or in neither.

## Sending the outbox

The worker loop in `packages/sync/src/flush.ts` sends `outbox` rows in order, oldest first, to `POST /api/mutations`, in batches of up to 50 rows. The worker loop handles each response like this:

| response | what the worker loop does |
| --- | --- |
| HTTP 200 | Deletes the sent rows from `outbox`. |
| network error | Backs off and retries: 1 s, 2 s, 4 s and so on, capped at 60 s. |
| HTTP 409 for a row | The server's value won. Drops that row and pulls that recipe fresh. |

## How the server resolves conflicts

The server applies a mutation only if the field's server `updated_at` is older than the mutation's arrival. When the server applies a mutation, it stamps `updated_at` with server time. The server uses `clientTime` only for logging, never to decide a conflict. So the last write is the last one to reach the server, not the last one typed.

## Pulling changes

On app start and every 5 minutes, the client calls `GET /api/changes?since=<cursor>`, which returns the recipes changed since the cursor. The client overwrites its local rows with them, except for any field that still has pending `outbox` rows for the same recipe and field. The client keeps its local value for those fields.

## Images

Images are never stored locally.

## Mistakes to avoid

- Write every edit to `recipes` and `outbox` in the same Dexie transaction. An edit written only to `recipes` never syncs.
- Never compare `clientTime` to decide a conflict. `clientTime` comes from the client's clock, and the server decides by arrival, using server time.

## Test a change

`packages/sync` has a fake server in `test/fake-server.ts`. Run the sync tests with:

```sh
pnpm --filter sync test
```
