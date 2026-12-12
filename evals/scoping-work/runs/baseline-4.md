Your test is one question: after two weeks, do ten friends still have it on? Only three items on your list help answer it. Most of the rest only matters once you have strangers paying you.

## What to build for the test

1. **One browser extension, for whichever browser most of the ten use.** That's probably Chrome, but ask them first. Chrome's extension format also runs on Edge, Brave and Arc, so one build may cover nearly everyone.
2. **A blocked-sites list stored in the extension.** Use `chrome.storage.sync` and the browser syncs the list across the person's own devices for free, with no accounts.
3. **Focus hours.** Pick days and a start and end time. Outside those hours, nothing gets blocked.
4. **A plain block page.** Something like "Blocked until 12:00 — focus hours." This is the screen they'll actually see, so it's worth five minutes of polish.
5. **A tiny check-in ping (optional).** Once a day, the extension sends a random install ID and "blocked N times today" to a free endpoint. A Google Form, a Supabase table or a one-line serverless function all work. That's your whole "dashboard": a spreadsheet with ten rows. Tell your friends it does this.

This is about a weekend of work.

## Cut for now, and why

- **Firefox and Safari:** Safari alone means Xcode, a macOS app wrapper and a $99/year Apple developer account. Add them only if a friend can't take part without them.
- **User accounts and sync:** browser sync covers it, and accounts are the biggest single chunk of work on the list.
- **Stripe and the pro tier:** your friends won't pay, and a $3 tier tells you nothing until free use holds up.
- **Onboarding tutorial:** you'll be installing it alongside them or sending a two-line message.
- **Landing page and waitlist:** that's a test of a different question (do strangers want this?). Worth doing later, or separately.
- **The usage dashboard as a real product:** the spreadsheet above is enough for ten people.

## Getting it onto their machines

- **Chrome:** the fastest route is publishing to the Chrome Web Store as **unlisted**. Review usually takes a few days, so submit early. The other option is sending a zip and having them "Load unpacked" in developer mode. It's quicker to set up, but more fiddly for them, and Chrome nags about developer-mode extensions. People turning that off for convenience would spoil your result.
- **Firefox, if you need it:** submit as an unlisted, self-distributed add-on on addons.mozilla.org. Signing is automatic and quick. Don't use "temporary add-ons", because they vanish when the browser restarts.

## One thing to tighten in the test itself

"Still have it on after two weeks" is a weak signal by itself. Extensions stay installed through inertia, and friends are polite. Decide now what counts as a pass. For example: at least 5 of 10 have it installed **and** it blocked something during week two (the ping shows this). A last-day question also helps: "would you be annoyed if I took it away?" That way an extension that's installed but ignored doesn't count as a success.

Want me to sketch the extension structure (manifest, background script for the schedule, blocking rules) for whichever browser your friends use?
