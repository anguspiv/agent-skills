# agent-skills

Skills for AI coding agents, written by [@anguspiv](https://github.com/anguspiv).
One repo, two ways in:

```bash
# Claude Code
claude plugin marketplace add anguspiv/agent-skills
claude plugin install anguspiv-skills@anguspiv-skills

# skills.sh (Claude Code, Cursor, Codex, OpenCode, and others)
npx skills add anguspiv/agent-skills
```

Browse the catalog at <https://anguspiv.github.io/agent-skills/>.

## Skills

<!-- skills:start -->
### anguspiv-skills

`claude plugin install anguspiv-skills@anguspiv-skills`

| Skill | Version | Use when |
| --- | --- | --- |
| [angusp-voice](plugins/anguspiv-skills/skills/angusp-voice) | 0.1.1 | Use when writing anything on Angus's behalf that another person will read. Chat replies and status updates, pull request descriptions, issue bodies, review and proposal comments, READMEs and docs sections, handoffs. Trigger on "write this up", "draft a reply", "post a comment", "in my voice", "what's the status", or whenever the output is text a person will read rather than code. Also use before posting to GitHub from an agent crew. |
| [scoping-work](plugins/anguspiv-skills/skills/scoping-work) | 0.1.0 | Use when asked whether a plan, feature, or ticket is the right size, or to break work down. Trigger on "do we need this", "what's the MVP", "shortest path", "is this plan too big", "break this down", "split this into smaller pieces", "cut this to what we need", or a plan or ticket that bundles many items under one goal. Checks every item against the stated goal, cuts what the goal does not need, and slices the rest into pieces that each ship on their own with a done-when check. Not for filing an already agreed plan as issues (use writing-issues) or for reviewing whether a design is correct. |
| [simpsons-did-it](plugins/anguspiv-skills/skills/simpsons-did-it) | 0.1.0 | Use before building a library, parser, client, bot, CLI, integration, or service that may already exist, and whenever someone asks whether it does. Trigger on "is there a package for", "before we build", "does this already exist", "should we write it ourselves", "what can we swap for a package", "simpsons did it", or a review of hand-rolled helpers or a home-grown dependency updater. Not for a few lines of project-specific code. Ends in one verdict per need, use X, extend X, or build it, backed by maintenance signals looked up today. |
| [typescript-standards](plugins/anguspiv-skills/skills/typescript-standards) | 0.1.0 | Use when writing, reviewing, or setting up TypeScript or JavaScript in one of Angus's repositories. Any .ts, .tsx, .js or .mjs change, "add a package", "set up tsconfig", "why is eslint complaining", "review this PR", a new function in a pnpm workspace, a Zod schema, a Vitest test. Also use when a project pulls in @angusp/eslint-config, @angusp/tsconfig, @angusp/prettier-config or @angusp/vitest-config, since this skill says how they are wired and what they assume. |
| [writing-issues](plugins/anguspiv-skills/skills/writing-issues) | 0.1.1 | Use when opening or rewriting a GitHub issue on Angus's behalf. A task from a plan, a bug someone described in chat, a proposal that needs decisions, a follow-up noticed in passing. Trigger on "open an issue", "file this", "write up a ticket", "seed issues from the plan", "turn this into an issue", or whenever work needs to be handed to a person or agent who was not in the conversation. Pairs with angusp-voice for the sentences; this skill owns the shape of the issue. |
| [writing-technical-docs](plugins/anguspiv-skills/skills/writing-technical-docs) | 0.1.0 | Use when writing or rewriting a technical document that people and agents will read later. ADRs, READMEs, how-tos and runbooks, investigation and incident reports, specs and design docs, explanations of how a system works, reference pages, pull request and merge request descriptions. Trigger on "write the README", "document this", "write docs for", "ADR for", "write a how-to", "write a runbook", "write a report on", "write the postmortem", "spec this out", "design doc", "write the PR description", "MR description", or notes, a thread or a diff that must become a document in a repository. |

### busybar

`claude plugin install busybar@anguspiv-skills`

| Skill | Version | Use when |
| --- | --- | --- |
| [connecting-to-a-bar](plugins/busybar/skills/connecting-to-a-bar) | 0.1.1 | Use before any work that touches a BUSY Bar, the desk display from busy.app. Finding it over USB, Wi-Fi or BUSY Bar Emulator, authenticating to its local HTTP API or the busy.app cloud API, reading its firmware version, and getting the API spec for that version. Trigger on "BUSY Bar", "busybar", "my bar", "is my bar connected", "show X on the bar", "make a bar app", a token from cloud.busy.app, 10.0.4.20, 127.0.0.1:8640, BUSYBAR_TOKEN, @busy-app/* or busylib. Every other busybar skill assumes this one ran first. |
| [controlling-a-bar](plugins/busybar/skills/controlling-a-bar) | 0.1.0 | Use when someone wants their BUSY Bar to do something now, on their behalf. Starting, pausing, resuming or stopping a busy or focus session, changing how long BUSY or CUSTOM sessions last, showing a message, notification or countdown on the bar, flashing its LED or playing a sound, and turning its brightness or volume up, down or off. Trigger on "set me to busy", "start a focus session", "pause my timer", "stop the session", "show X on the bar", "notify me on the bar", "countdown to 3pm", "dim the bar", "mute the bar". Not for installing apps, firmware, storage, Wi-Fi access or tokens. |
| [managing-bar-apps](plugins/busybar/skills/managing-bar-apps) | 0.1.0 | Use when someone wants to install, update, launch, stop, remove, list or configure apps on their BUSY Bar, including apps from the Apps Catalog at apps.busy.app, a .tgz package, or an app project on their computer. Trigger on "install this app on my bar", "put X on my bar", "what apps are on the bar", "which app is running", "remove the app", "change the app's settings", busy-cli app install, api_mismatch, "not started due to low priority". Not for writing an app, publishing one to the catalog, or firmware updates. |

### project-coordinator

`claude plugin install project-coordinator@anguspiv-skills`

| Skill | Version | Use when |
| --- | --- | --- |
| [coordinating-a-project](plugins/project-coordinator/skills/coordinating-a-project) | 0.3.0 | Use when Angus wants this terminal session to act as a project coordinator, like Claude Projects in the desktop app. Trigger on "be the coordinator", "start a project", "project status", "what's running", "what needs me", "spin up a thread for", "hand this off", "check on the threads", "/project", or a request that holds several independent tasks for one repo. Splits work into threads that run as background Claude Code sessions in their own git worktrees, keeps a status board and project memory in the repo so every machine sees them, and reports in short batched updates. Not for a single small task you can finish in this session. |
| [setting-up-a-coordinator-machine](plugins/project-coordinator/skills/setting-up-a-coordinator-machine) | 0.1.0 | Use when setting up or checking a Mac for the project coordinator, from the terminal or from Claude Projects in the desktop app. Trigger on "set up this machine", "set up my Mac mini", "set up my work machine", "can projects run on this Mac", "remote control isn't showing this machine", "install the coordinator", or a coordinator thread that cannot start background sessions. Checks the Claude Code version and account, installs the project-coordinator plugin, turns on Remote Control so desktop and phone projects can run threads here, and respects a work machine's managed settings. Not for coordinating the work itself (use coordinating-a-project). |
<!-- skills:end -->

## How this repo works

- Each plugin lives in `plugins/<plugin>/`, and its skills in
  `plugins/<plugin>/skills/<name>/SKILL.md`. Skills are the only thing written
  by hand. They follow the
  [Agent Skills specification](https://agentskills.io/specification), and a
  skill name is unique across every plugin.
- Each plugin's `.claude-plugin/plugin.json`, the root
  `.claude-plugin/marketplace.json`, the tables above, and the Pages index are
  generated by `npm run catalog`.
- Each plugin is released on its own by release-please from conventional
  commits, tagged `<plugin>-vX.Y.Z`. A release ships the plugin zip and one
  `.skill` file per skill.

See [docs/contributing.md](docs/contributing.md) to add a skill and
[docs/ideas.md](docs/ideas.md) for the backlog.

## License

MIT
