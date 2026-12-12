Notes on the PR description:

- The "capacity raised" test: the facts list it only as a test name. I described it as "promotion after the event's capacity is raised", but that implies raising capacity also promotes from the waitlist, which isn't stated as a change in this PR. Please check what the test asserts and reword if needed.
- The facts don't say whether the `apps/web` banner has tests, or how the page knows someone was promoted. I didn't claim either.
- The facts don't say whether the manual staging test covered the banner. I only reported the promotion and email.
- I left the docs checkbox unchecked with "not applicable", since behaviour did change but no docs cover it. Tick it instead if your team prefers that for N/A items.
- Consider whether a patch bump is right for @meetup/events: cancelRsvp() now sends emails and changes who holds a seat, which some would call new behaviour (minor). I kept patch, as the branch has it.
