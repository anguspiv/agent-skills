#!/usr/bin/env node
// Check that the skills.sh installer (`npx skills`) finds every skill in this
// repo. It discovers plugins through .claude-plugin/marketplace.json, so a
// plugin missing from the marketplace, or a layout it cannot read, fails here.
// Needs network access to the npm registry.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { listSkills } from './lib/skills.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (process.argv.includes('--help')) {
  console.log('usage: node scripts/check-discovery.mjs\n  runs `npx skills add <repo> --list` and checks every skill is listed');
  process.exit(0);
}

const out = execFileSync('npx', ['-y', 'skills', 'add', root, '--list'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
// Strip ANSI codes; skill names appear as their own indented line.
const listed = new Set(
  out
    .replace(/\x1b\[[0-9;?]*[a-zA-Z]/g, '')
    .split('\n')
    .map((l) => l.replace(/^[|│\s]+/, '').trim())
    .filter((l) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(l)),
);
const missing = listSkills(root).filter((s) => !listed.has(s.name));
if (missing.length) {
  for (const s of missing) console.error(`✖ npx skills does not list ${s.rel}`);
  process.exit(1);
}
console.log(`ok: npx skills lists all ${listSkills(root).length} skills`);
