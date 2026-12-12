# Pull request and merge request descriptions

The angusp-voice skill owns the PR body shape (two sentences, `Closes #N`,
You decide, Verified, files in `<details>`, 300 words above the fold). Read
[angusp-voice's docs reference](../../angusp-voice/references/docs.md) and
follow it. This file adds what a reviewer of a technical change needs on top.

## Rules

- **First two sentences**: what changes for a user or caller, and why. Not
  the commit list.
- **`Closes #N` goes after those two sentences**, unless the project
  defines a first-line marker.
- **Behaviour a reviewer must check**, as short rules with an example of
  each edge: "egg and eggs merge; flour and all-purpose flour do not".
- **Every deviation from the plan or issue** is a question with a default
  under You decide, or "Nothing" when there is none.
- **Verified**: one plain sentence per check with its result ("Unit tests
  pass, 312 of 312"). Commands go in `<details>`.
- **Follow-ups** link their issue numbers.
- **File list only inside `<details>`**, never above it.
- An MR on GitLab follows the same shape; use `Closes #N` the same way.
