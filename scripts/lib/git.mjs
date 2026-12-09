import { execFileSync } from 'node:child_process';
import { parseFrontmatter } from './frontmatter.mjs';
import { listSkills } from './skills.mjs';

function git(cwd, ...args) {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

const newest = (root, pattern) => git(root, 'tag', '--list', pattern, '--sort=-v:refname')?.split('\n')[0] || null;

/**
 * Newest `<plugin>-v*` tag by version sort. Falls back to the legacy `v*` tags
 * from before the repo held more than one plugin. Null when there is neither.
 */
export function latestTag(root, plugin) {
  return newest(root, `${plugin}-v*`) ?? newest(root, 'v*');
}

/**
 * Skills of `plugin` whose files changed since `tag` while `metadata.version`
 * stayed the same. Skills that did not exist at the tag are new, not stale. A
 * skill is looked up at the tag under its current path, then under the legacy
 * `skills/<name>` path, and a pure rename does not count as a change.
 * @returns {{name:string, version:string}[]}
 */
export function staleVersions(root, plugin, tag) {
  const stale = [];
  for (const skill of listSkills(root, plugin)) {
    const legacy = `skills/${skill.name}`;
    const oldPath = [skill.rel, legacy].find((p) => git(root, 'cat-file', '-e', `${tag}:${p}/SKILL.md`) !== null);
    if (!oldPath) continue;
    const old = git(root, 'show', `${tag}:${oldPath}/SKILL.md`);
    // git diff against a tag skips untracked files, so a new reference file
    // added to an existing skill is caught by ls-files instead.
    const changes = git(root, 'diff', '--name-status', '-M', tag, '--', oldPath, skill.rel) ?? '';
    const untracked = git(root, 'ls-files', '--others', '--exclude-standard', '--', skill.rel) ?? '';
    const changed = changes.split('\n').some((l) => l && !l.startsWith('R100')) || untracked !== '';
    if (!changed) continue;
    const oldVersion = parseFrontmatter(old).data.metadata?.version;
    if (oldVersion === skill.data.metadata?.version) stale.push({ name: skill.name, version: skill.data.metadata?.version });
  }
  return stale;
}
