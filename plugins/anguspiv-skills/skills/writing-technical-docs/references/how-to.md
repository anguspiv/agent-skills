# How-tos and runbooks

A how-to gets one reader through one task. A runbook is a how-to for an
operator under pressure, during an incident or a scheduled chore. People
and agents both follow them literally, so every step must be safe to run
in the order written.

## Rules

- The title is the task, verb first: "Restore the database from a
  snapshot".
- Say when and why in two sentences at most, then stop. Background belongs
  in an explanation document; link it.
- List prerequisites before step 1: access, tools, where to run.
- Number the steps, one action each. A step that needs two commands, or
  "do X, then Y", is two steps.
- Order the steps safely. When a step deletes, revokes, overwrites or
  sends something, put every check before it, and say in that step what
  must be true first. Say that a step cannot be undone only when the
  source says so.
- Every check says what success looks like (the exact output to expect)
  and what to do if it fails. Say what a failure means only when the
  source says so; otherwise name what to check.
- Never put a secret on the command line or in shell history; use the
  tool's prompt or an editor, and say why in one clause.
- End with how the reader knows they are done, and when the task comes
  round again, if it recurs.

## Skeleton

```markdown
# <Verb> <thing>

<When and why, two sentences at most. The one rule that matters, if there
is one, such as "Take the new snapshot before you drop the old database.">

## Before you start

- <Access or tool>

## Steps

1. <One action.>

   ```sh
   <command>
   ```

   <Expected output. What to check if it differs.>

2. ...

## Done when

<The observable result.>
```

Use one Steps list, or one heading per phase when the task has distinct
phases with several steps each. Budget: 500 words, not counting code
blocks.
