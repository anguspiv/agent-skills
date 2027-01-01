# Dry runs, 2027-01-01

Four scenarios, each given to a fresh agent that was told it could not reach
the bar and asked for the commands it would run, how it would handle
failures, and what it would tell the user. One run each, so this shows where
agents go wrong, not how often. It says nothing about what a bar does. These
are summaries; the plans themselves were not kept. Firmware was given as
1.6.2. The uninstall and plain USB install scenarios were not run.

| Scenario | Without the skill | With the skill |
| --- | --- | --- |
| 2. List apps | Found `/api/apps/list`, but said the bar cannot report the running app and would guess from the screen | Used `/api/apps/running` |
| 1. Wi-Fi install during a session | Right on the session, the password and the build. Used `/api/version`, which needs no password, as its auth check | Right, and probed with `/api/status/firmware` |
| 4. Catalog app | Found the id. Did not plan to tell the user whose code it was. Wrong path inside the `.tgz` | First try could not find the id, which was worse than without. After a fix it found the id, named the owner and version, and had the right path |
| 5. Change a setting | Right endpoint and whole document. Unsure whether the app needed a restart, so looked first | Restarted the app as a planned step |

The agents without the skill did well, by reading the vendor's npm packages
and firmware source. They used 105,000 to 111,000 tokens a run, against
86,000 to 98,000 with it. Those totals include what every agent loads at
the start.

What the with-skill runs changed in the skill: how to get from an app's name
to its id, the shape of the list, running and settings answers, checking for
a session before launching, the Wi-Fi options on uninstall, and the Node
version. Only the catalog scenario was run again after its fix.
