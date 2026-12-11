Here's how I'd break down "Add household accounts". Each step below is its own PR and can ship by itself. Nothing changes for users until step 3.

## The core change

Today every `Item` and `ShoppingList` row belongs to a `userId`. To share, those rows need to belong to a **household**, and users become **members** of a household. If we build it as "a household with N members" now, roommates later need no rework. Two people is just N = 2.

## Proposed PRs

**1. Add households to the schema and backfill (no behavior change)**
- New tables: `Household` (id, name, createdAt) and `HouseholdMember` (householdId, userId, joinedAt). For now each user is in one household, enforced with a unique index on `userId`.
- Add a nullable `householdId` to `Item` and `ShoppingList`.
- Migration: create one household per existing user, add that user as its member, and set `householdId` on all of their rows.
- Sign-up also creates a personal household from now on.
- Done when: the migration runs cleanly on a copy of prod data and every row has a `householdId`.

**2. Read and write by household instead of by user (still no visible change)**
- Add one helper, `getCurrentHousehold(session)`. Every item and shopping-list query and mutation goes through it and filters on `householdId`, not `userId`.
- Keep `userId` on rows as "created by". It's useful later ("who added this?").
- Tests: a user can't read or change another household's items or list, including by guessing IDs in API routes.
- Done when: nothing reads `userId` for access checks, and the app behaves exactly as before.

**3. Invite someone to your household**
- A member creates an invite link with a single-use token and an expiry. We have no email sending, so for now you copy the link and send it to your partner yourself.
- Opening the link: sign in or sign up, then confirm "Join <household>". On accept, they become a member and both of you see the same items and list.
- What happens to the joiner's existing pantry is decided here (see question 1 below).
- Done when: two accounts can end up looking at the same pantry and the same shopping list.

**4. See and manage members**
- A household settings page lists members, lets you rename the household, leave it, and revoke unused invite links.
- Leaving puts you in a fresh, empty household of your own. The shared data stays with the household.
- When the last member leaves, the household is deleted. (Or kept? This rarely matters, so I'll default to deleting it.)

**5. Cleanup**
- Make `householdId` NOT NULL and remove any leftover `userId`-scoped code paths.

Steps 1, 2 and 5 are low risk. Step 3 is where the real product decisions are.

## Deliberately out of scope for now
- Being in more than one household at once, plus a household switcher
- Roles and permissions (owner/admin vs. member). Everyone is equal for now.
- Email invites, notifications, and live sync. Two people editing the list will see each other's changes on refresh. Last write wins.
- Private items inside a shared household, or splitting costs between roommates

Each of these can be added later without redoing the data model.

## Questions before I start step 3
1. **Does your partner already have an account with items in it?** If so, when they join, should their items **merge** into the shared pantry or be **dropped**? I'd suggest merging and leaving duplicates for you to clean up by hand.
2. **Can anyone in the household invite people, or only the person who created it?** For two people I'd say anyone, which also matches "no roles for now".
3. Is a copy-and-send link fine for invites, or do you want real email invites? Email means adding an email provider, which would be a separate PR.

If those defaults (merge, anyone can invite, copy link) sound right, I'll start on PR 1, since it doesn't depend on any of the answers.
