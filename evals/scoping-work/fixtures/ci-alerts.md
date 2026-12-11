You are an agent helping the owner of a small GitHub organization (four repositories, all using GitHub Actions; the team talks in one Slack workspace).

The owner typed in chat:

"Goal: when CI fails on main in any of our repos, the person who merged should find out within a few minutes, in Slack. Plan, before I start on it:

1. A small Node service that receives GitHub `workflow_run` webhooks
2. A Postgres table mapping GitHub usernames to Slack user IDs
3. Post a DM to whoever merged when a run on main fails
4. An admin page to edit the username mapping
5. Deploy it on Fly.io with a health check

Is this plan too big?"

Task: reply to the owner.
