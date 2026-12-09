import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { listPlugins, listSkills, validateSkill, validateSkills, isValidName, isSemver } from './skills.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const good = path.join(here, 'fixtures', 'good');
const bad = path.join(here, 'fixtures', 'bad');
const dup = path.join(here, 'fixtures', 'dup');

test('isValidName follows the agentskills spec', () => {
  for (const ok of ['a', 'pdf-processing', 'a1-b2', 'x'.repeat(64)]) assert.ok(isValidName(ok), ok);
  for (const no of ['', '-a', 'a-', 'a--b', 'PDF', 'a_b', 'a b', 'x'.repeat(65)]) assert.ok(!isValidName(no), no);
});

test('isSemver accepts x.y.z only', () => {
  assert.ok(isSemver('1.0.0'));
  assert.ok(isSemver('0.12.3'));
  assert.ok(!isSemver('1.0'));
  assert.ok(!isSemver('v1.0.0'));
  assert.ok(!isSemver('one'));
});

test('listPlugins returns each plugin folder sorted, with its version and paths', () => {
  const plugins = listPlugins(good);
  assert.deepEqual(plugins.map((p) => p.name), ['one', 'three', 'two']);
  assert.equal(plugins[0].dir, path.join(good, 'plugins', 'one'));
  assert.equal(plugins[0].rel, 'plugins/one');
  assert.equal(plugins[0].version, '0.3.0');
  assert.equal(plugins[2].version, '1.2.0');
});

test('listPlugins returns [] when plugins/ is missing', () => {
  assert.deepEqual(listPlugins(path.join(here, 'fixtures', 'nope')), []);
});

test('listSkills returns skills from every plugin, sorted by name, with their plugin', () => {
  const skills = listSkills(good);
  assert.deepEqual(skills.map((s) => [s.plugin, s.name]), [['one', 'alpha'], ['two', 'beta']]);
  assert.equal(skills[0].dir, path.join(good, 'plugins', 'one', 'skills', 'alpha'));
  assert.equal(skills[0].rel, 'plugins/one/skills/alpha');
  assert.equal(skills[0].data.metadata.version, '1.0.0');
  assert.match(skills[0].body, /Body of alpha/);
});

test('listSkills can be limited to one plugin', () => {
  assert.deepEqual(listSkills(good, 'two').map((s) => s.name), ['beta']);
});

test('listSkills returns [] when plugins/ is missing', () => {
  assert.deepEqual(listSkills(path.join(here, 'fixtures', 'nope')), []);
});

test('validateSkill passes the good fixtures', () => {
  for (const s of listSkills(good)) assert.deepEqual(validateSkill(s), []);
});

test('validateSkill reports every rule the bad fixtures break', () => {
  const byName = Object.fromEntries(listSkills(bad).map((s) => [s.name, validateSkill(s)]));
  assert.ok(byName['Bad_Name'].some((e) => /name "Bad_Name" is invalid/.test(e)));
  assert.ok(byName['mismatch'].some((e) => /name "other-name" does not match directory "mismatch"/.test(e)));
  assert.ok(byName['mismatch'].some((e) => /description is required/.test(e)));
  assert.ok(byName['mismatch'].some((e) => /metadata.version "one" is not semver/.test(e)));
  assert.ok(byName['empty'].some((e) => /body is empty/.test(e)));
});

test('validateSkill rejects an over-long description', () => {
  const s = { name: 'a', dir: '/x/a', data: { name: 'a', description: 'd'.repeat(1025), metadata: { version: '1.0.0' } }, body: 'b' };
  assert.ok(validateSkill(s).some((e) => /description exceeds 1024/.test(e)));
});

test('validateSkills rejects a skill name used in two plugins', () => {
  const problems = validateSkills(listPlugins(dup), listSkills(dup));
  assert.ok(problems.some((p) => /skill name "same" is used by plugins\/a\/skills\/same and plugins\/b\/skills\/same/.test(p)), problems.join('\n'));
});

test('validateSkills rejects an invalid plugin folder name and a missing package.json', () => {
  const plugins = [{ name: 'Bad_Plugin', rel: 'plugins/Bad_Plugin', version: undefined }];
  const problems = validateSkills(plugins, []);
  assert.ok(problems.some((p) => /plugin "Bad_Plugin" is invalid/.test(p)));
  assert.ok(problems.some((p) => /plugins\/Bad_Plugin\/package.json version "undefined" is not semver/.test(p)));
});

test('validateSkills passes the good fixtures', () => {
  assert.deepEqual(validateSkills(listPlugins(good), listSkills(good)), []);
});
