---
name: scoping-work
description: Use when reviewing a plan, feature, or ticket before work starts, or when asked to break work down. Trigger on "do we need this", "what's the MVP", "shortest path", "is this plan too big", "break this down", "split this into tickets", "review the plan before I start", or a plan or ticket that bundles many items under one goal. Checks every item against the stated goal, cuts what the goal does not need, and slices the rest into pieces that each ship on their own with a done-when check.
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
   dropped silently. If the owner gave one line instead of a list, list
   only the parts you would otherwise build, at most six rows. Each "why"
   names the goal, not a general virtue ("not needed for the demo on
   Tuesday", not "YAGNI"). The last column is empty
   for kept items. Do not repeat the reasons in a separate list.
4. **Slices**, in order. If the owner asked for tickets, each slice is a
   ticket: a title, what it does, and its done-when. Each done-when is a
   check a person can run: a command, a click path, an observable result.
   "Looks good" and "works" are not checks.
5. **Open questions**, only those that block the first slice, at most three,
   each with the default you will use if nobody answers.

Use writing-issues to file the slices as issues, and simpsons-did-it for any
item that may already exist (see below). Name the handoff in one line.

Scoping makes the reply shorter, not longer. Spend the words on the kept
work, not on defending the cuts.

## Cutting

Ask of each item: if we shipped without it, would the goal fail? Only "yes"
keeps it. "It will be needed eventually", "while we're in there", and "it's
best practice" are "later", not "keep".

- **Keep what proves the goal.** Tests for the change, and the measure a
  learning goal is judged by, are needed even when they are not features.
  Shrink a measure rather than cut it.
- **Narrow before you cut.** A part of an item often meets the goal: one
  locale instead of full translation, a manual step instead of an
  automation, a CSV export instead of an import wizard. Say what it narrowed to.
- **Keep the door open in one sentence.** If a later need is named, choose
  the shape that does not block it (a currency column, not hard-coded dollars)
  and build nothing else for it.
- **Narrowing never drops consent or safety.** A cheaper version still
  asks the person affected before acting on their account or data, and
  still keeps one user's data from another.
- **Cutting features is not cutting correctness.** A kept slice still
  handles the cases the goal runs into on day one: existing data, new
  sign-ups, the error a user will actually hit. List those inside the slice.
- **Do not add.** A scope review removes work. A risk or improvement you
  notice goes in at most one line, marked optional. Required work the owner
  did not plan is allowed only when the goal fails without it, and then it
  says so.

## When the plan is already tight

Say so in a few lines and stop: "This is already the shortest path." No
table, no added steps, no slices. Keep the whole reply under 150 words.

## Already solved?

When an item builds something general (a service, bot, converter, parser,
integration, admin tool), someone may have built it already. Do not research
it here. Add one line, "Check what exists before building this: use
simpsons-did-it", and make that check the first step inside the slice that
would build it, not a slice of its own. If you know an option that meets the
goal with no code (a built-in setting, an existing app or action), name it
as the candidate to check first.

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

## Common drift

| drift | fix |
| --- | --- |
| Every planned item turned into a ticket | Item table first; tickets only for what is kept or narrowed. |
| Slices for management screens, settings, cleanup the goal never asked for | Mark them later or cut, with what would bring each back. |
| Done-when that is a feeling ("happy with it") | A check someone can run and see pass. |
| The review of a tight plan adds tests, edge cases, follow-ups | Say it is the shortest path; optional notes at most one line each. |
| Building a service or converter with no look for existing tools | One line handing it to simpsons-did-it, as the first step of that slice. |
| The goal assumed, never written | One sentence, owner's words, right after the answer. |
| Cutting the way success is measured | Shrink it instead; a learning goal needs its measure. |
| Cut reasons written twice, table and list | One table with a "brings it back" column. |
| A thin slice that breaks a case the goal hits on day one | Name that case inside the slice. |
| A narrowed item that skips the other person's consent | Keep the accept step; narrow something else. |
