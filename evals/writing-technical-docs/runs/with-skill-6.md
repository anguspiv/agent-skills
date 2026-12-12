# How sync works in packages/sync

`packages/sync` keeps recipes in IndexedDB on the device and sends each edit to the server through a queue called the outbox. Every local edit is written to the `recipes` table and the `outbox` table in one transaction; a worker sends the outbox to the server, and a regular pull brings back changes made elsewhere. Conflicts are settled last-write-wins per field, and "last write" means the write that reached the server last, not the one typed last.

## Why sync is built this way

ADR 0007 chose IndexedDB through Dexie (a wrapper library for IndexedDB), a mutation queue, and last-write-wins per field. There is no sync server: the client syncs through `POST /api/mutations` and `GET /api/changes`.

## How the parts connect

An edit flows from the UI to the server through the outbox, and other devices' changes flow back through the pull.

```mermaid
flowchart LR
  UI[UI edit] -->|one Dexie transaction| R[recipes table]
  UI -->|one Dexie transaction| O[outbox table]
  O -->|flush.ts, batches of up to 50| M[POST /api/mutations]
  C[GET /api/changes?since=cursor] -->|pull| R
```

## Writing a local edit

Every local edit is written twice, in one Dexie transaction:

- to the `recipes` table, so the UI updates at once;
- as a row in the `outbox` table: `{id, recipeId, field, value, clientTime}`.

An outbox row holds one field of one recipe. The edit syncs only because the outbox row exists.

## Sending the outbox

A worker loop in `packages/sync/src/flush.ts` sends outbox rows in order, oldest first, to `POST /api/mutations` in batches of up to 50.

| server response | what the worker does |
| --- | --- |
| HTTP 200 | Deletes the sent rows from the outbox. |
| HTTP 409 for a row | The server's value won. Drops that row and pulls that recipe fresh. |
| Network error | Backs off and retries: 1 s, 2 s, 4 s, and so on, capped at 60 s. |

## How the server picks a winner

The server applies a mutation only if the field's server `updated_at` is older than the mutation's arrival, and it stamps `updated_at` with server time. `clientTime` is only for logging; it plays no part in conflicts. So when two devices edit the same field, the edit that reaches the server last wins, whichever was typed last.

## Pulling changes from the server

On app start and every 5 minutes, the client calls `GET /api/changes?since=<cursor>`, which returns changed recipes. The client overwrites its local rows with them, except for any field of a recipe that still has pending rows in the outbox; those fields keep their local value.

## What sync does not cover

Images are never stored locally.

## Rules for changing sync

These rules come from mistakes seen in past PRs.

- Write every local edit to `recipes` and `outbox` in the same Dexie transaction. A write to `recipes` without an outbox row never syncs.
- Never compare `clientTime` to decide a conflict. `clientTime` comes from the wrong clock; the server's `updated_at` decides.

## Test a change

`packages/sync` has a fake server in `test/fake-server.ts` for tests. Run the package's tests from the repository root:

```sh
pnpm --filter sync test
```

The run passes when every test passes.
