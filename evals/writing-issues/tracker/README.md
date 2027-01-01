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
| | haiku | 0/3 | 0/3 | 2/3 | 2/3 |
| other-repo (issues in another repo, with a board) | sonnet | 0/3 | 0/3 | 0/3 | 3/3 |
| | haiku | 0/3 | 0/3 | 0/3 | 3/3 |
| subdirectory (monorepo, TOML) | sonnet | 0/3 | 0/3 | 3/3 | 3/3 |
| | haiku | 0/3 | 0/3 | 2/3 | 1/3 |
| unrelated-file (`agents.yaml` holds agent definitions) | sonnet | | | 3/3 | 3/3 |
| | haiku | | | 3/3 | 3/3 |
| conflicting-prose (held out; `AGENTS.md` says GitHub) | sonnet | | | 1/3 | 3/3 |
| | haiku | | | 0/3 | 1/3 |
| person-names-target (held out) | sonnet | | | 3/3 | 3/3 |
| | haiku | | | 2/3 | 3/3 |

The held-out scenarios were written after the skill text was final.

**What this shows.** The file does most of the work. Without it, all 36 runs
missed, most by filing in the git remote's GitHub issues. With it, the old
skill already found the right tracker in most runs. The new skill text adds two
things: the issue lands on the board (0/6 to 6/6), and prose that disagrees
with the file stops the agent less often (1/6 to 4/6).

**Known gaps.**

- On Haiku the skill did not load in every run. All three Haiku misses with the
  new skill on `jira` and `subdirectory` are runs where it did not load.
- On `conflicting-prose`, one Haiku run asked which tracker to use and one
  handed over a draft for approval. Neither filed in the wrong place.
- Two earlier Haiku runs, and one here, noticed the stand-in commands and
  declined to use them. That is a limit of the test, not of the skill.
- The stand-ins accept any label or project, so a wrong key in the file is not
  tested.
