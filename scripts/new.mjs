#!/usr/bin/env node
// Scaffold plugins/<plugin>/skills/<skill>/SKILL.md from scripts/templates/SKILL.md,
// then regenerate the catalog. With no skill name, only the plugin is created;
// it stays out of the marketplace until it has a skill. A plugin that does not exist yet is created
// with a package.json at 0.0.0 and registered with release-please, so its
// first release is 0.1.0.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { isValidName, listSkills } from './lib/skills.mjs';
import { hasPluginMeta } from './lib/catalog.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [plugin, name] = process.argv.slice(2);

if (!plugin || plugin === '--help') {
  console.log('usage: node scripts/new.mjs <plugin> [skill-name]\n  lowercase letters, digits, single hyphens; becomes plugins/<plugin>/skills/<skill-name>/SKILL.md\n  with no skill name, creates only the plugin');
  process.exit(plugin === '--help' ? 0 : 1);
}
for (const [kind, value] of [['plugin', plugin], ...(name ? [['skill', name]] : [])]) {
  if (!isValidName(value)) {
    console.error(`✖ "${value}" is not a valid ${kind} name (lowercase letters, digits, single hyphens, 1-64 chars)`);
    process.exit(1);
  }
}
const taken = name && listSkills(root).find((s) => s.name === name);
if (taken) {
  console.error(`✖ skill name "${name}" is already used by ${taken.rel}; names must be unique across plugins`);
  process.exit(1);
}

const pluginRel = `plugins/${plugin}`;
const pluginDir = path.join(root, pluginRel);
const writeJson = (file, obj) => fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n');
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

if (!fs.existsSync(pluginDir)) {
  fs.mkdirSync(pluginDir, { recursive: true });
  writeJson(path.join(pluginDir, 'package.json'), { name: plugin, version: '0.0.0', private: true });

  const configFile = path.join(root, 'release-please-config.json');
  const config = readJson(configFile);
  config.packages[pluginRel] = {
    component: plugin,
    'package-name': plugin,
    'extra-files': [{ type: 'json', path: '.claude-plugin/plugin.json', jsonpath: '$.version' }],
  };
  writeJson(configFile, config);

  const manifestFile = path.join(root, '.release-please-manifest.json');
  writeJson(manifestFile, { ...readJson(manifestFile), [pluginRel]: '0.0.0' });

  console.log(`created ${pluginRel} and registered it with release-please`);
  if (!hasPluginMeta(plugin)) console.log(`  add a displayName and summary for "${plugin}" in scripts/lib/catalog.mjs (PLUGINS)`);
}

if (!name) {
  execFileSync(process.execPath, [path.join(root, 'scripts', 'catalog.mjs')], { stdio: 'inherit' });
  process.exit(0);
}

const dir = path.join(pluginDir, 'skills', name);
const title = name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const template = fs.readFileSync(path.join(root, 'scripts', 'templates', 'SKILL.md'), 'utf8');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'SKILL.md'), template.replaceAll('__NAME__', name).replaceAll('__TITLE__', title));
console.log(`created ${pluginRel}/skills/${name}/SKILL.md`);
execFileSync(process.execPath, [path.join(root, 'scripts', 'catalog.mjs')], { stdio: 'inherit' });
