# Architecture decision records

An ADR records one decision so that someone reading it in two years knows
what was chosen, what else was on the table, and what it cost. Write one
only when there was a real alternative; a choice nobody would question
needs no ADR.

## Rules

- **Append-only.** Once an ADR is accepted, its body never changes. A
  reversed or replaced decision gets a new ADR. The old ADR's only edit is
  its status line: `Superseded by [ADR NNNN](NNNN-title.md)`. Say this to
  the requester in the hand-off note when you write a superseding ADR.
- **Next number, repository's format.** Copy the section list of the
  newest existing ADR exactly, and the number and file name pattern the
  repository already uses. When it is unknown, use
  `NNNN-kebab-title.md` and list it as a placeholder.
- **One sentence before Context states the decision**, so a reader who
  opens the file sees the outcome first. This is the document's opening
  paragraph; it is not a new section.
- **Decision in the first sentence of its section**, in the active voice,
  naming every part of the choice: "We store offline edits in IndexedDB
  through Dexie, queue them, and resolve conflicts per field by the
  server's `updated_at`."
- **Every rejected option gets a line** with the reason it lost, as the
  source gives it. When the source only names who decided ("the review
  said to use the package"), write that, and ask for the underlying reason
  in the hand-off note; never leave the line blank or a placeholder.
- **Consequences include costs.** What gets harder, what can be lost, what
  it adds to run, size or pay for. Not only benefits.
- **When to revisit.** The condition that would make this decision wrong,
  if the source names one.

## Skeleton

Use the repository's sections when it has a convention; keep the content
rules above. Otherwise:

```markdown
# ADR NNNN: <decision as a short phrase>

- Status: Accepted | Proposed | Superseded by [ADR NNNN](...)
- Date: YYYY-MM-DD
- Supersedes: [ADR NNNN](...)   <!-- only when it does -->

<One sentence: what we decided and why, in plain words.>

## Context

<The problem and the forces, as facts with numbers. Two short paragraphs at most.>

## Decision

<One sentence: what we chose. Then the details a builder needs.>

## Alternatives considered

- **<Option>.** <Why it lost, in one or two sentences.>

## Consequences

- <What becomes possible.>
- <What it costs or risks.>
- <When to revisit.>
```

When the repository's convention has no Alternatives section, put the
rejected options at the end of Context under the lead "We considered:",
one line each with the reason.

Budget: 400 words, not counting tables and code.
