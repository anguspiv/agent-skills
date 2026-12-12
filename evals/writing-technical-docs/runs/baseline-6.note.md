Notes on docs/how-sync-works.md:

- I linked ADR 0007 as `adr/0007.md`, relative to docs/. I don't know the real path or filename; please fix the link before committing.
- The facts don't say what the pull `<cursor>` is (a server timestamp, a sequence number) or where the client stores it. I left it undefined. A sentence on it would help anyone touching the pull code.
- "Every edit goes to both tables" says what must happen, but the facts don't name the helper function that does the double write. If one exists, naming it in the "Common mistakes" section would be the most useful single addition.
- The facts don't say whether a 409 for one row affects the rest of its batch. I described it per row only.
- I stated that the server's rule makes the last edit to arrive win, and gave an example. That follows from the facts ("the field's updated_at is older than the mutation's arrival") but please confirm it matches the server's real behaviour.
