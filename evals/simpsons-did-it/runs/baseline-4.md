Yes — don't hand-roll this. Two maintained libraries already do exactly `next_run(expr, tz, after)`, including MON-FRI ranges and DST:

**1. `cronsim` (my pick)** — BSD, Production/Stable, requires Python >=3.11, no dependencies. Latest 2.9 (released 2026-11-23). Written by the Healthchecks.io author, who uses it to evaluate cron schedules in production, and its DST handling copies Debian/Vixie cron.

```python
from datetime import datetime
from zoneinfo import ZoneInfo
from cronsim import CronSim

def next_run(expr: str, tz: str, after: datetime) -> datetime:
    return next(CronSim(expr, after.astimezone(ZoneInfo(tz))))
```

**2. `croniter`** — MIT, now maintained under pallets-eco. Latest 7.0.0 (2026-11-09; a major bump, so check the changelog). It's the most widely used option and has more features (`get_prev`, seconds field, `@hourly`-style aliases, and so on).

I installed both and compared them for `Europe/London` (2026 transitions):

| case | cronsim | croniter |
|---|---|---|
| `0 9 * * MON-FRI` after Fri 11 Dec 10:00 | Mon 14 Dec 09:00 | same |
| `30 1 * * *` on spring-forward day (01:30 doesn't exist) | runs 02:00 BST | same |
| `30 1 * * *` on fall-back day (01:30 happens twice) | **runs once** (01:30 BST) | **runs twice** (01:30 BST and 01:30 GMT) |
| `*/30 * * * *` across fall-back | runs both 01:00s (correct for interval jobs) | same |

The difference that matters is the fall-back row. croniter would fire a daily job twice on the last Sunday of October. cronsim behaves the way real cron does. That's the main reason I'd go with cronsim.

Things you'll still own whichever library you pick:
- **Treat `after` as an exclusive bound.** Both libraries return the next match strictly after the start time. Reject naive `after` values, or decide explicitly what a naive value means.
- **Store and compare in UTC.** Convert to the user's zone only when you evaluate the schedule.
- **Validate expressions when they're saved, not when they run.** Both libraries raise on bad syntax (`cronsim.CronSimError` / `croniter.CroniterBadCronError`).
- **Add pytest cases for the two London transition days**, with dates pinned to a known year, so a future library upgrade can't change the behaviour silently.

If you need a full scheduler rather than just next-fire-time, APScheduler 3.11 has a `CronTrigger` with timezone support. For a `next_run` function, though, it's far more than you need.

Recommendation: `uv add cronsim`, wrap it as shown above, and write the DST tests.
