I wouldn't build this. What you've described is what Renovate does out of the box: a weekly schedule, grouped PRs, and automerge for patch updates once CI passes. It already handles pnpm workspaces and `pnpm-lock.yaml`. The whole setup is one config file and installing the GitHub App, so it's about an afternoon of work instead of a script you'd own forever.

**Why the custom script is harder than it looks**

- **CI won't run on the bot's PRs.** A PR opened with the default `GITHUB_TOKEN` doesn't trigger `pull_request` workflows. CI never goes green, so nothing ever automerges. You'd need a GitHub App or a PAT just to get started.
- **`pnpm outdated` only tells you what's outdated.** Your script would still have to:
  - edit the ranges in 14 `package.json` files (and catalogs, if you use them)
  - run `pnpm install` to update the lockfile
  - handle peer-dependency conflicts
  - decide whether each update is patch, minor or major
- **Weeks two and onward are the expensive part.** The script has to find and update last week's PR instead of opening a duplicate, rebase it when `main` moves, close it once it's no longer needed, and add changelogs so you can review it. That bookkeeping is most of what Renovate's code does.
- **Supply-chain risk.** Automerging whatever got published yesterday is how compromised npm packages end up in repos. Renovate's `minimumReleaseAge` waits a few days before proposing a release, which avoids most of that. You'd have to build the same thing yourself.

**What I'd do instead**

Install the Renovate GitHub App and add `renovate.json`:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["config:recommended", ":dependencyDashboard"],
  "timezone": "America/New_York",
  "schedule": ["before 9am on monday"],
  "minimumReleaseAge": "3 days",
  "rangeStrategy": "bump",
  "packageRules": [
    {
      "matchUpdateTypes": ["patch"],
      "groupName": "patch updates",
      "automerge": true
    },
    {
      "matchUpdateTypes": ["minor"],
      "groupName": "minor updates"
    },
    {
      "matchUpdateTypes": ["major"],
      "groupName": null,
      "dependencyDashboardApproval": true
    }
  ]
}
```

With this config:
- Every Monday you get at most two grouped PRs: one for patch updates (automerged) and one for minor updates (you review it). Swap in your own time zone.
- Major updates wait on the Dependency Dashboard issue until you tick them. That stops the 30-PR flood without hiding anything.
- `config:recommended` already groups packages from the same monorepo, such as `@babel/*`, `@types/*` and the React packages, so related packages move together.

**Two repo settings for automerge**

1. Turn on "Allow auto-merge" in the repo settings. Make your CI job a required status check on `main` through branch protection or a ruleset. Renovate uses GitHub's native auto-merge, so the PR merges only once the required checks pass.
2. Squash-only is fine. GitHub's auto-merge uses whichever merge method the repo allows.

**If you'd rather stay GitHub-native, use Dependabot**

Dependabot supports pnpm, a weekly Monday schedule and `groups`. It has no built-in automerge, though. You'd add a small workflow that runs `dependabot/fetch-metadata` and then `gh pr merge --auto --squash` for patch updates. It works, but Renovate's pnpm monorepo support is more mature and automerge is built in. For 14 packages I'd pick Renovate.

The custom script only makes sense if you need something neither tool does, such as custom ordering across your own internal packages. Nothing in your list needs that. If you want, I can open a PR with the `renovate.json` above, tuned to your package names and CI check name.
