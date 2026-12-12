# How sync works

This page explains how `packages/sync` keeps recipes in step between the browser and the server. Read it before you change anything in that package. It assumes you know TypeScript and React. It doesn't assume you know our sync design.

## The short version

The app is local-first. Every edit is saved in the browser first, so the UI updates at once. The edit is also queued, and a background worker sends it to the server later. Conflicts are settled per field, and the write that reaches the server last wins.

There is no dedicated sync server. The client talks to two ordinary API endpoints: one to push edits and one to pull changes.

The design comes from [ADR 0007](adr/0007.md). That ADR chose:

- IndexedDB, through [Dexie](https://dexie.org/), for local storage
- a mutation queue (the outbox) for outgoing edits
- last-write-wins per field for conflicts

## The two local tables

| Table | Holds | Used for |
| --- | --- | --- |
| `recipes` | The current local copy of each recipe | What the UI reads and renders |
| `outbox` | One row per field edit not yet confirmed by the server: `{id, recipeId, field, value, clientTime}` | What the worker sends to the server |

Images are never stored locally. Only recipe data lives in these tables.

## Writing: every edit goes to both tables

A local edit is written twice, in one Dexie transaction:

1. to `recipes`, so the UI shows the change straight away
2. to `outbox`, as a new row describing the field that changed

Because both writes are in one transaction, either both land or neither does. An edit in `recipes` without an outbox row never reaches the server. An outbox row without the matching `recipes` change would send something the user never saw.

## Pushing: the flush worker

A worker loop in `packages/sync/src/flush.ts` drains the outbox:

1. It reads outbox rows in order, oldest first.
2. It sends them to `POST /api/mutations` in batches of up to 50.
3. It handles the response:
   - **HTTP 200**: the rows were applied. The worker deletes them from the outbox.
   - **HTTP 409 for a row**: the server already holds a newer value for that field, so the server's value wins. The worker drops the row and pulls that recipe fresh, so the local copy matches the server.
   - **Network error**: nothing is deleted. The worker waits and retries, doubling the wait each time: 1 s, 2 s, 4 s, and so on, up to 60 s.

## Conflicts: "last write" means last to reach the server

The server applies a mutation only if the field's `updated_at` on the server is older than the moment the mutation arrives. When it applies one, it sets `updated_at` to the server's own clock.

So the winner is the edit that **reaches the server last**, not the edit that was typed last. If a phone edits a title offline in the morning and a laptop edits the same title online at noon, the phone's edit wins if it syncs in the afternoon.

`clientTime` in the outbox row is for logging only. Device clocks drift and can be wrong, so the client's time never decides a conflict.

Conflicts are per field. Two devices that edit different fields of the same recipe both keep their changes.

## Pulling: getting other devices' changes

The client pulls when the app starts and then every 5 minutes:

1. It calls `GET /api/changes?since=<cursor>`, which returns the recipes that changed since the last pull.
2. For each returned recipe, it overwrites the local row in `recipes`, with one exception: if the outbox still has pending rows for a recipe and field, that local field is kept.

The exception stops a pull from erasing an edit the user has made but the worker has not yet sent. Once the worker sends that edit, the server settles the conflict in the usual way.

## Common mistakes

These come up in pull requests often enough to check for:

- **Writing to `recipes` without an outbox row.** The UI looks right, but the edit never syncs and is lost on the next pull. Always write both, in one transaction.
- **Comparing `clientTime` to decide a conflict.** Client clocks are not trustworthy. Only the server's `updated_at` decides, and the client accepts the server's answer (a 409) without arguing.

## Testing your change

`packages/sync` has a fake server in `test/fake-server.ts`. Use it to cover the server's side of a change, such as a 409 or a network error, without a real backend.

Run the package's tests with:

```sh
pnpm --filter sync test
```
