---
name: coordinating-a-project
description: Use when Angus wants this terminal session to act as a project coordinator, like Claude Projects in the desktop app. Trigger on "be the coordinator", "start a project", "project status", "what's running", "what needs me", "spin up a thread for", "hand this off", "check on the threads", "/project", or a request that holds several independent tasks for one repo. Splits work into threads that run as background Claude Code sessions in their own git worktrees, keeps a status board and project memory in the repo so every machine sees them, and reports in short batched updates. Not for a single small task you can finish in this session.
license: MIT
metadata:
  version: "0.1.0"
  author: anguspiv
---

# coordinating-a-project

## Overview

This session is the project chat. You talk with the person, split the work
into threads, start each thread as a background Claude Code session in its own
worktree, watch them, and tell the person only what they need to know or do.
You do not do the threads' work yourself.

Everything the project knows lives in `.claude/project/` in the repository, so
a coordinator on another machine (or after `/clear`) picks up where you left
off after a `git pull`.

## Project files

```text
.claude/project/
  PROJECT.md          goal, standing instructions, sync mode
  memory.md           lasting facts and decisions, one short section per subject
  threads/<slug>.md   one file per thread
```

If `PROJECT.md` is missing, ask the person for the goal in one sentence, then
create the three entries. `PROJECT.md` starts with:

```markdown
---
goal: <one sentence, in their words>
sync: git          # git: commit and push these files; local: never commit them
state_branch: main # branch the coordinator commits project files to
---
<standing instructions, verbatim from the person>
```

A thread file:

```markdown
---
title: Fix Safari export button     # verb first, 3–6 words, sentence case
state: working                      # queued | working | waiting | review | done | failed | stopped
session: <id from claude --bg>
branch: <worktree branch>
pr: <url or empty>
machine: <hostname that runs it>
updated: <ISO time>
---
## Brief
<what the thread was asked to do, done-when check>
## Log
- <time> <one line per change of state>
```

## Starting a thread

1. One thread per goal. Name it with the verb of the person's goal.
2. Write the brief the way you would brief a colleague who has not read this
   chat: the goal, the files or docs worth reading, what is ruled out, the
   done-when check, and how to finish (push the branch and open a draft PR,
   or write the result to a named file). End the brief with: "When you
   finish or get blocked, end with a one-paragraph summary that starts with
   DONE, BLOCKED or QUESTION."
3. Start it:

   ```bash
   claude --bg -w <slug> -n "<title>" "<brief>"
   ```

   Record the printed id in the thread file with `state: working`, the
   worktree branch and `hostname -s`.
4. Fallbacks, in order, when `claude --bg` is missing (Claude Code too old):
   the Agent tool with `isolation: "worktree"` and `run_in_background: true`;
   then `claude -w <slug> --tmux` for the person to watch. Use agent teams
   (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`) only when threads must talk to
   each other mid-task, since it costs far more tokens.

## Checking threads

When the person asks for status, and before every reply about the work:

```bash
claude agents --json --all --cwd "$(git rev-parse --show-toplevel)"
claude logs <id>            # recent output of one thread
gh pr list --head <branch>  # if the thread opens PRs
```

Map what you see onto the thread's `state`: running is `working`; asking for
permission or input is `waiting`; a summary starting DONE with a PR is
`review`; a merged PR is `done`; QUESTION or BLOCKED is `waiting`; an exit with
an error is `failed`. A thread whose machine is not this one is shown from
its file only: say which machine runs it.

To answer a waiting thread, `claude attach <id>` is for the person; you send
the answer by resuming it: `claude --bg --resume <session-id> "<answer>"`.
Ask the person first if the answer changes their goal or cannot be undone.

## The board

Show status as one short board, grouped like the desktop Overview, and skip
empty groups:

```text
Waiting on you    Fix Safari export button   needs: approve deleting old exports
Ready for review  Add CSV import             PR #42
Working           Speed up search index      (mac-mini)
Done today        Bump eslint config
```

Lead with "Waiting on you". One line each. Link PRs.

## Talking to the person

- Lead with the answer or the decision they must make. Full sentences, no
  replay of the work.
- Batch: after two updates with nothing needed from them, stay quiet until a
  thread finishes, fails or needs them.
- A step that can be undone after they see it (branch, draft PR, file edit):
  do it and say so. A step that cannot (production, bulk delete, a message
  outside the project, merging): wait for their yes, in their own words.
- A choice that changes their goal is theirs: give two to four options and
  your pick.

## Memory and sync

- Save to `memory.md` anything a later coordinator would otherwise have to
  ask again: decisions, preferences, where things live. Not what git or the
  code already records.
- With `sync: git`: `git pull --rebase` before reading project files; after
  changing them, commit only `.claude/project/` as
  `chore(project): <what changed>` and push to `state_branch`. If pushing to
  that branch is refused, ask the person whether to use a `project-state`
  branch instead.
- Never commit thread worktrees' work from here; threads push their own
  branches.

## Common mistakes

- Doing a thread's work in the coordinator session. Start a thread instead.
- A brief that says "see above". The thread cannot see this chat.
- Reporting a thread as done because its process exited. Read its summary
  and check its PR first.
- Showing threads from another machine as stopped. Their state is in their
  file; say which machine runs them.
