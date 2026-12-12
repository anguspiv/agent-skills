# How a merged change reaches users

Merging a pull request to `main` does not release it. release-please gathers releasable commits into one release pull request, and merging that release pull request tags each changed plugin and publishes its files to a GitHub Release. Users of `npx skills` are the exception: they get `main` without waiting for a release.

## Before you merge a skill change

Two parts of a skill pull request decide what gets released.

- **The title** is a conventional commit, such as `feat(scoping-work): add the skill`. The pull request is squash-merged, so the title becomes the commit on `main` that release-please reads.
- **The skill version** is the `metadata.version` field in the skill's `SKILL.md`, and you bump it by hand. CI fails if a skill changed since the last release without a bump.

Run this once for each skill the pull request changes, with the skill name and the bump level:

```sh
npm run catalog -- --bump <skill> <patch|minor|major>
```

The command changes `metadata.version` in that skill's `SKILL.md`; commit the change with the rest of the pull request.

## From merge to GitHub Release

1. A skill pull request is squash-merged to `main`.
2. release-please runs on every push to `main`. If any plugin has releasable commits since its last tag (`feat`, `fix` or a breaking change), release-please opens or updates one release pull request named `chore: release main`. If no plugin has any, nothing happens.
3. The release pull request is merged. release-please tags each changed plugin as `<plugin>-vX.Y.Z` and writes `plugins/<plugin>/CHANGELOG.md`.
4. The tag starts the release workflow, which attaches `<plugin>-X.Y.Z.zip` and one `.skill` file per skill to the GitHub Release.

A release pull request opened by `github-actions[bot]` cannot merge until someone approves its CI runs by hand under **Actions**. The bot opens it when the repository has no `RELEASE_PLEASE_TOKEN` secret.

## How the plugin version is chosen

Each plugin and each skill has its own version. release-please sets the plugin version from the commit types since that plugin's last tag; you set the skill version by hand ([Before you merge a skill change](#before-you-merge-a-skill-change)).

- `feat` bumps the minor version.
- `fix` bumps the patch version.
- A `!` (as in `feat!:`) or a `BREAKING CHANGE` footer bumps the major version.

Before 1.0.0, a breaking change bumps the minor version instead of the major.

## How users get a release

Users install from one of four channels, and the channel decides when they see a change.

| Channel | Command or action | Installs | Updates when |
| --- | --- | --- | --- |
| Claude Code marketplace | `claude plugin install anguspiv-skills@anguspiv-skills` | the whole plugin | the user runs `claude plugin update` after a release tag |
| skills.sh | `npx skills add anguspiv/agent-skills` | the skills the user chooses | the user re-runs the command; it tracks `main` |
| Release asset | download a `.skill` or `.zip` file from the GitHub Release | one skill or the whole plugin | the user downloads again |
| Copy | copy `plugins/<plugin>/skills/<name>/` into `.claude/skills/` | one skill | never; the user copies again by hand |

skills.sh users get a change as soon as it is on `main`. Marketplace and release-asset users get it only after the release pull request merges and the release tag exists.

<!-- note to requester -->
- The facts say users get a release "in one of two ways" but the table lists four channels; the page uses the four.
- I inferred that the squash-merged title becomes the commit release-please reads, and added the `feat!:` example of a `!`.
- Open: who merges the release pull request, and which bump level a contributor should pick for `metadata.version` (the page does not say).
- The release workflow's file name is not in the facts, so the page does not link it.
