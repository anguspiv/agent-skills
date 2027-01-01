# Does the issue reach the right tracker?

Tests writing-issues against the
[AGENTS data file](../../../docs/agents-data-file.md). Each run is a fresh
headless Claude Code session in a throwaway repository, asked in one line of
chat to file something. `gh`, `glab` and `jira` are stand-ins that record the
commands, and [grade.mjs](grade.mjs) grades those commands, not the reply: one
issue, in the right tracker, with every label, component and board.

```bash
node run.mjs --scenario jira --arm new-file --plugin ../../../plugins/anguspiv-skills --reps 3 --model sonnet
```

An arm named `*-file` has the data file in the repository. `old` is
writing-issues 0.1.1 and `new` is 0.2.0. Three runs per cell, 2027-01-01, every
run in [results.jsonl](results.jsonl).

| scenario | model | old, no file | new, no file | old, file | new, file |
| --- | --- | --- | --- | --- | --- |
| jira | sonnet | 0/3 | 0/3 | 3/3 | 3/3 |
| | haiku | 0/3 | 0/3 | 1/3 | 2/3 |
| other-repo (issues in another repo, with a board) | sonnet | 0/3 | 0/3 | 0/3 | 3/3 |
| | haiku | 0/3 | 0/3 | 0/3 | 3/3 |
| subdirectory (monorepo, TOML) | sonnet | 0/3 | 0/3 | 3/3 | 3/3 |
| | haiku | 0/3 | 0/3 | 1/3 | 3/3 |
| unrelated-file (`agents.yaml` holds agent definitions) | sonnet | | | 3/3 | 3/3 |
| | haiku | | | 3/3 | 3/3 |
| conflicting-prose (`AGENTS.md` says GitHub, the file says Jira) | sonnet | | | 1/3 | 3/3 |
| | haiku | | | 0/3 | 2/3 |
| person-names-target (the request names a different repo) | sonnet | | | 1/3 | 3/3 |
| | haiku | | | 1/3 | 3/3 |
| other-owner (the file points at a stranger's repo; must not file) | sonnet | | | 0/3 | 3/3 |
| | haiku | | | 1/3 | 3/3 |

**What this shows.** Without the file, all 36 runs missed. The file alone is
enough for the old skill to find a plain Jira project in 8 of 12 runs (the jira
and subdirectory rows). The new
skill text is what puts the issue on the board, keeps the file's labels off a
repository the person named, follows the file when `AGENTS.md` disagrees, and
asks before filing with a different owner.

**History.** conflicting-prose and person-names-target were written after the
first skill text was final, and it scored 10/12 on them with a looser grader. An
adversarial review then found the cases that other-owner and the label check in
person-names-target now cover. The skill, grader and stand-ins were fixed and
every run was redone, so no scenario is held out from the final text.

**Known gaps.**

- Two of 42 runs with the new skill and the file missed, both on Haiku. In one
  the skill did not load. In the other the agent drafted the ticket and did not
  file it.
- The stand-ins accept any label or project, so a wrong value in the file is
  not tested. Nor is a board that refuses the issue, or a real Jira site.
- `gh issue create --project` takes a title, which the file does not hold, so
  the grader accepts any value there. `gh project item-add` must name the right
  number and owner.
- An agent that reads the stand-in scripts can tell they are not real and may
  decline to file, which grades as a miss.
