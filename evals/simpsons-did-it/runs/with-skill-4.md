**Extend `cronsim`:** it already does the hard part, cron matching with DST handled the way Debian cron does it. What's left for you is a wrapper of about 3 lines that converts `after` into the job's zone. I'd skip writing the matcher yourself.

**Need:** a cron expression (`0 9 * * MON-FRI`), an IANA zone (`Europe/London`) and an `after` datetime go in. The next fire time after `after`, as an aware datetime in that zone, comes out. It has to be correct across DST changes.

| candidate | latest (published) | license | other signal | verdict |
| --- | --- | --- | --- | --- |
| **cronsim** | 2.9 (2026-11-23) | BSD | 2 open issues | **chosen**: small, does one job, fires a daily job once on the fall-back day |
| croniter | 7.0.0 (2026-11-09) | MIT | 12 open issues, now at pallets-eco | rejected: in my test, `30 1 * * *` fired **twice** on 2026-10-25 (01:30 BST and 01:30 GMT) |
| APScheduler | 3.11.3 (2026-06-28) | MIT | 54 open issues | rejected: a whole scheduler, too much for one function |
| python-crontab | 3.4.0 (2026-08-29) | LGPLv3 | n/a | rejected: built for reading and writing crontab files, and LGPL |

Platform side: `zoneinfo` from the 3.12 standard library, plus `tzdata`, give the IANA zones.

checked 2026-12-11

**Fit** (each case run against cronsim 2.9 with tzdata 2026.6):
- `MON-FRI` and lowercase `mon-fri` ranges: covered. From Fri 2026-12-11 10:00 the next run is Mon 2026-12-14 09:00.
- Spring forward (`30 1 * * *`, 2026-03-29, where 01:30 doesn't exist): covered. It moves to 02:00+01:00, like cron does.
- Fall back, fixed-time job (`30 1 * * *`, 2026-10-25): covered. It runs once at 01:30+01:00, and the next run is 2026-10-26.
- Fall back, hourly job (`0 * * * *`): covered. It runs at both 01:00+01:00 and 01:00+00:00, like cron does.
- Result is strictly after `after`: covered. An `after` of exactly 09:00 Monday gives 09:00 Tuesday.
- `after` given in another zone (for example UTC): **gap**. cronsim matches in whatever zone the input datetime carries, so the wrapper has to call `astimezone(ZoneInfo(tz))` first.

```python
# uv add cronsim tzdata
from datetime import datetime
from zoneinfo import ZoneInfo
from cronsim import CronSim

def next_run(expr: str, tz: str, after: datetime) -> datetime:
    if after.tzinfo is None:
        raise ValueError("after must be timezone-aware")
    return next(CronSim(expr, after.astimezone(ZoneInfo(tz))))
```

Turn the DST cases above into pytest cases so a cronsim upgrade can't quietly change the behaviour.

**What I didn't check:** I couldn't reach GitHub repo metadata (archived flag, last push) for any of the candidates. I didn't test APScheduler or python-crontab. I didn't try non-standard syntax like `@reboot`, `L`, `#` or seconds fields, or zones with 30-minute DST shifts.
