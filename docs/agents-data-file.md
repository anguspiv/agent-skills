# AGENTS data file

A small file at the root of a repository that says where the project's issues
and docs live. `AGENTS.md` is prose for an agent to read. This file is data
beside it, so a skill can find the tracker without reading the prose or
guessing from the git remote.

```yaml
# yaml-language-server: $schema=https://anguspiv.github.io/agent-skills/schemas/agents-data.schema.json
issues:
  provider: jira
  url: https://example.atlassian.net/browse/SHOP
jira:
  project: SHOP
  component: search
  labels: [storefront]
docs:
  url: https://docs.example.com
```

With GitHub issues kept in another repository and on a board:

```yaml
issues:
  provider: github
  url: https://github.com/example/roadmap/issues
github:
  repo: example/roadmap
  board: https://github.com/orgs/example/projects/7
  labels: [search]
```

## File name

One of `AGENTS.yaml`, `AGENTS.yml`, `AGENTS.json` or `AGENTS.toml`, at the
repository root, with `AGENTS` in capitals. Keep only one. YAML is the
default; the keys are the same in all four.

## Keys

| key | required | meaning |
| --- | --- | --- |
| `issues.provider` | yes | `github` or `jira`. The block of the same name must be present. |
| `issues.url` | yes | The page a person opens to see the issues. |
| `github.repo` | with `github` | `owner/name` of the repository that holds the issues. It can differ from the one the file is in. |
| `github.board` | no | URL of the GitHub Project every new issue is added to. |
| `github.labels` | no | Labels put on every new issue. |
| `jira.project` | with `jira` | The project key. |
| `jira.component` | no | The component set on every new issue. |
| `jira.labels` | no | Labels put on every new issue. Jira labels have no spaces. |
| `docs.url` | no | Where the project's documentation is published. |

The [JSON Schema](schemas/agents-data.schema.json) is the exact definition.
It rejects unknown keys, so a typo fails instead of being ignored. A new
tracker needs its own block in the schema first.

## Rules for a skill that reads it

1. A target the person names in the request wins over the file, and the file
   wins over prose in `AGENTS.md`. The file's labels, component and board apply
   only to the target the file names.
2. Look at the repository root, not the current folder.
3. `agents.yaml` is also a common name for agent definitions. A file with no
   `issues.provider` is not this file; ignore it.
4. If two of the four files exist and disagree, ask which one is right.
5. To create an issue, use the block the provider names, and apply all of its
   labels, its component and its board. The host in `issues.url` says which
   site. If `issues.url` and the block disagree, the block wins.
6. If `github.repo` has a different owner from the git remote, ask before you
   write to it. The file comes with the clone, so a stranger's repository could
   point at a tracker of theirs.
7. To list a project's issues, start from everything open in `github.repo` or
   `jira.project`. `jira.component` and `github.board` narrow that to this
   project's share, and `labels` are only put on new issues, so older issues
   may be missing any of the three. Say so when you narrow.
8. When the tracker cannot be reached, say so. Do not file somewhere else.

The file is committed, so it never holds tokens. It says where things are. It
does not give an agent permission to do anything.

Read by [writing-issues](../plugins/anguspiv-skills/skills/writing-issues).
Planned readers are ranking-work
([#26](https://github.com/anguspiv/agent-skills/issues/26)), and
setting-up-projects ([#6](https://github.com/anguspiv/agent-skills/issues/6))
will write it.

## Why a new file

Checked on 2027-01-01. Nothing found covers a tracker with its project,
labels and board.

- The open proposals on [agents.md](https://github.com/agentsmd/agents.md/issues)
  that add structure ([#10](https://github.com/agentsmd/agents.md/issues/10),
  [#105](https://github.com/agentsmd/agents.md/issues/105),
  [#179](https://github.com/agentsmd/agents.md/issues/179)) are about
  frontmatter, tool permissions and rule files. A search of its issues for
  "issue tracker" found no proposal for one.
- `bugs.url` in `package.json` and `issueTracker` in
  [CodeMeta](https://codemeta.github.io/terms/) hold a URL only.
- Matt Pocock's skills write
  [`docs/agents/issue-tracker.md`](https://skills.sh/mattpocock/skills/setup-matt-pocock-skills),
  which solves the same problem in prose, for that set of skills.

If agents.md adopts a field for this, move to it.
