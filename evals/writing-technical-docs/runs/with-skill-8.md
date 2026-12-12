## Summary

When a member cancels an RSVP, `cancelRsvp()` now promotes the oldest waitlisted member into the freed seat and emails them. Before this change, cancelling only decremented the count, so waitlisted people were never promoted.

Closes #212

What to check:

- The promoted member is the one with the oldest `waitlistedAt`, and the promotion runs in the same DB transaction as the cancel.
- An event less than 2 hours away still promotes, but sends no email. Dana decided this in the issue thread: "too late to be useful, they'd just be confused".
- An event that has already started promotes no one.
- The email uses the existing `waitlist-promoted` template, which existed but was never sent until now.
- In `apps/web`, a promoted member sees a "You're off the waitlist" banner on the event page the next time it loads.

A promoted member has no step to confirm they still want the seat. Dana said to ship without it; follow-up is #219.

## Type of change

- [x] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Docs only

## How has this been tested?

- `pnpm test`: 241 passed, 0 failed. The 6 new tests in `rsvp.test.ts` cover promotion order, no waitlist, two cancels at once, an event less than 2 hours away (no email), an event already started (no promotion), and capacity raised.
- `pnpm lint`: clean.
- Manual, in Chrome and Safari, on the staging event "December Hack Night": cancelled as user A; user B was promoted and got the email.

## Checklist

- [x] I ran `pnpm lint` and `pnpm test`
- [x] I updated the docs if behaviour changed (no docs mention the waitlist, so none changed)
- [x] I added a changeset (`pnpm changeset`) if this affects a published package (patch bump for `@meetup/events`)

<details><summary>Files</summary>

- `packages/events/src/rsvp.ts`: `cancelRsvp()` promotes and sends the email.
- `rsvp.test.ts`: 6 new tests.
- `apps/web`: "You're off the waitlist" banner on the event page.
- Changeset: patch bump for `@meetup/events`.

</details>

Merge when green.
