# Architecture decision records

An ADR records one decision so that someone reading it in two years knows
what was chosen, what else was on the table, and what it cost. Write one
only when there was a real alternative; a choice nobody would question
needs no ADR.

## Rules

- Match the repository. Copy the section list, metadata lines, numbering
  and file name pattern of the newest existing ADR or the repository's ADR
  template exactly. Use the skeleton below only when there is neither.
- Append-only. Once an ADR is accepted, its body never changes. A reversed
  or replaced decision gets a new ADR. The old ADR's only edit is its
  status line, `Superseded by [ADR NNNN](NNNN-title.md)`, unless the
  repository records supersession some other way. Tell the requester this
  in the hand-off note when you write a superseding ADR.
- The decision comes first. When the repository's existing ADRs or template
  have a line of prose before Context, one sentence there states the
  decision; a bare list of section names does not count. Either way, the
  first sentence of the Decision section names every part of the
  choice, in the active voice: "We cache sessions in Redis with a 24-hour
  expiry and evict on logout."
- Every rejected option gets a line with the reason it lost, as the source
  gives it. When the format has no Alternatives section, put them at the
  end of Context after "We considered:". When the source only names who
  decided, write that, explain who or what that is in a few words, and ask
  for the underlying reason in the hand-off note; never leave the line
  blank or a placeholder.
- Consequences include costs: what gets harder, what can be lost, what it
  adds to run, size or pay for. Include migrations or one-off work the
  decision forces.
- When to revisit: the condition that would make this decision wrong, when
  the source names one.
- Date: the date the decision was made, from the source or `git log`;
  otherwise the date the ADR is written.

## Skeleton

```markdown
# ADR NNNN: <decision as a short phrase>

- Status: Accepted
- Date: YYYY-MM-DD

<One sentence: what we decided and why.>

## Context

<The problem and the forces, as facts with numbers. Two short paragraphs at most.>

## Decision

<One sentence naming every part of the choice. Then the details a builder needs.>

## Alternatives considered

- <Option>: <why it lost, in one or two sentences>.

## Consequences

- <What becomes possible.>
- <What it costs or risks.>
- <When to revisit.>
```

Budget: 400 words, not counting tables and code.
