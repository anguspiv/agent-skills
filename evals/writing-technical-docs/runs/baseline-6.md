# How sync works

This page explains how recipe-box keeps a device's recipes in step with the server. Read it before you change anything in `packages/sync`. It assumes you know TypeScript and React but not the sync design.

## The short version

Recipe-box has no sync server. Each client keeps its data in IndexedDB (through Dexie), queues every edit as a mutation, and sends the queue to the API. Conflicts are settled per field, and the last write wins. ADR 0007 records this choice.

The one rule to keep in mind: **"last write" means the last write to reach the server, not the last one typed.** The server decides by its own clock. The client's clock never settles a conflict.

## The pieces

| Piece | Where | What it does |
| --- | --- | --- |
| `recipes` table | Dexie (IndexedDB) | Local copy of the recipes. The UI reads from it. |
| `outbox` table | Dexie (IndexedDB) | Edits not yet sent to the server, one row per field change. |
| Flush worker | `packages/sync/src/flush.ts` | Sends outbox rows to the server. |
| `POST /api/mutations` | Server | Takes a batch of mutations and applies them. |
| `GET /api/changes?since=<cursor>` | Server | Returns recipes that changed since the cursor. |

Images are never stored locally.

## Life of an edit

### 1. Write locally, twice, in one transaction

Each local edit is written in one Dexie transaction to two places:

- the `recipes` table, so the UI updates at once
- the `outbox` table, as a row of this shape:

```ts
{ id, recipeId, field, value, clientTime }
```

The transaction makes both writes succeed or fail together. An edit that changes `recipes` but adds no outbox row shows up on this device and never reaches the server.

### 2. Flush the outbox

The worker loop in `packages/sync/src/flush.ts` sends outbox rows in order, oldest first, to `POST /api/mutations`, up to 50 rows per batch. What it does next depends on the response:

| Response | What the worker does |
| --- | --- |
| HTTP 200 | Deletes the sent rows from the outbox. |
| Network error | Backs off and retries: 1 s, 2 s, 4 s, and so on, doubling up to a cap of 60 s. |
| HTTP 409 for a row | The server's value won. The worker drops that row and pulls that recipe fresh. |

### 3. The server applies or rejects each mutation

The server applies a mutation only if that field's server-side `updated_at` is older than the time the mutation arrived. When it applies one, it stamps `updated_at` with server time.

`clientTime` plays no part in this. It is there only for logging. Device clocks can be wrong or out of step, so a client-side timestamp cannot order writes from different devices. This is why "last write wins" means last to arrive at the server.

## Pulling changes from the server

On app start and every 5 minutes, the client calls `GET /api/changes?since=<cursor>`, which returns the recipes that changed. The client then overwrites its local rows with the server's versions, with one exception: if the outbox still has pending rows for a recipe and field, the client keeps its local value for that field.

That exception stops a pull from wiping out an edit the user has made but the worker has not sent yet. The pending edit goes out on the next flush, and the server decides between the two values in the usual way.

## Common mistakes

These come up again and again in pull requests:

- **Writing to `recipes` without an outbox row.** The UI shows the change, so it looks like it worked, but the edit never syncs. Every local edit must write both rows in the same Dexie transaction.
- **Comparing `clientTime` to decide a conflict.** It uses the wrong clock. Only the server's `updated_at`, stamped with server time, decides which write wins. If you need to know whether the server kept a value, act on the 409 response, not on timestamps.

## Testing your changes

`packages/sync` has a fake server in `test/fake-server.ts` for tests to run against. Run the package's tests with:

```sh
pnpm --filter sync test
```
