**Need:** every Monday, open PRs that bump the dependencies across our 14-package pnpm monorepo. Group them so there aren't 30 PRs, and automerge patch updates once CI passes.

**Verdict: use Renovate. Don't write the Action.** Renovate already does all four things (weekly schedule, grouping, pnpm workspaces, automerge after CI) with about 15 lines of config. A home-grown `pnpm outdated` script would mean rebuilding lockfile updates, branch rebasing, PR deduplication, and closing PRs that have gone stale.

### Candidates (checked 2026-12-11)

| option | signals | outcome |
| --- | --- | --- |
| **Renovate** (hosted GitHub App, or self-hosted via the `renovate` npm package) | npm `renovate` 45.28.5, published 2026-12-10, AGPL-3.0-only. Not deprecated. It publishes almost every day. | **Chosen.** Native `schedule`, `groupName` / `matchUpdateTypes`, pnpm workspaces, and `automerge` that waits for passing status checks. The AGPL license matters only if you modify and redistribute a self-hosted copy. Running the App or the CLI unmodified is fine. |
| **Dependabot** (built into GitHub, no package to install) | No npm version. Docs show grouped updates by `update-types` / `patterns`, a `directories` glob for multiple manifests, and GitHub changelog entries for pnpm catalog support (2025-02-04) and cross-directory grouping (2026-02-24). | **Runner-up.** It covers the schedule, grouping and pnpm. It has no built-in automerge, so you'd add a second workflow using `dependabot/fetch-metadata` plus `gh pr merge --auto` that filters for patch updates. That works, but you'd have two moving parts where Renovate has one config key. |
| **Hand-rolled Action** (`pnpm outdated --format json` plus the GitHub API) | `pnpm outdated` already ships with pnpm, so there's no package to check. | **Rejected.** `pnpm outdated` only reports versions. You'd still have to write the version bumps across 14 `package.json` files, regenerate `pnpm-lock.yaml`, group the updates, reuse or rebase existing PRs, close obsolete ones, and handle automerge. |
| **npm-check-updates** (as the bump step inside your own Action) | 23.1.1, published 2026-10-10, Apache-2.0. Not deprecated. | **Rejected.** It does the `package.json` rewrite and nothing more. Grouping, PRs and automerge would still be your code. |

### Fit (Renovate)

| requirement | covered? |
| --- | --- |
| Weekly on Monday | Yes. `schedule` plus `timezone`. |
| Grouped, not 30 PRs | Yes. `packageRules` with `groupName` by update type. Majors stay as separate PRs by default, and you can group them too if you like. |
| Automerge patches when CI is green | Yes. `automerge: true` on the patch group. Renovate won't automerge until status checks pass, and it uses GitHub's native auto-merge (`platformAutomerge`, on by default). |
| pnpm monorepo, 14 packages | Yes. It reads `pnpm-workspace.yaml` and updates `pnpm-lock.yaml`. |
| Squash-merge only | Yes. Native auto-merge uses whatever merge method the repo allows. Set `automergeStrategy: "squash"` too, so a fallback merge does the same. |
| Uses our GitHub Actions CI | Yes. No CI changes needed. Turn on "Allow auto-merge" in the repo settings and mark the CI job as a required check on the default branch. |

### Config

Install the Renovate GitHub App on the repo (or run `renovatebot/github-action` on a cron if you'd rather self-host). Then add `renovate.json`:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["config:recommended"],
  "timezone": "America/Los_Angeles",
  "schedule": ["* 0-6 * * 1"],
  "automergeStrategy": "squash",
  "packageRules": [
    {
      "matchUpdateTypes": ["patch", "pin", "digest"],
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

On Mondays this gives you one automerging patch PR, one minor PR for review, and a separate PR for each major. Renovate's onboarding PR will show a preview before anything else gets opened. Set the timezone to yours.

**Reconsider building it if:** you need behaviour Renovate can't express in config, such as bumps that depend on internal release state, or a policy engine of your own. Even then, I'd write a Renovate preset before writing a bot.

**What I didn't check:** I couldn't get weekly download counts or GitHub repo signals (archived, open issues, last push) for renovatebot/renovate, renovatebot/github-action or dependabot/dependabot-core, because api.npmjs.org and the GitHub API were blocked from this session. I didn't install the App or run this config against your repo. The schedule string and squash fallback are written from the docs and haven't been tested. Dependabot's automerge pattern comes from GitHub's "automate Dependabot with Actions" docs, which I found by search but didn't read in full.

Sources: [Renovate automerge](https://docs.renovatebot.com/key-concepts/automerge), [Renovate noise reduction](https://docs.renovatebot.com/noise-reduction), [Renovate config options](https://docs.renovatebot.com/configuration-options/), [Dependabot options reference](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference), [Automate Dependabot with Actions](https://docs.github.com/en/code-security/tutorials/secure-your-dependencies/automate-dependabot-with-actions), [Dependabot pnpm catalogs GA](https://github.blog/changelog/2025-02-04-dependabot-now-supports-pnpm-workspace-catalogs-ga/), [Dependabot cross-directory grouping](https://github.blog/changelog/2026-02-24-dependabot-can-group-updates-by-dependency-name-across-multiple-directories/)
