Facts for docs/how-sync-works.md in recipe-box. Audience: a new contributor (person or coding agent) about to change anything in packages/sync. They know TypeScript and React, not our sync design. Write the explanation page.

- ADR 0007 chose IndexedDB (via Dexie) + a mutation queue + last-write-wins per field. No sync server.
- Every local edit is written twice in one Dexie transaction: to the `recipes` table (so the UI updates at once) and as a row in the `outbox` table: {id, recipeId, field, value, clientTime}.
- A worker loop (packages/sync/src/flush.ts) sends outbox rows in order, oldest first, to POST /api/mutations in batches of up to 50. On HTTP 200 it deletes the sent rows. On a network error it backs off: 1 s, 2 s, 4 s ... capped at 60 s. On HTTP 409 for a row, the server's value won; the worker drops the row and pulls that recipe fresh.
- The server applies a mutation only if the field's server updated_at is older than the mutation's arrival; it stamps updated_at with server time. clientTime is only for logging. (So "last write" means last to reach the server, not last typed.)
- Pull: on app start and every 5 minutes, GET /api/changes?since=<cursor> returns changed recipes; the client overwrites local rows unless the outbox has pending rows for that recipe+field, in which case those fields are kept.
- Images are never stored locally.
- Common mistakes seen in PRs: writing to `recipes` without an outbox row (edit never syncs); comparing clientTime to decide conflicts (wrong clock).
- Tests: packages/sync has a fake server in test/fake-server.ts; `pnpm --filter sync test`.
