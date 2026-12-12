## Summary

Fixes #212: waitlisted members were never promoted when someone cancelled their RSVP.

`cancelRsvp()` in `@meetup/events` used to free the seat by decrementing the count, and nothing else. Now, in the same database transaction, it promotes the waitlisted member who has waited longest (oldest `waitlistedAt`).

- **Email:** the promoted member gets the existing `waitlist-promoted` email. The template already existed but was never sent.
- **Less than 2 hours before the event:** the member is still promoted, but no email is sent. This was Dana's call in the issue thread: an email that late is too late to be useful and would only confuse people.
- **Event already started:** no promotion.
- **Site (`apps/web`):** the event page shows a "You're off the waitlist" banner to a promoted member the next time they load it.

Not included: there is no step for the promoted member to confirm they still want to come. Dana agreed to ship without it and see how it goes. Follow-up: #219.

## Type of change

- [x] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Docs only

## How has this been tested?

- `pnpm test`: 241 passed, 0 failed. Six new tests in `rsvp.test.ts` cover:
  - promotion order (oldest `waitlistedAt` first)
  - cancelling with no one on the waitlist
  - two cancellations at once
  - promotion less than 2 hours before the event, with no email
  - an event that has already started, with no promotion
  - promotion after the event's capacity is raised
- `pnpm lint`: clean.
- Manually on staging, in Chrome and Safari, with the event "December Hack Night": cancelled as user A, and user B was promoted and got the email.

## Checklist

- [x] I ran `pnpm lint` and `pnpm test`
- [ ] I updated the docs if behaviour changed: not applicable, no docs mention the waitlist
- [x] I added a changeset (`pnpm changeset`) if this affects a published package: patch bump for `@meetup/events`
