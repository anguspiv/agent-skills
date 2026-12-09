#!/usr/bin/env node
// Build release assets into dist/, for every plugin or only the named ones:
//   <plugin>-<version>.zip          one plugin folder (claude --plugin-url …)
//   <skill>-<skillVersion>.skill    one zip per skill (Claude app "Save skill")
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { listPlugins, listSkills } from './lib/skills.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
if (args.includes('--help')) {
  console.log('usage: node scripts/package.mjs [plugin ...]\n  writes dist/<plugin>-<version>.zip and dist/<skill>-<version>.skill\n  with no plugin named, packages every plugin');
  process.exit(0);
}
const all = listPlugins(root);
const unknown = args.filter((a) => !all.some((p) => p.name === a));
if (unknown.length) {
  console.error(`✖ no such plugin: ${unknown.join(', ')}`);
  process.exit(1);
}
const plugins = args.length ? all.filter((p) => args.includes(p.name)) : all;

const dist = path.join(root, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);

const zip = (out, cwd, items, excludes = []) =>
  execFileSync('zip', ['-qr', out, ...items, ...excludes.flatMap((e) => ['-x', e])], { cwd, stdio: 'inherit' });

for (const plugin of plugins) {
  const pluginZip = path.join(dist, `${plugin.name}-${plugin.version}.zip`);
  // package.json only carries the version for release-please; Claude Code does not read it.
  zip(pluginZip, plugin.dir, ['.'], ['package.json', '*.DS_Store']);
  zip(pluginZip, root, ['LICENSE']);
  console.log(`wrote ${path.relative(root, pluginZip)}`);

  for (const skill of listSkills(root, plugin.name)) {
    const out = path.join(dist, `${skill.name}-${skill.data.metadata.version}.skill`);
    zip(out, path.join(plugin.dir, 'skills'), [skill.name], ['*.DS_Store']);
    console.log(`wrote ${path.relative(root, out)}`);
  }
}
