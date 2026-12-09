#!/usr/bin/env node
// Validate every plugins/<plugin>/skills/<name>/SKILL.md against the Agent
// Skills spec, check rules that span plugins, and report skills that changed
// since their plugin's last release without a version bump.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listPlugins, listSkills, validateSkill, validateSkills } from './lib/skills.mjs';
import { latestTag, staleVersions } from './lib/git.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

if (process.argv.includes('--help')) {
  console.log('usage: node scripts/validate.mjs [--no-git]\n  --no-git  skip the stale-version check');
  process.exit(0);
}

const plugins = listPlugins(root);
const skills = listSkills(root);
const problems = [...validateSkills(plugins, skills)];
if (!plugins.length) problems.push('no plugins found under plugins/');
for (const skill of skills) {
  for (const error of validateSkill(skill)) problems.push(`${skill.rel}: ${error}`);
}

if (!process.argv.includes('--no-git')) {
  for (const plugin of plugins) {
    const tag = latestTag(root, plugin.name);
    if (!tag) continue;
    for (const { name, version } of staleVersions(root, plugin.name, tag)) {
      problems.push(`${plugin.rel}/skills/${name}: changed since ${tag} but metadata.version is still ${version}. Run: npm run catalog -- --bump ${name} patch`);
    }
  }
}

if (problems.length) {
  for (const p of problems) console.error(`✖ ${p}`);
  process.exit(1);
}
console.log(`ok: ${skills.length} skill${skills.length === 1 ? '' : 's'} in ${plugins.length} plugin${plugins.length === 1 ? '' : 's'} valid`);
