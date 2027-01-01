# Contributing

## Add a skill

```bash
npm run new -- my-plugin my-skill-name   # scaffolds plugins/my-plugin/skills/my-skill-name/SKILL.md
# edit the SKILL.md
npm run check                            # tests, validation, catalog drift
```

Skills are grouped into plugins, one folder each under `plugins/`. In Claude
Code a skill runs as `/<plugin>:<skill>`. Most skills belong in
`anguspiv-skills`; start a new plugin when a set of skills shares a subject
that deserves its own install and prefix.

Plugin and skill names are lowercase letters, digits, and single hyphens. A
skill name must match its directory and be unique across every plugin,
because `npx skills` installs skills by bare name. Prefer the verb-first
pattern from Anthropic's skill authoring guide (`writing-issues`,
`controlling-a-bar`). The `description` says _when_ to use the skill, in third
person, under 1024 characters.

Write the skill the way the `writing-skills` superpower describes: run the
scenario without the skill first, note where the agent goes wrong, then write
the smallest skill that fixes it.

## Commits and pull requests

Conventional commits, scoped to the skill: `feat(my-skill-name): add retry
guidance`. PR titles are validated. Squash merge only, so the PR title becomes
the commit.

## Versions

- `metadata.version` in each `SKILL.md` is that skill's version. Bump it when
  the skill's behaviour changes: `npm run catalog -- --bump my-skill-name minor`.
  CI fails if a skill changed since the last release without a bump.
- Each plugin's version, in `plugins/<plugin>/package.json` and its
  `.claude-plugin/plugin.json`, is owned by release-please. Do not edit it by
  hand. The root `package.json` is the repo's tooling and has no version.

## Release

Merge the release-please PR. For each plugin with releasable changes it tags
`<plugin>-vX.Y.Z` and writes `plugins/<plugin>/CHANGELOG.md`. The release
workflow then attaches `<plugin>-X.Y.Z.zip` and one `.skill` per skill to that
plugin's GitHub Release. Releases before the move to `plugins/` are tagged
`vX.Y.Z`.

## Add a plugin

`npm run new -- <plugin> <skill>` creates the plugin when it does not exist:
`plugins/<plugin>/package.json` at `0.0.0`, a release-please package, and a
manifest entry, so its first release is `0.1.0`. Then add its `displayName`
and `summary` to `PLUGINS` in `scripts/lib/catalog.mjs` and run
`npm run catalog`. CI checks that `npx skills` still finds every skill.

The release PR is opened with the `RELEASE_PLEASE_TOKEN` secret when it is
set: a fine-grained personal access token for this repository with
`contents: write` and `pull-requests: write`. Without it the PR comes from
`github-actions[bot]`, which GitHub treats as a first-time contributor, so
every CI run on it waits for a manual approval under Actions.

## Local checks

```bash
npm test                 # unit tests for the scripts
npm run validate         # frontmatter and layout rules
npm run catalog:check    # generated files are current
npm run discovery:check  # npx skills lists every skill (needs network)
npm run agents-data:check # AGENTS data file schema and examples (needs network)
claude plugin validate --strict .
```
