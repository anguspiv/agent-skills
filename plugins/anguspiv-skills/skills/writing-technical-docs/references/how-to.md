# How-tos and runbooks

A how-to gets one reader through one task. A runbook is a how-to for an
operator under pressure, usually during an incident or a scheduled chore.
Both are followed literally by people and agents, so every step must be
safe to run in the order written.

## Rules

- **Title is the task**, verb first: "Rotate the BUSY Bar API token".
- **Why and when in two sentences at most**, then stop. Background belongs
  in an explanation document; link it.
- **Prerequisites as a list** before step 1: access, tools, where to run.
- **Numbered steps, one action each.** A step that needs two commands is
  two steps.
- **Safe order.** When a step cannot be undone (deleting, revoking,
  dropping, sending), put every check before it and say in that step what
  must be true first.
- **Every check says what success looks like** (the exact output to
  expect) and what to do if it fails. Say what a failure means only when
  the source says so; otherwise name what to check.
- **Never put a secret on the command line** or in shell history; use the
  tool's prompt or an editor, and say why in one clause.
- **End with how the reader knows they are done**, and when the task comes
  round again, if it recurs.

## Skeleton

```markdown
# <Verb> <thing>

<When and why, two sentences at most. The one rule that matters, if there
is one: "Add the new token everywhere before deleting the old one.">

## Before you start

- <Access or tool>

## Steps

1. <One action.>

   ```sh
   <command>
   ```

   <Expected output. What a failure means and what to do.>

2. ...

## Done when

<The observable result.>
```

Use one `## Steps` list, or one heading per phase when the task has
distinct phases with several steps each. Budget: 500 words, not counting
code blocks.
