---
name: writing-technical-docs
description: Use when writing or rewriting a technical document that people and agents will read later. ADRs, READMEs, how-tos and runbooks, investigation and incident reports, specs and design docs, explanations of how a system works, reference pages, pull request and merge request descriptions. Trigger on "write the README", "document this", "write docs for", "ADR for", "write a how-to", "write a runbook", "write a report on", "write the postmortem", "spec this out", "design doc", "write the PR description", "MR description", or notes, a thread or a diff that must become a document in a repository.
license: MIT
metadata:
  version: "0.1.0"
  author: anguspiv
---

# writing-technical-docs

## Overview

A technical document is read twice. A person skims it to decide what to
do. An agent lands in the middle of it from a search or a link and acts on
whatever it finds there. Both need the point first, one name for each
thing, every fact traceable to a source, and sections that make sense on
their own.

This skill stands alone. When the `angusp-voice` skill is also installed
and the document is written on Angus's behalf, its sentence rules apply on
top; where the two differ for a document in a repository, this skill wins.

## Pick the type

Each type has one job. A document that tries to do two jobs does both
badly, so split it or link out.

| The reader needs to | Write | Skeleton |
| --- | --- | --- |
| know why a choice was made, years later | ADR | [references/adr.md](references/adr.md) |
| finish one task, step by step | how-to or runbook | [references/how-to.md](references/how-to.md) |
| decide what to do about something found | report | [references/report.md](references/report.md) |
| review and merge a change | PR or MR description | [references/pr-description.md](references/pr-description.md) |
| start using or look something up | README or reference page | [references/readme.md](references/readme.md) |
| understand how something works before building on it | explanation or spec | [references/readme.md](references/readme.md#explanation-and-spec) |

Read the skeleton for the type before writing.

## The repository's conventions come first

Before writing, look for what the repository already does: a template
(`.github/pull_request_template.md`, `.gitlab/merge_request_templates/`,
`docs/adr/template.md`), existing documents of the same type, a style or
contributing guide. Follow their headings, order, numbering, file names
and required sections exactly. The skeletons here fill the gaps; their
content rules (point first, facts traced, costs stated) apply inside
whatever structure the repository uses.

## The shape of every document

1. **Title** that names the thing or the task in the reader's words:
   "Restore the database from a snapshot", not "Database operations".
2. **Opening paragraph**, before any heading: what this document is and its
   main point, decision or action, in two or three sentences. Where the
   repository's template fixes the opening (an ADR's metadata, a PR
   template's first section), put those sentences at the start of the
   first section that allows prose.
3. **Sections in the skeleton's order.** Each heading says what the
   section holds, so the headings alone read as an outline.
4. **Evidence last**: file lists, raw output, long tables, commands the
   reader does not run. In a PR or GitHub post, under `<details>`.

## Facts

Every number, command, path, flag, name and date comes from the source you
were given or from something you checked. Keep each number's unit, its
exact value as the source states it, and the conditions it was measured
under. Say what was not measured or not done in plain words; never let a
gap read as a fact. Inferences are facts too: what a failure means, what
an exit code signals, whether a step can be undone, what a diagram arrow
says. Write them only as far as the source supports.

When the source lacks something the reader needs, look it up first: the
repository's files, `git log`, existing documents, today's date. Write a
placeholder in angle brackets, `<run-id>`, only for what you cannot find.
Add a command the source does not contain only when you are certain it
exists and does what you say.

A name the reader may not know (an internal tool, a teammate's shorthand,
another skill) gets a few words of explanation at first use, or is
replaced by what it did.

## Written for agents as well as people

- Name things the same way every time. An agent treats "the runner", "the
  build host" and "the CI box" as three things.
- Each section stands alone. Name the subject again instead of opening a
  section with "it" or "this". Link to a heading instead of writing "as
  mentioned above".
- Exact identifiers go in backticks: commands, paths, environment
  variables, flags, status values, error codes. UI labels go in bold:
  **Settings > Tokens**.
- Code goes in fenced blocks with a language. The sentence before a block
  says when to run it; the sentence after says what success looks like.
- A numbered step holds one action.
- Tables, diagrams and pictures appear only where they say something
  faster than sentences; read [references/visuals.md](references/visuals.md)
  before adding one.

## Before it ships

First, the AI-tells pass. If the `humanizer` skill is available (it may
be listed as `humanizer:humanizer`), invoke it on the draft in its
embedded mode, which returns only the final text. Then compare its
rewrite with your draft. Put back anything it dropped or changed: a fact,
a number, an identifier in backticks, a bold UI label, fenced code, a
command, a link target, a `<details>` block, a `<placeholder>`, a heading
or checklist item the repository's template requires, the opening's
statement of what the document is, and a subject named again so a
section stands alone. Take out anything it added that the source does not
support, such as a new example, number or claim. If `humanizer` is not
available, use the tells list in
[references/plain-english.md](references/plain-english.md#tells-to-cut)
instead.

Then read [references/plain-english.md](references/plain-english.md) and
read the finished document once for each line:

1. **Grammar.** The grammar list in plain-english.md, sentence by sentence.
2. **Plain.** Small words from plain-english.md, and no tell put back
   by your edits. No emoji. Bold only UI
   labels and, in a glossary-style list, the term being defined; never a
   sentence.
3. **Point first.** The title, opening and headings alone tell a reader
   what to do or what was decided.
4. **Faithful.** Each fact and inference traces to the source or to
   something you checked; each placeholder is one you could not fill.
5. **Length.** Within the type's budget in its skeleton. Cut repetition
   first: a fact stated in the opening is not restated later unless the
   later section adds to it.

## Hand-off note

After the document, tell the person who asked, in your reply and never in
the file or the body you post: each placeholder left, each command or fact
you added, each question the source left open. One line each. Nothing to
flag means no note.

## Common mistakes

| drift | fix |
| --- | --- |
| Rejected options left out of an ADR | Each rejected option gets a line with the reason it lost. |
| A how-to that explains the system for three paragraphs before step 1 | Two sentences of why, a prerequisites list, then steps. Background goes in an explanation. |
| A report that retells the investigation in order | The finding and the recommendation first; the trail after. |
| A PR body that ignores the repository's template | Fill the template's sections in order; the opening sentences go in its first section. |
| A plausible error meaning, date or count written as fact | Look it up; if you cannot, a placeholder and a line in the hand-off note. |
| The hand-off note pasted into the committed file | The note goes in your reply only. |
| The same fact in the summary, a section and the conclusion | Say it once where it is used. |
