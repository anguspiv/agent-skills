# Reports

A report hands findings to people who must decide what to do: an
investigation, an incident review or postmortem, an audit. The reader
wants the answer and the decision first, then enough evidence to trust
them. The investigation is not retold in the order it happened.

## Rules

- The opening paragraph gives the cause, the recommendation, and the one
  number that proves it: "Checkout fails for 3% of orders because the
  payment client times out after 5 s; raising the timeout to 15 s cleared
  every failure in a one-day replay."
- One line near the top says where things stand: what was tested where,
  what is applied where, what has not changed.
- Every number keeps its unit, its exact value and its conditions:
  percentile, sample size, tool, environment.
- What was measured and what was not are separate. List each unknown with
  what it would take to find out.
- Decisions are a numbered list. Each item gives the question, `Default:`
  the recommended answer, one sentence why, any risk (a lock, a cost, a
  dependency), and the command the team would run to act on it.

## Skeleton

```markdown
# <Subject>: <finding in a phrase>

<Cause, recommendation, the proving number.>

Status: <what is and is not applied>.

## Decisions

1. <Question>? Default: <answer>, because <reason>. <Risk.>

## Findings

<What was measured, with units and conditions. A table for before and after.>

## Not yet known

- <Gap>: <what would close it>.

## Method

<How it was measured. Short.>
```

Budget: 450 words, not counting tables and code.
