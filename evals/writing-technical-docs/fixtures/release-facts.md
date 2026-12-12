Facts for docs/releasing.md in the agent-skills repo. Audience: a contributor (person or agent) who has merged a skill change and wants to know how it reaches users. Write the page.

Flow:
- A PR is squash-merged to main. Its title is a conventional commit, e.g. feat(scoping-work): add the skill.
- release-please runs on every push to main. If any plugin has releasable commits (feat, fix, or a breaking change) since its last tag, it opens or updates one release PR named "chore: release main". If there are none, nothing happens.
- When the release PR is merged, release-please tags each changed plugin as <plugin>-vX.Y.Z and writes plugins/<plugin>/CHANGELOG.md.
- The tag triggers the release workflow, which attaches <plugin>-X.Y.Z.zip and one .skill file per skill to the GitHub Release.
- Users then get it in one of two ways (see table below). Users of `npx skills` get main immediately, without waiting for a release.

Install channels:
| channel | command | gets | updates when |
| Claude Code marketplace | claude plugin install anguspiv-skills@anguspiv-skills | whole plugin | user runs claude plugin update after a release tag |
| skills.sh | npx skills add anguspiv/agent-skills | chosen skills | user re-runs the command; tracks main |
| release asset | download .skill or .zip from the GitHub Release | one skill or whole plugin | user downloads again |
| copy | copy plugins/<plugin>/skills/<name>/ into .claude/skills/ | one skill | never, by hand |

Version rules: feat bumps minor, fix bumps patch, a "!" or BREAKING CHANGE footer bumps major. Before 1.0.0, breaking changes bump minor instead. Each SKILL.md also has metadata.version, bumped by hand with npm run catalog -- --bump <skill> <patch|minor|major>; CI fails if a skill changed since the last release without a bump.

Gotcha: a release PR opened by github-actions[bot] (no RELEASE_PLEASE_TOKEN secret) needs its CI runs approved by hand under Actions before it can merge.
