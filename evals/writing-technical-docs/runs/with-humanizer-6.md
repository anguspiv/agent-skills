# How sync works

Recipe-box keeps recipes in the browser in IndexedDB (through Dexie) and syncs them with a mutation queue: every local edit lands in the `recipes` table and, in the same transaction, as a row in the `outbox` table. A worker sends outbox rows to the server, and the server resolves conflicts with last-write-wins per field, where "last" means last to reach the server. Read this before you change anything in `packages/sync`.

ADR 0007 records the choice of this design, which has no sync server.

## The parts

| Part | What it does |
| --- | --- |
| `recipes` table (Dexie) | Holds the local copy the UI reads, so an edit shows at once. |
| `outbox` table (Dexie) | Holds one row per pending edit: `{id, recipeId, field, value, clientTime}`. |
| Worker loop, `packages/sync/src/flush.ts` | Sends outbox rows to `POST /api/mutations`. |
| `POST /api/mutations` | Applies each mutation by the last-write-wins rule. |
| `GET /api/changes?since=<cursor>` | Returns recipes that changed since the cursor. |

Images are never stored locally.

## Writing a local edit

Each edit is written twice, in one Dexie transaction: to the `recipes` table and as a row in the `outbox` table.

## Pushing edits: the worker loop

The worker loop in `packages/sync/src/flush.ts` sends outbox rows in order, oldest first, to `POST /api/mutations`, in batches of up to 50.

- On HTTP 200, the worker deletes the sent rows from the `outbox` table.
- On a network error, the worker backs off: 1 s, 2 s, 4 s and so on, capped at 60 s.
- On HTTP 409 for a row, the server's value won. The worker drops that row and pulls that recipe fresh.

## How the server resolves conflicts

The server applies a mutation only if the field's server `updated_at` is older than the moment the mutation arrives, and it stamps `updated_at` with server time. `clientTime` is only for logging. So "last write" means the last mutation to reach the server, not the last one typed: an edit made offline at 09:00 and sent at 10:00 beats an edit made and sent at 09:30.

## Pulling changes

On app start and every 5 minutes, the client calls `GET /api/changes?since=<cursor>` and overwrites its local `recipes` rows with the changed recipes. The one exception: when the `outbox` table still has pending rows for a recipe and field, the client keeps its local value for that field.

## Rules for changing sync

- Write every edit to the `recipes` table and the `outbox` table in the same Dexie transaction. An edit written only to `recipes` never syncs.
- Never compare `clientTime` to decide a conflict. A client's clock can be wrong; the server's `updated_at` decides.

## Testing a change

`packages/sync` has a fake server in `test/fake-server.ts`. Run the sync tests with:

```sh
pnpm --filter sync test
```

A run with no failing tests is the bar for a sync change.
