This is already the shortest path: a failing test, the fix, and a patch release. Nothing to cut, and nothing to add.

Goal: "users east of UTC get the notes they asked for."

Correctness notes on the kept steps:

- **Step 1:** Node reads `TZ` once, when it first uses a date. Set it in the test command (`TZ=Asia/Tokyo node --test ...`) or in a child process. Setting `process.env.TZ` partway through a run may not take effect.
- **Step 1:** Add a west-of-UTC case too, such as `America/Los_Angeles`. The bug works the other way there: the cutoff falls at 4 PM on November 30, so users get extra notes. The same fix covers it.
- **Step 2:** `new Date(y, m - 1, d)` silently rolls `2026-02-30` over into March. Keep the current invalid-date check, or check that the parts match after parsing.
- **Step 2:** Change only date-only input. Leave input that includes a time or an offset as it is parsed today.
