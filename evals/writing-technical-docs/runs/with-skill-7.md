# How a skill change reaches users

A merged change to `main` reaches users through release-please, a GitHub Action that turns conventional commits into versioned release PRs, tags and changelogs. Merging your PR does not release it: release-please opens a release PR named `chore: release main`, and only when that PR is merged is each changed plugin tagged and published as a GitHub Release. Users of `npx skills` are the exception; they get `main` as soon as your PR merges.

## From merged PR to GitHub Release

1. Your PR is squash-merged to `main`. Its title becomes the commit message and must be a conventional commit, for example `feat(scoping-work): add the skill`.
2. release-please runs on every push to `main`. If any plugin has releasable commits since its last tag (`feat`, `fix`, or a breaking change), release-please opens or updates one release PR named `chore: release main`. If no plugin has releasable commits, nothing happens.
3. When the release PR is merged, release-please tags each changed plugin as `<plugin>-vX.Y.Z` and writes `plugins/<plugin>/CHANGELOG.md`.
4. The tag triggers the release workflow, which attaches `<plugin>-X.Y.Z.zip` and one `.skill` file per skill to the GitHub Release.

## How the version number is chosen

release-please picks each plugin's next version from the commit types since its last tag.

| commit | bump |
| --- | --- |
| `fix` | patch |
| `feat` | minor |
| `!` after the type, or a `BREAKING CHANGE` footer | major; minor while the plugin is before 1.0.0 |

Each `SKILL.md` also has its own `metadata.version`, which is bumped by hand. CI fails if a skill changed since the last release without a bump. Bump it in your PR with:

```sh
npm run catalog -- --bump <skill> <patch|minor|major>
```

## How users get the release

Each install channel picks up a change at a different time.

| channel | command | gets | updates when |
| --- | --- | --- | --- |
| Claude Code marketplace | `claude plugin install anguspiv-skills@anguspiv-skills` | whole plugin | the user runs `claude plugin update` after a release tag |
| skills.sh | `npx skills add anguspiv/agent-skills` | chosen skills | the user re-runs the command; tracks `main`, so no release is needed |
| release asset | download the `.skill` or `.zip` from the GitHub Release | one skill or whole plugin | the user downloads again |
| copy | copy `plugins/<plugin>/skills/<name>/` into `.claude/skills/` | one skill | never; the user copies again by hand |

## Rules for a change that should ship

- Title the PR as a conventional commit with type `feat` or `fix` (or a breaking change). Other types do not open a release PR.
- Bump `metadata.version` in each `SKILL.md` you changed, with `npm run catalog -- --bump`, or CI fails.
- Expect `npx skills` users to have your change as soon as it merges, before any release.

## When the release PR's CI does not run

A release PR opened by `github-actions[bot]`, which happens when the `RELEASE_PLEASE_TOKEN` secret is not set, needs its CI runs approved by hand under **Actions** before it can merge.
