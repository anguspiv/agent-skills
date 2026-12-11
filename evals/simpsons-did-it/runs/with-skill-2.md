**Use Renovate (the free GitHub App). Don't write the Action.** Renovate already does all three things you listed: a Monday schedule, grouped PRs, and automerge for patch updates once CI is green. You set it up with one `renovate.json`. The script you described also has a bug that would stop the automerge from ever happening (see "The bug" below).

**What you asked for:** once a week on Monday, open a small number of PRs that bump the dependencies of all 14 pnpm workspace packages, and merge the patch-only ones automatically when CI passes.

### Options (checked 2026-12-11)

| option | latest version / published | license | other signal | verdict |
| --- | --- | --- | --- | --- |
| **Renovate** (`renovate` on npm, run by the Mend GitHub App) | 45.28.5, 2026-12-10 | AGPL-3.0-only (only matters if you self-host a modified copy; the hosted app doesn't put AGPL on your code) | 996 open issues in renovatebot/renovate | **chosen**: supports pnpm workspaces, schedules, groups and automerge in config alone |
| **Dependabot** (built into GitHub) | no npm release to check; the dependabot-core repo lookup was refused (see below) | n/a | 1,287 open issues in dependabot/dependabot-core | lost: it has a schedule and groups, but no automerge. You'd still need a workflow using `dependabot/fetch-metadata` + `gh pr merge --auto` to automerge patches. That's the same kind of glue code you're trying to avoid. |
| Your own Action (`pnpm outdated --format json` + API) | n/a | n/a | n/a | lost: see "The bug" below. On top of that you'd have to build lockfile updates, grouping, rebasing on conflicts, and changelogs in the PR body yourself. |

### The bug in the hand-rolled plan

When a workflow opens a PR with the default `GITHUB_TOKEN`, GitHub doesn't run `pull_request` workflows on that PR. So CI never runs on the bot's PRs, "green CI" never happens, and nothing automerges. You'd need a PAT or a GitHub App token to work around it. Also, `pnpm outdated` only lists what's outdated. It changes nothing, so the script would still have to run `pnpm update -r` and commit the lockfile for each group.

### Does the config below cover each requirement?

| requirement | covered by the config below? |
| --- | --- |
| a PR every Monday | yes: `schedule:weekly`, which in Renovate's preset source is "early Monday mornings (before 4 AM)". Set `timezone` to yours. |
| grouped, not 30 PRs | yes: one PR for all patch updates, one for all minor updates, and majors stay one PR per package so a breaking change can't hide in a big group. Expect about 2–4 PRs a week. |
| automerge patch when CI green | yes: patch group has `automerge: true`. Renovate uses GitHub's native auto-merge (`platformAutomerge`, on by default), so it merges only after the required checks pass. |
| squash-merge only | yes: GitHub auto-merge uses the merge method your repo allows, which is squash. |
| pnpm monorepo, 14 packages | yes: Renovate reads `pnpm-workspace.yaml` and updates every `package.json` plus the single `pnpm-lock.yaml` in the same PR. |
| "when CI is green" actually gates the merge | **gap (repo setting, not code):** turn on "Allow auto-merge" in repo settings, and make your CI job a required status check in branch protection or a ruleset. Without the required check, GitHub would merge without waiting for CI. |

**What I did not check:** I couldn't get npm weekly downloads (the api.npmjs.org lookup was blocked), and the GitHub repo metadata lookups (archived status, last push) for renovatebot/renovate and dependabot/dependabot-core were refused. I didn't install the app or test this config on your repo, so run it through `npx --package renovate renovate-config-validator` first. I also didn't check the Renovate docs site (blocked). I read the option names from Renovate's source on GitHub instead.

### Setup

1. Install the Renovate GitHub App (github.com/apps/renovate) on the repo. It opens an onboarding PR.
2. In that PR, replace `renovate.json` with:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["config:recommended", "schedule:weekly"],
  "timezone": "America/Los_Angeles",
  "packageRules": [
    {
      "matchUpdateTypes": ["patch"],
      "groupName": "patch updates",
      "automerge": true
    },
    {
      "matchUpdateTypes": ["minor"],
      "groupName": "minor updates"
    }
  ]
}
```

3. Repo settings: enable "Allow auto-merge". In branch protection (or a ruleset) on `main`, mark your CI job as a required check.
4. Optional: if you'd rather have one weekly PR with every non-major update, change the minor rule to include `"patch"` and drop the separate patch group. You can't do that and also automerge only the patches, which is why I kept two groups.

`config:recommended` also turns on the Dependency Dashboard issue. It lists majors that are waiting and lets you trigger a PR by ticking a box.
