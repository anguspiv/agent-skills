# Slack thread, #recipe-box-dev, Dec 3-5 (pasted by the owner)

**Angus:** Offline mode keeps coming up. Right now the web app talks straight to Postgres through the API, so no network means no app. Options I can see: (a) IndexedDB cache in the browser with our own sync queue, (b) put SQLite in the browser via wa-sqlite and sync with ElectricSQL, (c) Replicache / Zero.

**Priya:** Replicache is paid past a usage tier and Zero is still alpha as of last month. I'd rather not bet the data layer on an alpha.

**Angus:** Agreed. ElectricSQL looks nice but it wants logical replication on Postgres and our host (Neon free tier) does support it, I checked. Still, it's a second sync server to run.

**Priya:** The hand-rolled IndexedDB queue is what we did at my last job. It works for append-mostly data. Recipes are edited by one person at a time, conflicts are rare. Last-write-wins per field is fine.

**Angus:** Rough sizes: the biggest user has ~1,400 recipes, ~6 MB of JSON without images. Images stay online-only.

**Priya:** Then IndexedDB with Dexie, a mutation queue, last-write-wins per field using the server's updated_at. No new server.

**Angus:** OK let's go with that. Revisit if we ever add shared household editing, because then concurrent edits stop being rare. Can someone write the ADR? Next number is 0007. Our ADRs use: Title, Status, Date, Context, Decision, Consequences. They're append-only.

**Priya:** 👍 also note: Dexie is ~30 KB gzipped, we checked bundle budget (we have 45 KB headroom).
