# 0007. Offline mode with an IndexedDB cache and a client-side sync queue

## Status

Accepted

## Date

2026-12-05

## Context

The web app reads and writes recipes through the API, which talks directly to Postgres. With no network connection, the app does not work. Users keep asking for offline mode.

The data involved is small and rarely conflicts:

- The largest user has about 1,400 recipes, about 6 MB of JSON without images.
- One person edits a recipe at a time, so concurrent edits to the same recipe are rare.
- Images will stay online-only and are out of scope.

We considered three options:

1. **IndexedDB cache in the browser with our own sync queue.** No new server. The team has run this approach before and it works for append-mostly data.
2. **SQLite in the browser (wa-sqlite), synced with ElectricSQL.** ElectricSQL needs logical replication on Postgres. Our host, Neon (free tier), supports it, but ElectricSQL is a second sync server for us to run.
3. **Replicache or Zero.** Replicache is paid past a usage tier. Zero was still in alpha as of November 2026, and we do not want the data layer to depend on alpha software.

## Decision

We will build offline mode with:

- **Dexie** over IndexedDB as the local store for recipe data.
- **A client-side mutation queue** that records edits made offline and sends them to the API when the connection returns.
- **Last-write-wins per field**, ordered by the server's `updated_at`, to resolve conflicts.

We will not add a sync server.

## Consequences

- The app works offline for recipe text and metadata. Images still need a connection.
- We own the sync queue and conflict logic, including retries, ordering, and failure handling. There is no vendor library to lean on.
- Last-write-wins per field can silently drop one of two concurrent edits to the same field. We accept this because one person edits a recipe at a time.
- No new infrastructure to run or pay for.
- Dexie adds about 30 KB gzipped to the bundle. We had 45 KB of headroom in the bundle budget, so about 15 KB remains.
- **Revisit this decision if we add shared household editing.** Concurrent edits would then be common, and last-write-wins per field would lose data.
