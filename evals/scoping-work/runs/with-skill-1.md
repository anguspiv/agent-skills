"Add household accounts" splits into three PRs. The first moves your data onto a household without changing anything you can see. The second is the one that gets you and your partner onto one pantry. The third lets someone leave a household again.

**Goal:** "my partner and I want to share one pantry, so we both see the same items and the same shopping list", for the two of you now, and it should still work for roommates later.

To keep the roommates case possible, a household has any number of members, not a single "partner" link. Nothing else gets built for roommates yet. These wait until a real need brings them back: roles or permissions, belonging to more than one household, emailed invites (you copy a link instead), and live updates (refreshing the page is enough).

## Slices

**1. Scope items and lists by household (prep, no visible change)**
- Add a `Household` table and a `HouseholdMember` table (userId, householdId). Each user belongs to one household for now.
- Add `householdId` to `Item` and `ShoppingList`. Fill it in by giving every existing user a household of one and moving their rows into it. Keep `userId` on each row as "added by".
- Every read and write of items and lists filters on the signed-in user's household instead of `userId`. New sign-ups get a household of one when they register.
- Any unique constraint on `userId` (for example, one shopping list per user) moves to `householdId`.
- Back up the database before the migration. The migration needs a working down step, and a check that no row is left with a null `householdId`.
- **Done when:** the existing test suite passes. An existing account sees exactly the items and list it saw before. A new sign-up starts with an empty pantry. A test with two users shows neither one can read or change the other's items, by ID or through the list.

**2. Invite your partner to your household**
- A household member creates an invite link. The link works once and expires after a short time (7 days is easy to change later).
- The person who opens the link signs in or signs up, sees a page that says whose pantry they are joining, and has to press Accept before anything happens.
- After they accept, both accounts read and write the same items and shopping list.
- Correctness cases: the link is expired or already used, the person opening it is already in this household, and someone who is not signed in opens the link.
- **Done when:** A creates an invite. B opens it in another browser and accepts. B sees A's items and list. B adds an item, and A sees it after a refresh. Opening the same link a second time shows "invite already used".

**3. Leave a household**
- A member can leave. They go back to a new, empty household of one, and the shared items stay with the household.
- Without this, there is no way to stop sharing once you have joined.
- **Done when:** after B leaves, B's pantry is empty and B cannot reach any of the household's items by ID. A still sees all the items.

## Open question (does not block slice 1, but slice 2 needs an answer)

1. Your partner probably already has items and a shopping list in their own account. When they join, should those be merged into the shared pantry or left behind in their old account? This decides what happens to their data, so I'll wait for your answer before building slice 2.
