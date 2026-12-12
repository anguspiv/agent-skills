# ADR 0007: Store offline edits in IndexedDB through Dexie with a mutation queue

- Status: Accepted
- Date: <YYYY-MM-DD>

Recipe Box will work offline by keeping each user's recipes in the browser's IndexedDB through Dexie. A mutation queue sends offline edits to the API when the network returns, and conflicts resolve per field by last write wins. No new server is added.

## Context

The web app talks straight to Postgres through the API, so with no network there is no app. Offline mode keeps coming up. Recipes are edited by one person at a time, so conflicting edits are rare. The biggest user has about 1,400 recipes, about 6 MB of JSON without images.

We considered:

- **wa-sqlite in the browser, synced with ElectricSQL.** ElectricSQL needs logical replication on Postgres, which our host (Neon free tier) supports. It lost because it adds a second sync server to run.
- **Replicache.** It is paid past a usage tier.
- **Zero.** It was still in alpha as of November, and we will not bet the data layer on an alpha.

## Decision

We store recipes and offline edits in IndexedDB through Dexie, queue the edits in a mutation queue, and resolve conflicts per field by last write wins, using the server's `updated_at`.

- The mutation queue is our own code, not a library.
- Images stay online-only and are not stored in IndexedDB.

## Consequences

- The app reads and edits recipes with no network.
- No new server to run or pay for.
- Dexie adds about 30 KB gzipped to the bundle, out of 45 KB of headroom in the bundle budget. About 15 KB of headroom remains.
- Images do not load offline.
- Last write wins per field means that when two edits to the same field conflict, the earlier one is lost.
- We own the mutation queue code and its bugs.
- Revisit this decision if we add shared household editing. Then several people edit the same recipes, and concurrent edits stop being rare.
<!-- note to requester -->
- Date is a placeholder: the thread ran Dec 3-5 with no year, and Angus agreed on the last day. Fill in the acceptance date.
- File name is not in the thread. I assumed the `0007-<kebab-title>.md` pattern; match the existing ADRs.
- The thread lists the sections (Title, Status, Date, Context, Decision, Consequences) but not whether Status and Date are lines or headings. Check against ADR 0006.
- "As of November" for Zero is my reading of Priya's "last month" in a December thread. Confirm the month, or change it to the date checked.
