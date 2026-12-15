---
name: setting-up-a-coordinator-machine
description: Use when setting up or checking a Mac for the project coordinator, from the terminal or from Claude Projects in the desktop app. Trigger on "set up this machine", "set up my Mac mini", "set up my work machine", "can projects run on this Mac", "remote control isn't showing this machine", "install the coordinator", or a coordinator thread that cannot start background sessions. Checks the Claude Code version and account, installs the project-coordinator plugin, turns on Remote Control so desktop and phone projects can run threads here, and respects a work machine's managed settings. Not for coordinating the work itself (use coordinating-a-project).
license: MIT
metadata:
  version: "0.1.0"
  author: anguspiv
---

# setting-up-a-coordinator-machine

## Overview

Get one Mac ready for two things: a terminal coordinator (the
coordinating-a-project skill), and Claude Projects threads that run on this
Mac through Remote Control. Check first, change second, and report each
step as done, skipped, or blocked with the reason.

## Steps

1. **Claude Code version.** `claude --version`. Remote Control project
   threads need 2.1.302 or later; background threads (`claude --bg`) need a
   version whose `claude --help` lists `--bg`. If older, `claude update`.
2. **Account.** `claude auth status`. Tell the person which account and
   organization this Mac is signed in to. Projects, threads and Remote
   Control machines are per account: a Mac signed in to a work organization
   will not see personal projects, and the reverse. Do not switch accounts
   without asking.
3. **Managed settings (work machines).** Read, never edit:
   `/Library/Application Support/ClaudeCode/managed-settings.json`. If it
   exists, list what it restricts that matters here: plugin marketplaces
   (`strictKnownMarketplaces`, `extraKnownMarketplaces`), permissions, env,
   hooks, and anything about Remote Control or background sessions. Stop
   any step it blocks and tell the person what to ask their admin for.
4. **Plugin.**

   ```bash
   claude plugin marketplace add anguspiv/agent-skills
   claude plugin install project-coordinator@anguspiv-skills
   ```

   If the marketplace is already added, `claude plugin marketplace update
   anguspiv-skills` instead.
5. **Tools the coordinator uses.** `git`, `gh` (signed in: `gh auth
   status`), and `tmux` if the person wants to watch threads in panes
   (`brew install tmux`). Report what is missing; install only with a yes.
6. **Remote Control, so desktop and phone projects can run threads here.**
   Skip this step, and say so, when the Mac is signed in to a work account
   or managed settings block Remote Control. Otherwise ask which repo folder
   threads should start in, then run `scripts/remote-control.sh` from this
   skill's base directory:

   ```bash
   bash <skill-dir>/scripts/remote-control.sh on <repo-folder>
   ```

   It installs a login agent that keeps `claude remote-control --spawn
   worktree` running, named after the Mac's short hostname. `... off` removes
   it and `... status` shows whether it runs. Show the person the command
   before running it. For an always-on Mac, also suggest System Settings ›
   Energy › "Prevent automatic sleeping when the display is off": threads run
   only while the Mac is awake. The desktop app's Settings › Code › "Let your
   phone and claude.ai start sessions here" is the no-script alternative.
7. **Agent teams (optional).** Only if the person wants teammates that talk
   to each other: add `"env": {"CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"}`
   to `~/.claude/settings.json`, merging with what is there. Skip on a work
   machine whose managed settings pin `env`.
8. **Check.** In a git repo: `claude agents --json` runs, the plugin's
   skills show in `/plugin`, and, if Remote Control is on, the Mac appears
   in a project's machine picker on claude.ai. Report the result.

## Common mistakes

- Assuming both Macs share projects. They do only on the same Claude account.
- Editing managed settings or bypassing them. Report and stop.
- Leaving Remote Control in a terminal on an always-on Mac. It dies with
  the terminal; use the script's login agent.
- Turning on Remote Control on a work machine. Angus's work Mac uses a
  separate work account that does not allow it: plugin only there.
