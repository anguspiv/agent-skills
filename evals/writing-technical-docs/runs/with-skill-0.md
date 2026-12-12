# ADR 0007: Cache recipes in IndexedDB for offline mode

- Status: Accepted
- Date: 2026-12-05

We keep an offline copy of each user's recipes in the browser with IndexedDB and our own sync queue, because it needs no new server and recipe edits rarely conflict.

## Context

Offline mode keeps coming up as a request. The web app reads and writes Postgres through the API, so the app does not work without a network. The biggest user has about 1,400 recipes, about 6 MB of JSON without images. Recipes are edited by one person at a time, so conflicting edits are rare.

We considered:

- Replicache or Zero: Replicache is paid past a usage tier, and Zero was still in alpha in November 2026. We did not want to build the data layer on an alpha.
- SQLite in the browser with wa-sqlite, synced by ElectricSQL: ElectricSQL needs logical replication on Postgres, which our Neon free tier supports, but it is a second sync server to run.

## Decision

We cache recipes in IndexedDB through the Dexie library, queue offline changes in a mutation queue, and resolve conflicts with last-write-wins per field using the server's `updated_at`.

- Images stay online-only; the offline copy holds recipe JSON only.
- The API and Postgres stay as they are. No sync server is added.

## Consequences

- The app works offline for reading and editing recipes, without a new server to run.
- We build and maintain the mutation queue and sync logic ourselves.
- When two edits to the same field of a recipe conflict, the one with the later server `updated_at` wins and the other is lost.
- Images are not available offline.
- Dexie adds about 30 KB gzipped to the bundle, out of 45 KB of headroom in the bundle budget.
- Revisit this decision if we add shared household editing: then concurrent edits stop being rare, and last-write-wins per field would lose real work.
