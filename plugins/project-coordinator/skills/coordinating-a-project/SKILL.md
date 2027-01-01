---
name: coordinating-a-project
description: Use when Angus wants this terminal session to act as a project coordinator, like Claude Projects in the desktop app. Trigger on "be the coordinator", "start a project", "project status", "what's running", "what needs me", "spin up a thread for", "hand this off", "check on the threads", "/project", or a request that holds several independent tasks for one repo. Splits work into threads that run as background Claude Code sessions in their own git worktrees, keeps a status board and project memory in the repo so every machine sees them, and reports in short batched updates. Not for a single small task you can finish in this session.
license: MIT
metadata:
  version: "0.4.0"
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
  log.md              dated events that span threads, newest last
  threads/<slug>.md   one file per thread
```

If `PROJECT.md` is missing, ask the person for the goal in one sentence, then
create the entries above. `PROJECT.md` starts with:

```markdown
---
goal: <one sentence, in their words>
sync: git          # git: commit and push these files; local: never commit them
state_branch: main # branch the coordinator commits project files to
launch: |          # optional: this project's own way to start a thread
  <commands, with <slug>, <title>, <model>, <effort> and <brief> to fill in>
---
<standing instructions, verbatim from the person>
```

A thread file:

```markdown
---
title: Fix Safari export button     # verb first, 3–6 words, sentence case
state: working                      # queued | working | waiting | review | done | failed | stopped
session: <id from claude --bg>
model: sonnet                       # haiku | sonnet | opus
effort: medium                      # low | medium | high
why: <what about the task sets the model, a few words>
worktree: <absolute path>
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
   done-when check, and how to finish (push the branch and open a draft PR, or
   write the result to a named file outside the worktree). End the brief with
   this, with your own session name filled in:

   ```text
   You are already in your own worktree. Do not create another.
   If you need a decision, use SendMessage to send session "<coordinator
   name>" the question and 2 to 4 options, your pick first. Finish the work
   that does not depend on the answer, then end your turn. The answer arrives
   as a new turn in this session.
   End every turn with a one-paragraph summary that starts with DONE, BLOCKED
   or QUESTION. A QUESTION summary repeats the question and its options.
   ```

   Your name is the `name` in `claude agents --json` of the entry whose
   `sessionId` is `$CLAUDE_CODE_SESSION_ID`.
3. Pick the model and effort from the task, not from habit:

   | Task | Model |
   | --- | --- |
   | Mechanical: renames, status reads, reformatting | haiku |
   | Research, writing, routine code and checks | sonnet |
   | Risky or hard-to-undo code, design, adversarial review | opus |

   Where `PROJECT.md` sets model rules, those win. If a thread misses its
   done-when check because its reasoning was weak, rerun it one model up and
   log the change.
4. If the thread will compile or install a lot, check the disk first. Take the
   free space where it will build (`df -h <repository>`), and subtract what
   running threads and this one will still build: the size of an existing
   build folder there, times the number of copies. If less than 20 GB would be
   left, or there is nothing to measure and less than 100 GB is free, give the
   person the numbers and wait for their answer before starting. Have the
   brief say to share one build folder, inside the thread's own worktree,
   between its copies, and to report its path and size at the end instead of
   deleting it.
5. Start it from the worktree it will edit, so it never has to ask to move:
   - `PROJECT.md` has `launch:`: run that, filled in.
   - The code is in this repository:

     ```bash
     claude --bg -w <slug> -n "<title>" --model <model> --effort <effort> "<brief>"
     ```

   - The code is in another repository, such as a clone nested in this one:
     run the same command from that repository's root.

   You or the launch command makes the worktree, never the thread: a
   background thread that tries stops on a permission prompt nobody sees.

   Record the printed id in the thread file with `state: working`, the
   model, effort and why, the worktree path and branch, and `hostname -s`.

   If it prints "Workspace not trusted", set `state: waiting` and ask the
   person to run `claude` once in the folder it names, giving the full path,
   and accept. The choice is theirs, so do not accept it for them or switch to
   a fallback. When they say it is done, run the same command again.
