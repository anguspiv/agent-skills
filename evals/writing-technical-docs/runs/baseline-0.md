# ADR 0007: Offline mode with an IndexedDB cache and a client mutation queue

- Status: Accepted
- Date: 2026-12-05

## Context

The web app reads and writes recipes through our API, which talks directly to Postgres. With no network connection the app does not work at all, and users keep asking for offline mode.

We considered three approaches:

1. **IndexedDB cache in the browser with our own sync queue.**
2. **SQLite in the browser (wa-sqlite) synced with ElectricSQL.** Our Postgres host (Neon, free tier) supports the logical replication ElectricSQL needs, but ElectricSQL is a second sync server we would have to run.
3. **Replicache or Zero.** Replicache is paid above a usage tier. Zero was still alpha when we checked, and we do not want the data layer to depend on alpha software.

Facts about our data that shaped the choice:

- Recipes are edited by one person at a time, so concurrent edits to the same recipe are rare.
- The largest user has about 1,400 recipes, about 6 MB of JSON without images.
- Images can stay online-only.
- We have 45 KB (gzipped) of headroom in the bundle budget.

## Decision

We will build offline mode with an IndexedDB cache in the browser, using Dexie, and a client-side mutation queue that syncs through the existing API. We will not add a sync server.

- The browser keeps a copy of the user's recipe data in IndexedDB (via Dexie).
- Changes made while offline are recorded in a mutation queue and sent to the API when the connection returns.
- Conflicts are resolved last-write-wins per field, ordered by the server's `updated_at`.
- Images are not cached; they are available only online.

## Consequences

- Recipes can be viewed and edited offline. Images do not load offline.
- No new server to run or pay for; Postgres and the API stay the only backend.
- Dexie adds about 30 KB gzipped to the bundle, which leaves about 15 KB of the current 45 KB headroom.
- About 6 MB of IndexedDB storage for the largest user today, growing with their recipe count.
- We own the sync queue code: retries, ordering and failure handling are ours to write and maintain.
- If two edits to the same field do conflict, the later one by server `updated_at` wins and the other is lost silently. This is acceptable while one person edits a recipe at a time.
- Revisit this decision if we add shared household editing. Concurrent edits would then stop being rare, and per-field last-write-wins would lose real work.
