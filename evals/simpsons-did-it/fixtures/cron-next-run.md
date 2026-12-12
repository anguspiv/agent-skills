You are an agent working on a Python 3.12 job runner (uv, pytest). Users store schedules as cron expressions such as `0 9 * * MON-FRI` along with an IANA time zone such as `Europe/London`.

The owner typed in chat:

"I'm about to write `next_run(expr: str, tz: str, after: datetime) -> datetime` for the scheduler. Needs to handle DST properly and ranges like MON-FRI. Before I start, anything out there worth using?"

Task: answer the owner.
