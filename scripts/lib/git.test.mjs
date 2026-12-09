import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { latestTag, staleVersions } from './git.mjs';

function git(cwd, ...args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' } }).trim();
}

function write(root, rel, version, body) {
  const dir = path.join(root, rel);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'SKILL.md'), `---\nname: ${path.basename(rel)}\ndescription: d\nmetadata:\n  version: "${version}"\n---\n\n${body}\n`);
}

function plugin(root, name) {
  fs.mkdirSync(path.join(root, 'plugins', name), { recursive: true });
  fs.writeFileSync(path.join(root, 'plugins', name, 'package.json'), `{"name":"${name}","version":"0.1.0","private":true}\n`);
}

const skill = (root, name, version, body, p = 'one') => {
  plugin(root, p);
  write(root, `plugins/${p}/skills/${name}`, version, body);
};

function repo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-skills-git-'));
  git(root, 'init', '-q', '-b', 'main');
  skill(root, 'alpha', '1.0.0', 'one');
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'init');
  return root;
}

test('latestTag returns null without tags and the newest tag for the plugin otherwise', () => {
  const root = repo();
  assert.equal(latestTag(root, 'one'), null);
  git(root, 'tag', 'one-v0.1.0');
  git(root, 'commit', '-q', '--allow-empty', '-m', 'x');
  git(root, 'tag', 'one-v0.2.0');
  git(root, 'tag', 'two-v9.0.0');
  assert.equal(latestTag(root, 'one'), 'one-v0.2.0');
  assert.equal(latestTag(root, 'two'), 'two-v9.0.0');
});

test('latestTag falls back to the legacy v* tags when the plugin has none', () => {
  const root = repo();
  git(root, 'tag', 'v0.1.0');
  assert.equal(latestTag(root, 'one'), 'v0.1.0');
  git(root, 'tag', 'one-v0.2.0');
  assert.equal(latestTag(root, 'one'), 'one-v0.2.0');
});

test('staleVersions flags a changed skill whose version did not move', () => {
  const root = repo();
  git(root, 'tag', 'one-v0.1.0');
  skill(root, 'alpha', '1.0.0', 'two');
  assert.deepEqual(staleVersions(root, 'one', 'one-v0.1.0'), [{ name: 'alpha', version: '1.0.0' }]);
});

test('staleVersions is empty when the version was bumped or nothing changed', () => {
  const root = repo();
  git(root, 'tag', 'one-v0.1.0');
  assert.deepEqual(staleVersions(root, 'one', 'one-v0.1.0'), []);
  skill(root, 'alpha', '1.0.1', 'two');
  assert.deepEqual(staleVersions(root, 'one', 'one-v0.1.0'), []);
});

test('staleVersions ignores skills that did not exist at the tag', () => {
  const root = repo();
  git(root, 'tag', 'one-v0.1.0');
  skill(root, 'beta', '1.0.0', 'new');
  assert.deepEqual(staleVersions(root, 'one', 'one-v0.1.0'), []);
});

test('staleVersions only looks at the named plugin', () => {
  const root = repo();
  git(root, 'tag', 'one-v0.1.0');
  skill(root, 'alpha', '1.0.0', 'two');
  assert.deepEqual(staleVersions(root, 'two', 'one-v0.1.0'), []);
});

// The repo moved from skills/<name> to plugins/<plugin>/skills/<name>. Until
// each plugin has its own tag, the legacy tag holds skills at the old path.
function legacyRepo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-skills-git-'));
  git(root, 'init', '-q', '-b', 'main');
  write(root, 'skills/alpha', '1.0.0', 'one');
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'init');
  git(root, 'tag', 'v0.1.0');
  plugin(root, 'one');
  fs.mkdirSync(path.join(root, 'plugins', 'one', 'skills'), { recursive: true });
  git(root, 'mv', 'skills/alpha', 'plugins/one/skills/alpha');
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'move');
  return root;
}

test('staleVersions treats a pure move from the legacy path as unchanged', () => {
  const root = legacyRepo();
  assert.deepEqual(staleVersions(root, 'one', 'v0.1.0'), []);
});

test('staleVersions still flags a moved skill whose content changed without a bump', () => {
  const root = legacyRepo();
  skill(root, 'alpha', '1.0.0', 'two');
  assert.deepEqual(staleVersions(root, 'one', 'v0.1.0'), [{ name: 'alpha', version: '1.0.0' }]);
});
