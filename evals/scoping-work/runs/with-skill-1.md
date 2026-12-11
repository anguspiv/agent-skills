This fits in two PRs. The first moves items and the shopping list from a person to a household, and nothing changes for users. The second lets your partner join with an invite link. Roles, member management and invite emails can wait until roommates actually move in.

**Goal:** "my partner and I want to share one pantry, so we both see the same items and the same shopping list." It's just the two of you for now, and it should still work for roommates later.

| item | decision | why | what would bring it back |
| --- | --- | --- | --- |
| Household that owns items and the shopping list | keep | Both of you seeing the same data needs one owner that isn't a single user. Build it as a household with any number of members, not a "partner" field, so roommates fit later without a rewrite. | |
| Joining someone's household | narrow: share an invite link that a signed-in person opens and accepts | Two people need exactly one way to end up in the same household. A link you send by text is enough. | Roommates who need invites sent by the app |
| Invite emails | later | You can send the link to your partner yourself. | Inviting people you don't message directly |
| Roles (owner/admin/member) | later | Two equal members don't need permissions to share a pantry. | A roommate who shouldn't be able to remove others |
| Leave or remove a member | later | Nobody needs to leave a two-person household on day one. A manual DB fix covers the rare case. | A roommate moving out |
| Household settings screen (name, member list, multiple households) | later | Seeing the same items and list doesn't depend on any of it. | Someone belonging to more than one household |

## Slices

**1. Items and shopping lists belong to a household (no visible change)**
- Add `Household` and `User.householdId`. Add `householdId` to `Item` and `ShoppingList`.
- Migration: every existing user gets a household of one, and their rows get that household's id. Leave `userId` in place for now.
- New sign-ups get a household of one when they register.
- Every read and write of items and lists filters by the signed-in user's `householdId` instead of `userId`.
- **Done when:** the existing test suite passes. On a copy of production data, each user's item and list counts are the same before and after the migration. A new test signs up two users, adds an item as user A, and confirms that user B's item and list queries don't return it.

**2. Your partner joins your pantry with an invite link**
- An "Invite someone" button creates an unguessable link tied to your household.
- Your partner signs in or signs up, opens the link, and sees "Join [your] pantry?" with Accept and Cancel. Nothing changes until they press Accept.
- When they accept, their `householdId` switches to yours. Their existing items and shopping list rows move into the shared household, so nothing they entered is lost. If you'd rather drop their rows instead, say so before this slice.
- Day-one cases: a partner who signs up through the link, a partner who already has items, opening the link while already in that household (show "You're already in this pantry"), and a used or invalid link (show an error and leave everything as it was).
- **Done when:** with accounts A and B, A clicks Invite and B opens the link and presses Accept. After that, an item A adds shows up for B after a refresh, and so does a shopping-list entry B adds for A. A third account that never accepted can't see either one, and opening an already-used link shows the error.

Next step: to file these two slices as tickets, use writing-issues.
