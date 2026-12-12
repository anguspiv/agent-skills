# Releasing

This page explains what happens after your skill change is merged to `main`, and how it reaches users.

In short: merging your PR does not cut a release. release-please collects releasable commits into a release PR. Merging that PR tags each changed plugin and publishes a GitHub Release. Users of `npx skills` are the exception: they get `main` straight away.

## Before you merge

- **Use a conventional commit title.** PRs are squash-merged, so the PR title becomes the commit on `main`. For example: `feat(scoping-work): add the skill`. release-please reads this title to decide whether to release and which version to bump.
- **Bump the skill's version.** Each `SKILL.md` has a `metadata.version` that you bump by hand:

  ```sh
  npm run catalog -- --bump <skill> <patch|minor|major>
  ```

  CI fails if a skill has changed since the last release and its version was not bumped.

## From merge to release

1. **Your PR is squash-merged to `main`.**
2. **release-please runs on every push to `main`.** If any plugin has releasable commits (`feat`, `fix`, or a breaking change) since its last tag, release-please opens a release PR named `chore: release main`, or updates it if one is already open. If there are no releasable commits, nothing happens.
3. **The release PR is merged.** release-please then, for each changed plugin:
   - tags it as `<plugin>-vX.Y.Z`
   - writes `plugins/<plugin>/CHANGELOG.md`
4. **The tag triggers the release workflow.** It attaches these files to the GitHub Release:
   - `<plugin>-X.Y.Z.zip`, containing the whole plugin
   - one `.skill` file per skill
5. **Users pick up the change** through their install channel. See [How users get updates](#how-users-get-updates).

### If the release PR's CI does not run

If the `RELEASE_PLEASE_TOKEN` secret is not set, `github-actions[bot]` opens the release PR. Its CI runs then need to be approved by hand under **Actions** before the PR can merge.

## Version rules

release-please picks each plugin's next version from the commit types since its last tag:

| Commit | Bump | Example |
| --- | --- | --- |
| `fix` | patch | 1.2.3 → 1.2.4 |
| `feat` | minor | 1.2.3 → 1.3.0 |
| `!` after the type, or a `BREAKING CHANGE` footer | major | 1.2.3 → 2.0.0 |

Before 1.0.0, a breaking change bumps the minor version instead of the major version (for example, 0.4.1 → 0.5.0).

The plugin version (from the tag) is separate from each skill's `metadata.version`, which you bump by hand. See [Before you merge](#before-you-merge).

## How users get updates

| Channel | Command | What the user gets | When the user gets your change |
| --- | --- | --- | --- |
| Claude Code marketplace | `claude plugin install anguspiv-skills@anguspiv-skills` | The whole plugin | After a release tag, when the user runs `claude plugin update` |
| skills.sh | `npx skills add anguspiv/agent-skills` | The skills they choose | Tracks `main`, so as soon as your PR merges, once the user re-runs the command. No release needed. |
| Release asset | Download the `.skill` or `.zip` from the GitHub Release | One skill or the whole plugin | When the user downloads it again from a new release |
| Copy | Copy `plugins/<plugin>/skills/<name>/` into `.claude/skills/` | One skill | Never automatically; the user copies it again by hand |

Because skills.sh tracks `main`, anything you merge reaches those users without waiting for a release.
