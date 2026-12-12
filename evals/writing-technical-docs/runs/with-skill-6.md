# How sync works in recipe-box

Every edit is saved locally first and sent to the server later. The app writes each edit to IndexedDB, queues it in an outbox, and a worker loop sends the queue to the server. Conflicts resolve per field, and the last write to reach the server wins. Read this page before you change anything in `packages/sync`.

## The design and why

ADR 0007 chose three parts: IndexedDB through Dexie for local storage, a mutation queue, and last-write-wins per field. ADR 0007 also chose to have no sync server. The rest of this page follows one edit through those parts.

```mermaid
flowchart LR
  Edit[Local edit] --> Tx[One Dexie transaction]
  Tx --> Recipes[recipes table]
  Tx --> Outbox[outbox table]
  Outbox --> Worker[flush.ts worker loop]
  Worker -->|POST /api/mutations| Server[Server]
  Server -->|GET /api/changes| Recipes
```

## Saving an edit: the recipes table and the outbox

Every local edit is written twice, in one Dexie transaction:

- **The `recipes` table**, so the UI updates at once.
- **The `outbox` table**, as one row: `{id, recipeId, field, value, clientTime}`.

The transaction keeps the two writes together. A write to `recipes` with no outbox row changes the screen but never reaches the server.

## Sending the outbox: the worker loop

The worker loop in `packages/sync/src/flush.ts` sends outbox rows in order, oldest first, to `POST /api/mutations`. It sends batches of up to 50 rows.

The worker loop reacts to each response this way:

| response | what the worker loop does |
| --- | --- |
| HTTP 200 | Deletes the sent rows from the outbox. |
| HTTP 409 for a row | Drops that row, because the server's value won, and pulls that recipe fresh. |
| Network error | Backs off and retries: 1 s, 2 s, 4 s and so on, capped at 60 s. |

## How conflicts resolve on the server

The server decides conflicts, one field at a time. It applies a mutation only if that field's server `updated_at` is older than the moment the mutation arrives. When it applies a mutation, it stamps `updated_at` with server time.

So "last write" means the last write to reach the server, not the last one typed. An edit made offline an hour ago and sent now beats an edit typed a minute ago and sent earlier.

The `clientTime` field in an outbox row is only for logging. Device clocks are wrong often enough that the server never uses `clientTime` to decide a conflict, and client code must not either.

## Pulling changes from the server

The client pulls on app start and every 5 minutes. It calls `GET /api/changes?since=<cursor>`, which returns the recipes that changed.

For each changed recipe, the client overwrites the local row. The one exception is a field that still has pending outbox rows for that recipe and field. The client keeps the local value of that field, so an edit that has not been sent yet is not lost.

## What sync does not cover

Images are never stored locally. Only the data in the `recipes` table goes through the outbox and the pull.

## Mistakes seen in pull requests

- **Writing to `recipes` without an outbox row.** The edit shows in the UI and never syncs. Write both in one Dexie transaction.
- **Comparing `clientTime` to decide a conflict.** `clientTime` comes from the device clock, which is the wrong clock. The server's arrival order decides, as described in [How conflicts resolve on the server](#how-conflicts-resolve-on-the-server).

## Testing changes to sync

`packages/sync` has a fake server in `test/fake-server.ts`. Run the sync tests with this command:

```sh
pnpm --filter sync test
```

<!-- note to requester -->
- ADR 0007 has no link: I did not have its path. Add it, for example `docs/adr/<0007-file-name>.md`.
- The facts do not say what the worker loop does on an HTTP response other than 200 or 409 (a 500, say), or whether the backoff resets after a success.
- The facts do not say how a 409 for one row shows up inside a batch of 50, or how the worker "pulls that recipe fresh" (which endpoint). I left both as stated.
- The facts do not say where the pull `<cursor>` is stored.
- "Device clocks are wrong often enough" is my reading of "wrong clock" in the facts; cut it if the reason is different.
