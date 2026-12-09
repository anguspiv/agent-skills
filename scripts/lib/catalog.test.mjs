import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listPlugins, listSkills } from './skills.mjs';
import {
  MARKETPLACE_NAME,
  pluginMeta,
  renderPluginJson,
  renderMarketplaceJson,
  renderReadmeTable,
  replaceBetweenMarkers,
  renderIndexHtml,
  bumpVersion,
  bumpSkillFile,
} from './catalog.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, 'fixtures', 'good');
const plugins = listPlugins(root);
const skills = listSkills(root);
const repo = 'anguspiv/agent-skills';
const ctx = { plugins, skills, repo };

test('pluginMeta knows anguspiv-skills and falls back for a new plugin', () => {
  assert.equal(pluginMeta('anguspiv-skills').displayName, 'anguspiv skills');
  const fallback = pluginMeta('brand-new');
  assert.equal(fallback.displayName, 'brand-new');
  assert.ok(fallback.summary.length > 0);
});

test('plugin.json is deterministic, 2-space, newline-terminated, names its plugin and version', () => {
  const plugin = plugins[0];
  const out = renderPluginJson({ plugin, skills: listSkills(root, plugin.name), repo });
  assert.equal(out, renderPluginJson({ plugin, skills: listSkills(root, plugin.name), repo }));
  assert.ok(out.endsWith('}\n'));
  const json = JSON.parse(out);
  assert.equal(json.name, 'one');
  assert.equal(json.version, '0.3.0');
  assert.ok(json.author?.name, 'author is required by claude plugin validate --strict');
  assert.deepEqual(json.keywords.slice(0, 2), ['agent-skills', 'claude-code']);
  assert.ok(json.keywords.includes('alpha'));
  assert.ok(!json.keywords.includes('beta'), 'only its own skills');
  assert.equal(json.repository, 'https://github.com/anguspiv/agent-skills');
});

test('marketplace.json lists every plugin that has a skill, from its own folder', () => {
  const json = JSON.parse(renderMarketplaceJson(ctx));
  assert.ok(plugins.some((p) => p.name === 'three'), 'fixture has an empty plugin');
  assert.equal(json.name, MARKETPLACE_NAME);
  assert.deepEqual(json.plugins.map((p) => [p.name, p.source]), [['one', './plugins/one'], ['two', './plugins/two']]);
  for (const p of json.plugins) assert.equal(p.version, undefined, 'version lives in plugin.json only');
  assert.match(json.plugins[0].description, /alpha/);
  assert.doesNotMatch(json.plugins[0].description, /beta/);
  assert.ok(json.plugins[1].keywords.includes('beta'));
});

test('README table groups skills by plugin with an install line and links to the skill folder', () => {
  const table = renderReadmeTable(ctx);
  assert.match(table, /### one\n/);
  assert.match(table, /claude plugin install one@anguspiv-skills/);
  assert.match(table, /\| \[alpha\]\(plugins\/one\/skills\/alpha\) \| 1\.0\.0 \| Use when testing/);
  assert.match(table, /### two\n[\s\S]*\| \[beta\]\(plugins\/two\/skills\/beta\) \| 0\.2\.1 \|/);
  assert.ok(table.indexOf('### one') < table.indexOf('### two'));
});

test('README table says so when there are no skills', () => {
  assert.match(renderReadmeTable({ plugins: [], skills: [], repo }), /No skills yet/);
});

test('replaceBetweenMarkers is idempotent and keeps the markers', () => {
  const src = 'a\n<!-- skills:start -->\nold\n<!-- skills:end -->\nb\n';
  const once = replaceBetweenMarkers(src, '<!-- skills:start -->', '<!-- skills:end -->', 'new');
  assert.equal(once, 'a\n<!-- skills:start -->\nnew\n<!-- skills:end -->\nb\n');
  assert.equal(replaceBetweenMarkers(once, '<!-- skills:start -->', '<!-- skills:end -->', 'new'), once);
  assert.throws(() => replaceBetweenMarkers('no markers', '<!-- s -->', '<!-- e -->', 'x'), /markers/);
});

test('index.html names each plugin and skill, every install command, and escapes html', () => {
  const html = renderIndexHtml(ctx);
  assert.match(html, /<title>agent-skills<\/title>/);
  assert.match(html, /npx skills add anguspiv\/agent-skills/);
  assert.match(html, /claude plugin marketplace add anguspiv\/agent-skills/);
  assert.match(html, /claude plugin install one@anguspiv-skills/);
  assert.match(html, /claude plugin install two@anguspiv-skills/);
  assert.doesNotMatch(html, /three/, 'an empty plugin is not offered for install');
  assert.match(html, /id="plugin-one"/);
  assert.match(html, /id="alpha"/);
  assert.match(html, /tree\/main\/plugins\/one\/skills\/alpha/);
  assert.match(html, /&lt;first&gt;/);
  assert.doesNotMatch(html, /<first>/);
  assert.doesNotMatch(html, /0\.3\.0|1\.2\.0/, 'plugin versions must not be embedded: release-please bumps them without regenerating');
  assert.match(html, /v1\.0\.0/, 'per-skill versions still render');
});

test('bumpVersion handles patch, minor, major', () => {
  assert.equal(bumpVersion('1.2.3', 'patch'), '1.2.4');
  assert.equal(bumpVersion('1.2.3', 'minor'), '1.3.0');
  assert.equal(bumpVersion('1.2.3', 'major'), '2.0.0');
  assert.throws(() => bumpVersion('1.2.3', 'huge'), /patch|minor|major/);
});

test('bumpSkillFile rewrites only the version line', () => {
  const src = '---\nname: a\nmetadata:\n  version: "1.0.0"\n  author: x\n---\n\nbody\n';
  assert.equal(bumpSkillFile(src, 'minor'), '---\nname: a\nmetadata:\n  version: "1.1.0"\n  author: x\n---\n\nbody\n');
});
