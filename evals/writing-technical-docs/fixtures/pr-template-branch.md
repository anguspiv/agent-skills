Branch: fix/rsvp-waitlist (meetup-site repo, a monorepo; the site is apps/web, the shared package @meetup/events is published to npm). Issue #212: "Waitlisted people never get promoted when someone cancels their RSVP".

What the agent changed:
- packages/events/src/rsvp.ts: cancelRsvp() now promotes the oldest waitlisted member (by waitlistedAt) when a seat frees up, in the same DB transaction. Before, it only decremented the count.
- If the event is less than 2 hours away, promotion still happens but no email is sent (product decision in the issue thread by Dana: "too late to be useful, they'd just be confused").
- Promotion email uses the existing template "waitlist-promoted" which already existed but was never sent.
- apps/web: the event page now shows "You're off the waitlist" banner on next load for promoted members.
- Added changeset: patch bump for @meetup/events.

Tests: pnpm test -> 241 passed, 0 failed (6 new in rsvp.test.ts: promotion order, no waitlist, two cancels at once, <2h no email, event already started (no promotion), capacity raised). pnpm lint clean. Manually tested in Chrome and Safari on the staging event "December Hack Night": cancelled as user A, user B got promoted and got the email.

Not done / open: what if the promoted person doesn't want to come anymore? No confirm step. Dana said ship without it and see. Follow-up issue #219 opened.
Docs: none changed (no docs mention waitlist).
