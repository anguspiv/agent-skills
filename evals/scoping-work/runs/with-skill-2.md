Yes, it's too big. Only item 3, the DM, is needed for your goal. The service, database, admin page and Fly.io deploy are there to host and manage that DM, and GitHub Actions can send it directly. Your four repos already run Actions, so there's nothing new to host.

**Goal:** when CI fails on main in any of our repos, the person who merged finds out in Slack within a few minutes.

| item | decision | why | what would bring it back |
| --- | --- | --- | --- |
| 1. Node service for `workflow_run` webhooks | narrow | A `workflow_run` workflow in each repo gets the same event on the runners you already have. The DM goes out a few seconds after the failure, well within "a few minutes". | Repos outside GitHub Actions, or more repos than you want to add a workflow file to |
| 2. Postgres username to Slack ID table | narrow | A checked-in JSON file is enough to map a small team. A file can't go down or need migrations. | The mapping changes weekly, or people without repo access need to edit it |
| 3. DM whoever merged when a run on main fails | keep | This is the goal itself. | |
| 4. Admin page for the mapping | cut | A PR to the JSON file is the admin page, and it's reviewed and versioned. | Someone who can't open a PR needs to maintain the mapping |
| 5. Fly.io deploy with health check | cut | With nothing to host, there's nothing to deploy or health-check. | Item 1 comes back as a service |

Check what exists before building this: use simpsons-did-it. Start with `slackapi/slack-github-action`, which sends a Slack message from a workflow step, and with what the GitHub Slack app can already do for workflow failures.

**Slices**

1. **DM the merger when CI fails on main in one repo**
   - First, run the simpsons-did-it check above.
   - Create a Slack app with `chat:write` and store its bot token as an org secret.
   - Add `slack-users.json` (GitHub username to Slack user ID) to the org's `.github` repo.
   - Add a reusable workflow there. It runs on `workflow_run` with `conclusion == failure` on `main` and looks up the run's `actor`, who is the person who merged. It then DMs that person with the repo, the workflow name and a link to the run.
   - Day-one cases:
     - The actor isn't in the mapping, or is a bot like Dependabot: post to a fallback channel and don't fail silently.
     - A rerun fails again: send another DM.
   - **Done when:** in repo A you merge a PR whose CI fails on purpose, and the merger gets a Slack DM with a working run link within 5 minutes. A merge by someone missing from `slack-users.json` posts to the fallback channel.
2. **Roll out to the other three repos**
   - In each repo, add a small caller workflow that names that repo's CI workflows.
   - **Done when:** the failing-merge test from slice 1 sends a DM in each of the three repos.

**Open questions (blocking slice 1)**

- Where should the mapping and the token live? I'll use `slack-users.json` in the org's `.github` repo and an org-level secret.
- Which channel should get failures from unmapped or bot merges? I'll use your main engineering channel.
- Does "the person who merged" include direct pushes to main? I'll DM the pusher; they're the run's actor in that case too.

To file these slices as issues, the next step is writing-issues.
