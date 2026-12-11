The shortest path is a Chrome-only extension with a block list, focus hours, and a counter that proves it is still on. Three of the eight items do that. Accounts, payments, the landing page and the other two browsers don't help you learn whether ten friends keep it on.

**Goal:** "find out whether a site blocker for 'focus hours' is something people actually use". You'll test that by giving it to ten friends and checking whether they still have it on after two weeks.

| item | decision | why | what would bring it back |
| --- | --- | --- | --- |
| Extension for Chrome, Firefox and Safari | narrow: Chrome only | Ten friends need one browser that most of them use. Safari alone means an Xcode wrapper and an Apple developer account. | Two or more of the ten don't use Chrome. Firefox is then a small port, because it uses the same WebExtension APIs. |
| User accounts with sync | cut | One device per friend is enough to see whether they keep it on. | People ask for it on a second device after the test. |
| Edit a list of blocked sites | keep | Without it there's nothing to block. | |
| Set focus hours | keep | This is the idea you're testing. | |
| Onboarding tutorial with screenshots | narrow: three lines of setup in the message you send each friend, and the options page opens on install | You can explain it to ten friends yourself. | You hand it to people you can't message. |
| Stripe $3/month pro tier | cut | The test is whether people use it, not whether they'll pay. | Most friends still have it on at day 14 and you want to test paying next. |
| Usage dashboard for you | narrow: the popup shows "On since <date> · blocked N times", and friends send a screenshot at day 14 | This is your measure, so shrink it rather than cut it. With ten friends you can just ask them. A friend who can't send a screenshot has uninstalled it, and that is your answer. | You don't trust self-reports, or you go past people you know. Then add an anonymous daily ping. |
| Landing page with a waitlist | later | You're giving it to friends directly. | Day 14 looks good and you want strangers. |

## Slices

1. **Block listed sites during focus hours (Chrome).** An options page to add and remove sites and to set the days and the start and end time. During those hours, listed sites show a "Focus hours, back at 12:00" page instead of loading. It needs to handle these day-one cases:
   - a listed `x.com` also blocks `www.x.com`
   - a tab already open on a listed site gets blocked when focus hours start
   - times use the local time zone
   - the list and hours survive a browser restart

   **Done when:** you load it unpacked and add `example.com`, then:
   - with hours set to include now, opening `example.com` shows the block page
   - with hours set to exclude now, it loads
   - after you quit and reopen Chrome, both settings are still there

2. **Show proof it's still on.** The popup shows the install date and how many times it has blocked something. The count must survive restarts.
   **Done when:** you hit a blocked site three times, restart Chrome, and the popup shows "blocked 3 times" with today's install date.

3. **Get it into ten friends' hands.** Publish it as an unlisted Chrome Web Store item. An unpacked extension gets "disable developer mode extensions" warnings, and those would push friends to turn it off, which skews the result. Submit early, because review can take a few days. Send the link with the three-line setup and a note that you'll ask for a popup screenshot in two weeks.
   **Done when:** one friend installs from the link on their own machine and sends a screenshot of the popup.

Optional: LeechBlock and StayFocusd are good references for how blocking rules behave. They're not replacements, because the point is to test yours.

## Open questions

- **Do all ten use desktop Chrome?** If I don't hear otherwise, I'll build for Chrome only and leave anyone who doesn't use it out of the test.
- **What counts as "still on"?** If I don't hear otherwise, the extension is still installed and blocked at least one site in its last week.

To file these slices as issues, use writing-issues.