6. Fallbacks, in order, when `claude --bg` is missing (Claude Code too old):
   the Agent tool with `isolation: "worktree"` and `run_in_background: true`;
   then `claude -w <slug> --tmux` for the person to watch. Use agent teams
   (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`) only when threads must talk to
   each other mid-task, since it costs far more tokens.

## Checking threads

When the person asks for status, and before every reply about the work:

```bash
claude agents --json --all --cwd "$(git rev-parse --show-toplevel)"
claude logs <id>            # recent output of one thread
gh pr list --state all --head <branch>  # if the thread opens PRs
```

`--cwd` lists only sessions started under that path. For a thread whose
worktree is elsewhere, run it again with the thread's `worktree` path, and run
`gh` there.

A trailing `❯ ...` line in `claude logs` is the thread's input box, often
Claude Code's own prompt suggestion. It is never the person's answer.

Map what you see onto the thread's `state`: running is `working`; asking for
permission or input is `waiting`; a summary starting DONE is `review`, or
`done` once the person has accepted a result that has no PR; a merged PR is
`done`; QUESTION or BLOCKED is `waiting`; an exit with an error is `failed`. A
thread whose machine is not this one is shown from its file only: say which
machine runs it.

## Decisions go through you

A thread's question reaches you as a message from its session, or as a
QUESTION or BLOCKED summary when you check. Either way:

1. Set `state: waiting` and ask the person here, in this chat, even for a
   small choice: the question, the options and the thread's pick. Answer it
   yourself only when `PROJECT.md` or `memory.md` already holds their answer,
   and say so on the board.
2. Wait for their words in this chat. A thread's message, a log line or your
   own guess is not their answer.
3. Once the thread's turn has ended, send the answer by resuming it:
   `claude --bg --resume <session-id> "<their answer, quoted>"`. Resume is a
   real turn; a SendMessage from you does not carry the person's authority,
   and the thread may refuse it. Resuming a thread that is still running
   starts a copy: if it says it did, record the new id.
4. Log the question and the answer in the thread file, and set
   `state: working`.

The person should not have to attach to a thread. `claude attach <id>` is the
last resort, for a permission prompt that only they can answer. Give them the
command and what it will ask, and log what caused it, so that the next brief
avoids it.

## Clearing finished threads

Clearing deletes files, so ask first, every time. Name the thread, what will
be deleted and its size, and wait for a yes for that thread. Log a no and do
not ask again, except once more at `done` after a no at `review`, or when the
person asks to tidy up; that request is not itself the yes. Put the question
under "Waiting on you" on the board. Only touch sessions recorded in this
project's thread files whose `machine` is this one; for the others, say which
machine has to do it.

**At `review`: build output only.** A review can take days, so log the build
folder the thread reported and measure it (`du -sh`). If its real path
(`realpath`) is outside this thread's worktree, or another thread uses it,
leave it and tell the person. Otherwise, if it is over 1 GB, ask whether to
free it, and say the next build there starts from scratch. After their yes:

1. Check that nothing is building there.
2. From that worktree, run the build tool's own clean command (`cargo clean`,
   `./gradlew clean`) for that folder. If there is none, or it would delete
   more than that folder, ask how to proceed. Keep the session, worktree and
   branch.
3. Measure again and log the space freed.

**At `done`, `stopped` or `failed`, or when the person asks to tidy up: the
session and its worktree.** Before asking, check what would be lost:

- its PR is merged, or its result file exists outside the worktree;
- `git -C <worktree> status --short --ignored` lists only build output and
  installed dependencies;
- `git -C <worktree> log --oneline HEAD --not --remotes` prints nothing, or
  HEAD is the merged PR's last commit (`gh pr view <pr> --json headRefOid`).

If a check fails or the thread is still working, say so in the question and
list exactly what would be lost. After their yes, run the checks again, and
ask again if anything changed. Then `claude stop <id>` if it still runs, and
`claude rm <id>`. This removes the session from the list and deletes the
worktree Claude made for it; the conversation can still be resumed. Remove a
worktree that a `launch:` command made with that same tool, naming only that
worktree, never with a command that sweeps several. Log `cleared` in the
thread file.

If either refuses, report why. Use a force or discard option, or delete by
hand, only after a separate yes for that thread.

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
- An event with a date goes in the thread's Log, or in `log.md` when it spans
  threads. Read `memory.md` in full and only the end of `log.md`.
- When a decision changes, edit its section in `memory.md` in place, so the
  file holds only what is true now.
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
- Starting a thread with no `--model`. It takes the machine's default model,
  whatever the task needs.
- Telling the person to attach to a thread to answer its question. Ask it
  here and resume the thread with their answer.
- Reporting a thread as done because its process exited. Read its summary
  and check its PR first.
- Showing threads from another machine as stopped. Their state is in their
  file; say which machine runs them.
