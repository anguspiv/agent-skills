Yes, it's too big. You don't need a service at all. A failure step inside each repo's own workflow already knows the run failed on main and who pushed it. It can DM that person within seconds, so you can drop the Node service, Postgres, admin page and Fly deploy. Two of your five items stay, one of them smaller; the other three go.

**Goal:** when CI fails on main in any of the four repos, the person who merged finds out in Slack within a few minutes.

| Item | Decision | Why | What would bring it back |
| --- | --- | --- | --- |
| 1. Node service for `workflow_run` webhooks | cut | A job with `if: failure()` in the workflow sees the same failure on main without anything to host. It fires as soon as the run fails, which meets "within a few minutes." | Repos whose workflow files you can't edit, or alerts that need data from several runs together |
| 2. Postgres username to Slack ID table | narrow | Narrowed to a JSON file in a shared repo (GitHub login to Slack user ID). Four repos and one team is a short list, and a file needs no database. | The mapping changes often enough that a PR for each change becomes a burden |
| 3. DM whoever merged when a run on main fails | keep | This is the goal. | |
| 4. Admin page to edit the mapping | cut | Editing the JSON file through a PR does the same job, with review and history included. | People who don't use GitHub need to edit the mapping |
| 5. Fly.io deploy with health check | cut | There's nothing to host once item 1 is gone. | Item 1 coming back |

**Slices**

1. **DM the merger when one repo fails on main.** Check what exists first: the official GitHub app for Slack can do `/github subscribe org/repo workflows:{branch:"main"}`. It posts to a channel, not a DM, and doesn't tag the merger. If a channel post is enough for you, you're done and nothing gets built. If not, add a final `notify` job to that repo's workflow:
   - It runs with `needs: [all jobs]` and `if: failure() && github.ref == 'refs/heads/main'`.
   - It looks up `github.actor` in the mapping file and sends a DM with `slackapi/slack-github-action`, including the repo, the commit and a link to the run.
   - The Slack bot token is stored as an org secret, never in the repo or the mapping file.
   - It handles the day-one cases:
     - A login missing from the mapping posts to a fallback channel instead of failing silently.
     - A run with no human merger (schedule, merge queue or other bot actor) also goes to the fallback channel.
     - A re-run that fails notifies `github.triggering_actor`, not the original pusher, only if that's what you want. Decide this once.
   - **Done when:** a `workflow_dispatch` on main with a forced-failure input sends you a DM within 5 minutes, and the same run with your login removed from the mapping posts in the fallback channel instead.

2. **Cover all four repos.** Move the notify job into a reusable workflow in the shared repo and call it from each of the four. **Done when:** a forced failure on main in each repo produces a DM, and a passing run on main sends nothing.

**Open questions (these block slice 1)**

1. Does it have to be a DM, or is a channel post enough? A channel post means the GitHub Slack app covers this with no code. Your call, because it decides how success is measured.
2. Is there already a Slack app or bot token in the workspace with `chat:write` and `im:write`? If not, someone needs to create and install one. That's a new dependency, so I'll wait for your answer.
3. Is your main protected so changes only land through merged PRs? If people push straight to main, `github.actor` is the pusher, not a merger. That's probably fine, but worth knowing.
