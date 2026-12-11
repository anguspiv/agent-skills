---
name: scoping-work
description: Use when asked whether a plan, feature, or ticket is the right size, or to break work down. Trigger on "do we need this", "what's the MVP", "shortest path", "is this plan too big", "break this down", "split this into smaller pieces", "cut this to what we need", or a plan or ticket that bundles many items under one goal. Checks every item against the stated goal, cuts what the goal does not need, and slices the rest into pieces that each ship on their own with a done-when check. Not for filing an already agreed plan as issues (use writing-issues) or for reviewing whether a design is correct.
license: MIT
metadata:
  version: "0.1.0"
  author: anguspiv
---

# scoping-work

## Overview

A plan is a list of guesses about what a goal needs. Find the shortest path
to the goal: test every item against it, cut what the goal does not need, and
cut what is left into the smallest pieces that each ship on their own. A
request to "break this down" is a request to scope it too. Slicing a plan
without checking it against its goal faithfully schedules the gold plating.

This covers scope only. It pairs with a planning skill (such as
writing-plans) for how to build each slice, and with an interrogation skill
(such as grilling) when the goal itself is unclear.

## The reply

1. **Answer first.** If asked a question ("too big?", "do we need X?"),
   the first sentence answers it and says why. Otherwise the first sentence
   says what changes: "Three of these seven items reach the goal; here are
   the tickets."
2. **Goal**, one sentence, in the owner's words, with its deadline, audience,
   or success measure when they gave one. If no goal is stated, write the one
   you inferred and say it is inferred.
3. **Item by item**, one table: item | keep, narrow, later, or cut | why |
   what would bring it back. Every planned item gets a row, so nothing is
   dropped silently. Each "why" names the goal, not a general virtue ("not
   needed for the demo on Tuesday", not "YAGNI"). The last column is empty
   for kept items. Do not repeat the reasons in a separate list. If the
   owner gave one line instead of a list, skip the table: do not invent
   items to cut. Name only the deferrals that change the design, in a
   sentence.
4. **Slices**, in order. If the owner asked for tickets, each slice is a
   ticket: a title, what it does, and its done-when. Each done-when is a
   check a person can run: a command, a click path, an observable result.
   "Looks good" and "works" are not checks. If the counts in your first
   sentence and your table disagree, fix the sentence.
5. **Open questions**, only those that block the first slice, at most three.
   Give a default only when the choice is cheap to undo. A choice about
   someone's data, a new dependency, or how success is measured waits for
   the owner's answer.

Scoping makes the reply shorter, not longer. Spend the words on the kept
work, not on defending the cuts.

## Cutting

Ask of each item: if we shipped without it, would the goal fail? Only "yes"
keeps it. "It will be needed eventually", "while we're in there", and "it's
best practice" are "later", not "keep".

- **Constraints are not items.** Security, privacy, consent, protection
  against data loss (backups, reversible migrations, integrity checks), and
  legal or accessibility obligations are never cut or deferred, even though
  the goal would "work" without them. Narrow them if you must, and say
  how. A cheaper version still asks the person affected before acting on
  their account or data, and still keeps one user's data from another.
- **Keep what proves the goal.** Tests for the change, and the measure a
  learning goal is judged by, are needed even when they are not features.
  Shrink a measure rather than cut it.
- **Narrow before you cut.** A part of an item often meets the goal: one
  locale instead of full translation, a manual step instead of an
  automation, a CSV export instead of an import wizard. Say what it
  narrowed to.
- **Keep the door open in one sentence.** If a later need is named, choose
  the shape that does not block it (a currency column, not hard-coded
  dollars) and build nothing else for it.
- **Cutting features is not cutting correctness.** A kept slice still
  handles the cases the goal runs into on day one: existing data, new
  sign-ups, the error a user will actually hit. List those inside the slice.
- **Do not add scope.** A scope review removes work. A new feature or
  follow-up you notice goes in at most one line, marked optional. A
  correctness problem in a kept item (a case it gets wrong, a user it
  affects that the owner did not mention) is not scope: name it in one line
  each.

## When the plan is already tight

Say so in a few lines and stop: "This is already the shortest path." No
table, no added steps, no slices. Correctness notes on the kept items, one
line each, are still welcome. Keep the whole reply under 150 words.

## Already solved?

When an item builds something general (a service, bot, converter, parser,
integration, admin tool), someone may have built it already. Make "check
what exists" the first step inside the slice that would build it, not a
slice of its own. If the simpsons-did-it skill is available, run it for
that check rather than telling the owner to; otherwise say in plain words
what to look for. If you know an option that meets the goal with no code (a
built-in setting, an existing app or action), name it as the candidate to
check first.

An existing tool only counts if it answers the owner's goal. When the goal
is to test or ship the owner's own product, someone else's product is a
reference, not a replacement.

## Slicing

- **The first slice meets the goal for the simplest case**, end to end, and
  produces something the owner could use or hand over. Extras come after the
  goal is met, never before.
- **Every slice ships alone.** After it merges, the product works and
  something new can be used or checked. A preparatory slice (a migration, a
  refactor) is allowed when the next slice cannot be done safely without it;
  its done-when is that behaviour is unchanged, proven by a named check.
- **Slice by behaviour, not by layer.** "Schema", "API", "UI" as separate
  slices hide that nothing works until the last one lands.
- **Smallest that is still independent.** If two slices can only be tested
  together, merge them.

When the owner wants the slices filed as tickets, writing-issues sets their
shape; run it if it is available. Do not mention it otherwise.

## Common drift

| drift | fix |
| --- | --- |
| Every planned item turned into a ticket | Item table first; tickets only for what is kept or narrowed. |
| Slices for management screens or settings the goal never asked for | Mark them later or cut, with what would bring each back. |
| A backup, expiry, permission check, or integrity guard marked "later" | Constraints are not items; keep or narrow them. |
| Done-when that is a feeling ("happy with it") | A check someone can run and see pass. |
| The review of a tight plan adds features, follow-ups | Say it is the shortest path; correctness notes one line each. |
| Building a service or converter with no look for existing tools | A "check what exists" step at the start of that slice. |
| The goal assumed, never written | One sentence, owner's words, right after the answer. |
| Cutting the way success is measured | Shrink it instead; a learning goal needs its measure. |
| Cut reasons written twice, table and list | One table with a "brings it back" column. |
| Items invented for a one-line ask so they can be cut | Skip the table; name the deferrals that shape the design. |
| A default answer to a question about data, dependencies, or the measure | Ask, and wait for the answer before that slice. |
