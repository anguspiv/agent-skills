# Pull request and merge request descriptions

A PR or MR description is read by a reviewer who must decide whether to
merge, and later by anyone tracing why a line changed. It says what
changed and why, what the reviewer must decide or check, and how it was
verified.

## When the repository has a template

Look for `.github/pull_request_template.md`, `.github/PULL_REQUEST_TEMPLATE/`,
`docs/pull_request_template.md` or `.gitlab/merge_request_templates/`. When
one exists, fill every section it has, in its order, with its headings and
checklists. Put the two opening sentences at the start of its first
section, and fit the rules below inside its sections. Add nothing outside
the template's sections: no extra headings, details blocks or sign-off
lines. Leave no template
comment or placeholder behind. Tick a checklist item only when it is true
of this change; leave an item that does not apply unticked, with a few
words on why.

## When it does not

```markdown
<Two sentences: what changes for a user or caller, and why.>

Closes #<N>

## Decide

1. <A deviation from the plan or issue, as a question.> Default: <answer>,
   because <reason>.

## What to check

- <A behavior rule the reviewer should confirm, with an example of each
  edge.>

## Verified

- <One check per line, with its result as the run reported it.>

## Follow-ups

- <Work left for later, with its issue link.>

<details><summary>Commands and files</summary>

<Commands run, the file list, anything else.>

</details>

<The reviewer's next action, one line: "Merge when green." or "Reply on 1.">
```

## Rules

- The first two sentences say what changes and why, not the commit list.
- `Closes #N` follows them, unless the project defines a first-line
  marker for PR bodies.
- Every deviation from the plan or issue is a question with a default under
  Decide. When there is none, write "Nothing to decide." in its place.
- Behavior rules state each edge with a concrete example from the change:
  "a trailing slash is stripped; a double slash is kept".
- Verified gives each check's result exactly as the run reported it
  ("48 passed", not a total you did not see). Commands go in `<details>`.
- The file list appears only inside `<details>`.
- Budget: 300 words outside `<details>`.
