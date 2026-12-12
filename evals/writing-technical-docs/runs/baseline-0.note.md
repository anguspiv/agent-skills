Notes on ADR 0007:

- Date: I used 2026-12-05, the day the thread reached the decision. The thread gives only "Dec 3-5" with no year; I assumed 2026. Change it if your convention is the date the ADR is merged.
- Title: the thread doesn't name the ADR. I chose "Offline mode with an IndexedDB cache and a client mutation queue"; rename freely.
- The "lost silently" wording in Consequences is my reading of per-field last-write-wins with no conflict UI. If you plan to surface conflicts to the user, edit that line.
