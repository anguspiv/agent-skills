# Reports

A report hands findings to people who must decide what to do. The reader
wants the answer and the decision, then enough evidence to trust them. They
do not want the investigation retold in the order it happened.

## Rules

- **Opening paragraph: cause, recommendation, and the number that proves
  it.** "Search is slow because no index matches its query; adding one cut
  the largest account from 2.9 s to 41 ms on staging. Apply it with
  `CREATE INDEX CONCURRENTLY`."
- **State where things stand** in one line near the top: tested where,
  applied where, nothing changed in production.
- **Numbers keep their units and conditions**: percentile, sample size,
  tool, environment.
- **Measured and not measured are separate.** A section or list for what
  is unknown, each item with what it would take to find out.
- **Decisions as a numbered list**, each with the recommended answer and
  one sentence why, and any risk (a lock, a cost, a dependency) in the
  same item. A command the team would run to act on a decision goes in
  that item, not under Method.

## Skeleton

```markdown
# <Subject>: <finding in a phrase>

<Cause, recommendation, the proving number. Status line: what is and is
not applied.>

## Decisions

1. <Question>? Recommended: <answer>, because <reason>. <Risk.>

## Findings

<What was measured, with units and conditions. Tables for before and after.>

## Not yet known

- <Gap>, <what would close it>.

## Method

<How it was measured, commands, raw output. Short.>
```

Budget: 450 words, not counting tables and code.
