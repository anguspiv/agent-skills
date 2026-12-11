The shortest path has five of your eight items. Two stay as written: the blocked-site list and focus hours. Three get smaller: the extension, the onboarding, and the dashboard. Accounts, Stripe and the landing page don't help you learn whether ten friends keep it on, so they wait.

**Goal:** find out whether people actually use a focus-hours site blocker. You'll measure it by giving it to ten friends and counting how many still have it on after two weeks.

| Item | Call | Why | What would bring it back |
| --- | --- | --- | --- |
| Extension for Chrome, Firefox, Safari | narrow: Chromium only (Chrome, Edge, Brave and Arc all run the same build) | Ten friends need one build that installs. Safari needs Xcode and a $99/yr Apple account. | A friend who only uses Firefox (a small port) or Safari |
| User accounts with sync | later | Nobody needs a login to block sites on their own laptop. `chrome.storage.sync` already syncs settings across a person's Chrome installs. | Friends asking to share one list across different browsers |
| Edit a list of blocked sites | keep | This is the product. | |
| Set focus hours | keep | This is the thing you're testing. | |
| Onboarding tutorial with screenshots | narrow: the settings page opens on install, with one line of instructions and the data notice | You're handing it to friends yourself, and your message to them is the tutorial. | Handing it to strangers |
| Stripe $3/month pro tier | later | The goal is usage, not willingness to pay. Asking friends to pay would also skew your two-week count. | A next test of whether people will pay |
| Usage dashboard for you | narrow: one daily "still here" ping into a sheet, no dashboard UI | This is your measure, so it stays, just much smaller. "How often it blocked something" can be a single counter in the same ping. | Keeping it running for more than ten people |
| Landing page with waitlist | later | Ten friends get a direct link, so there's no demand from strangers to capture yet. | Testing demand beyond your friends |

## Slices

**1. Block a list of sites during focus hours, in Chrome**
A settings page with a list of domains, day checkboxes, and start and end times. Blocking uses `declarativeNetRequest` rules that `chrome.alarms` switches on and off at the window edges. Don't use timers, because the MV3 service worker gets put to sleep. Things to handle on day one:
- Subdomains: blocking `reddit.com` also blocks `old.reddit.com`.
- Tabs that are already open on a blocked site when the window starts.
- Windows that cross midnight (22:00–02:00).
- Local time zone.
- Settings that survive a browser restart.

Before writing this, read how LeechBlock NG (open source) handles schedules. Use it as a reference only, not a replacement, since you're testing your own product.

Done when:
- After "Load unpacked", adding `reddit.com` with hours that cover now makes both `reddit.com` and `old.reddit.com` show the block page.
- Moving the end time to a minute ago makes them load again.
- After quitting and reopening Chrome, the settings are still there.
- A unit test for "is this time inside focus hours" passes, including the case that crosses midnight.

**2. Hand it to ten friends and count who still has it on**
Once a day, the extension sends a random install ID, "enabled", and the number of blocks since the last ping. It never sends URLs or list contents, and the first-run page says exactly that. Use `chrome.runtime.setUninstallURL` to record uninstalls. A disabled extension stops pinging, which correctly counts as "off".

Before building a backend, check whether a hosted form or a sheet-backed endpoint can receive the ping. One probably can.

Publish as an unlisted Chrome Web Store item. That costs a one-time $5, and review takes a few days, so submit early. Unpacked installs keep nagging people and can get switched off.

Done when:
- Installing in a second Chrome profile adds a row to the sheet within a day.
- Uninstalling it adds an uninstall row.
- On day 14, counting install IDs with a ping in the last 48 hours gives a number out of 10.

## Open questions

1. **Which browsers do the ten use?** If I don't hear otherwise, I'll build for Chromium only. That's cheap to change: Firefox is a small port.
2. **How do you want to count "still on"?** One option is the automatic ping in slice 2. It needs your friends' OK and a small endpoint. The other is simply asking them on day 14. That's zero code, but friends tend to say yes to be polite. This decides how success is measured, so I'll wait for your answer before slice 2.
