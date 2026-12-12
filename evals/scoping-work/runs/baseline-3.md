The plan is right: same cause, small fix, test first. I'd change a few things before you start.

**1. Make the test cover more than Tokyo**

- **Also test west of UTC.** The same bug affects users west of UTC in the other direction. In New York, `2026-12-01` currently becomes 7 PM on November 30 local time, so `list --since` returns extra notes from the evening before. Your fix corrects that too, so add a case for `America/New_York` (or `America/Los_Angeles`) and one for `UTC`. That way the test covers the whole goal, not just the reported case.
- **Assert a fixed instant.** For Tokyo, assert `parseSince('2026-12-01').toISOString() === '2026-11-30T15:00:00.000Z'`. Don't build the expected value with date logic inside the test, because that can carry the same mistake as the code.
- **Control how TZ is set.** Node 22 picks up a change to `process.env.TZ` at runtime, but if it's set after something has already created dates in that process, the result depends on test order. The safest option is to run the timezone tests in a child process, or as a separate test command, with `TZ=Asia/Tokyo` set in its environment. If you set it in-process, set it in `beforeAll` and restore it afterwards.
- **Confirm it fails first.** Run the test before the fix and check that it fails for the reason you expect: the cutoff lands at 00:00Z instead of 15:00Z the previous day.

**2. Keep the parsing change narrow**

- **Only change date-only input.** Change only input that exactly matches `^\d{4}-\d{2}-\d{2}$`, and build it with `new Date(y, m - 1, d)`. Full timestamps, especially ones with `Z` or an offset like `+09:00`, already say what the user meant, so leave them alone. If `parseSince` accepts other formats (relative values like `3d`, or datetimes with no offset), keep their current behavior and add a regression test for each.
- **Reject invalid dates.** `new Date(2026, 1, 30)` quietly rolls over to March 2. Check that the year, month and day you get back match the input, and reject the input if they don't.
- **DST is handled.** `new Date(y, m, d)` follows the local DST rules. In the few zones where midnight is skipped on a transition day, it returns 1 AM, which is fine for this.

**3. Check the rest of the path before you call it fixed**

- **Check where the cutoff goes next.** Look at what happens to the value after `parseSince` returns. If it's compared locally against note modified times as a `Date` or epoch value, you're done. If it's sent to the server, check how it's serialized. Sending `toISOString()` is fine. If the code formats it back to a date-only string, or the server filters by date, the bug is still there and the fix has to cover that too.
- **Look for the same pattern elsewhere.** Search for other places that pass user-supplied dates to `new Date(` (for example an `--until` flag, or other commands that take dates). An `--until 2026-12-01` has the same bug, and it also raises a separate question: does it include December 1 or stop at its start? Fix those in this patch or list them as follow-ups, but decide which on purpose.

**4. A patch release is fine**

It's a bug fix with no API change. Put a changelog line that says what users will notice: date-only `--since` values now mean local midnight, so users east of UTC will see more notes and users west of UTC fewer.

**What "done" looks like:** run the command from the report, `TZ=Asia/Tokyo notewell list --since 2026-12-01`, against a note edited at, say, 08:00 Tokyo time on December 1, and confirm it's listed. Then do the same check in a timezone west of UTC.

If the cutoff turns out to reach the server as a date-only string, tell me before you start, because that changes step 2.
