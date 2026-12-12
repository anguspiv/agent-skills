---
name: writing-technical-docs
description: Use when writing or rewriting a technical document that people and agents will read later. ADRs, READMEs, how-tos and runbooks, investigation or status reports, specs and design docs, API or reference pages, pull request and merge request descriptions. Trigger on "write the README", "document this", "ADR for", "write up the decision", "write a how-to", "write a runbook", "write a report", "spec this out", "write the PR description", "MR description", or notes, a thread or a diff that must become a document in the repository.
license: MIT
metadata:
  version: "0.1.0"
  author: anguspiv
---

# writing-technical-docs

## Overview

A technical document is read twice. A person skims it on a phone to decide
what to do. An agent lands in the middle of it from a search or a link and
acts on whatever it finds there. Both need the point first, one name for
each thing, every fact traceable to a source, and sections that make sense
on their own.

**REQUIRED BACKGROUND:** angusp-voice sets the sentences: ask or outcome
first, one idea per sentence, plain words, its budgets for PR bodies and
README sections. This skill sets which document to write, its shape, and
the checks before it ships.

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

Read the skeleton for the type before writing. When the repository already
has documents of that type, its headings, numbering and file names win over
the skeleton; keep the skeleton's content rules.

## The shape of every document

1. **Title** that names the thing or the task in the reader's words:
   "Rotate the BUSY Bar API token", not "Token management".
2. **Opening paragraph**, before any heading: what this document is and its
   main point, decision or action, in two or three sentences. A reader who
   stops here knows what they needed.
3. **Sections in the skeleton's order.** Each heading says what the
   section holds, so the headings alone read as an outline.
4. **Evidence last**: file lists, raw output, long tables, commands the
   reader does not run. In a PR or GitHub post, under `<details>`.

## Facts

Every number, command, path, flag, name and date comes from the source you
were given or from something you checked. Keep each number's unit and the
conditions it was measured under ("p50 over 20 requests, staging copy").
Say what was not measured or not done in plain words; never let a gap read
as a fact. Inferences count as facts here: what a failure means, what an
exit code signals, which endpoint a step calls, what a diagram arrow says.
Write them only as far as the source supports, or list them in the
hand-off note.

When the reader needs something the source does not give (a file name, an
example IP, a value), write a placeholder in angle brackets, `<run-id>`,
and list it in the hand-off note. Add a command the source does not contain
only when you are certain it exists and does what you say, and list it in
the hand-off note too.

## Written for agents as well as people

- **Name things the same way every time.** Pick one name per thing and keep
  it; an agent treats "the runner", "the Mac mini" and "the nightly host"
  as three things.
- **Each section stands alone.** Name the subject again instead of "it" or
  "this" at the start of a section. No "as mentioned above" or "see below";
  link to the heading instead.
- **Exact identifiers in backticks**: commands, paths, env vars, flags,
  status values, error codes. UI labels in bold: **Settings > API tokens**.
- **Code in fenced blocks with a language.** The sentence before a block
  says when to run it; the sentence after says what success looks like.
- **One action per numbered step.** A check names the expected output and
  what a failure means.
- **Tables, diagrams and pictures** only where they say something faster
  than sentences; read [references/visuals.md](references/visuals.md)
  before adding one.

## Before it ships

Read [references/plain-english.md](references/plain-english.md), then read
the finished document once for each line:

1. **Grammar.** The grammar list in plain-english.md, sentence by sentence.
2. **Plain.** Small words, and none of the ten tells in plain-english.md.
   No emoji; bold only the first words of a list item or a UI label.
3. **Point first.** The title, opening paragraph and headings alone tell a
   reader what to do or what was decided.
4. **Faithful.** Each fact traces to the source; each placeholder and added
   command is in the hand-off note.
5. **Length.** Within the type's budget in its skeleton. Cut repetition
   first: a fact stated in the opening is not restated in a later section
   unless that section adds to it.

## Hand-off note

When you give the document to the person who asked, follow it with a note
of at most five bullets: placeholders to fill, commands or facts you added,
questions the source left open. Write the note for the requester, not into
the document. Nothing to flag means no note.

## Common mistakes

| drift | fix |
| --- | --- |
| Rejected options folded into Context | ADRs give each rejected option its own line with the reason it lost. |
| A how-to that explains the system for three paragraphs before step 1 | Two sentences of why, a prerequisites list, then steps. Background goes in an explanation doc. |
| A report that walks through the investigation in order | The finding and the recommendation first; the trail after. |
| `Closes #N` or a file list at the top of a PR | Two sentences on what and why first; files under `<details>`. |
| Bold on every label and on whole warnings | Bold the first words of a list item or a UI label, nothing else. |
| A plausible error meaning or example value written as fact | Placeholder in angle brackets, listed in the hand-off note. |
| The same fact in the summary, a section and the conclusion | Say it once where it is used. |
