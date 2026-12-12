# Releasing

This page explains how a skill change gets from a merged pull request to users. You don't need to run a release by hand: once your PR is merged, release-please does most of the work. What you control is your PR title and the skill's version bump.

## Before you merge

Two things decide whether, and how, your change is released.

**1. Your PR title.** PRs are squash-merged to `main`, so the PR title becomes the commit message. It must be a [conventional commit](https://www.conventionalcommits.org/), for example:

```text
feat(scoping-work): add the skill
```

The type sets the plugin's version bump:

| Commit | Bump | Example |
| --- | --- | --- |
| `fix` | patch | 1.4.2 → 1.4.3 |
| `feat` | minor | 1.4.2 → 1.5.0 |
| `!` after the type, or a `BREAKING CHANGE:` footer | major | 1.4.2 → 2.0.0 |

Before 1.0.0, a breaking change bumps the minor version instead (0.3.1 → 0.4.0).

Other types, such as `docs` or `chore`, are not releasable. They don't start a release on their own.

**2. The skill's `metadata.version`.** Each `SKILL.md` has its own `metadata.version`, separate from the plugin version. Bump it by hand:

```sh
npm run catalog -- --bump <skill> <patch|minor|major>
```

CI fails if a skill has changed since the last release and its `metadata.version` hasn't been bumped.

## What happens after you merge

1. **Your PR is squash-merged to `main`.**
2. **release-please runs on the push.** If any plugin has releasable commits (`feat`, `fix`, or a breaking change) since its last tag, release-please opens a release PR named `chore: release main`, or updates the one already open. If there are none, nothing happens. Several merged PRs can collect in one release PR.
3. **A maintainer merges the release PR.** release-please then, for each changed plugin:
   - tags it as `<plugin>-vX.Y.Z`
   - writes `plugins/<plugin>/CHANGELOG.md`
4. **The tag starts the release workflow.** It attaches these files to the GitHub Release:
   - `<plugin>-X.Y.Z.zip`, the whole plugin
   - one `.skill` file per skill
5. **Users pick up the change** through one of the install channels below.

### If the release PR's CI doesn't run

If the repository has no `RELEASE_PLEASE_TOKEN` secret, the release PR is opened by `github-actions[bot]`. GitHub doesn't run CI on its own for PRs from that account. Someone with access must approve the waiting runs under the **Actions** tab before the release PR can be merged.

## How users get the change

How soon a user sees your change depends on how they installed it.

| Channel | Install command | Gets | Updates when |
| --- | --- | --- | --- |
| Claude Code marketplace | `claude plugin install anguspiv-skills@anguspiv-skills` | The whole plugin | The user runs `claude plugin update` after a release tag |
| skills.sh | `npx skills add anguspiv/agent-skills` | The skills they choose | The user re-runs the command. Tracks `main`. |
| Release asset | Download the `.skill` or `.zip` from the GitHub Release | One skill or the whole plugin | The user downloads again |
| Copy | Copy `plugins/<plugin>/skills/<name>/` into `.claude/skills/` | One skill | Never. The user copies again by hand. |

skills.sh users get `main` as soon as your PR merges, without waiting for a release. Everyone else waits for the release tag, and then for their own update.
