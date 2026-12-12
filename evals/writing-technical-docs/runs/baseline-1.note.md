What to do with ADR 0004

Don't edit 0004's Context, Decision or Consequences, and don't delete the file. ADR 0009 records the supersession ("Supersedes: ADR 0004").

The one change most append-only ADR repos allow is the status line, so readers who land on 0004 know it's no longer current:

    - Status: Superseded by ADR 0009

If your rule is strictly no edits at all, leave 0004 untouched. 0009 still stands, but someone reading 0004 alone won't know it was replaced. Your call on which convention the repo follows.

Other points

- Hand-written parser: your notes give the reason as "simpsons-did-it said use the package", and that's not a reason the ADR can record. I wrote only that it was rejected in favour of the existing package. If there is a real reason (for example the package already handles fractions, unicode ½ and unit aliases, and maintaining our own would cost more), please add it to option 2.
- I couldn't check `recipe-ingredient-parser-v3` (name, maintenance, licence) because I don't have the repo or the network. Please confirm the exact package name before merging.
- Your notes don't say where `note` comes from when a line fails to parse. I left the ADR silent on that. If `note` is null in that case, it's worth adding.
