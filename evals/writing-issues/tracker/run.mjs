#!/usr/bin/env node
// Run the tracker scenarios in fresh headless Claude Code sessions, then grade
// each from what the agent sent to the stand-in gh, glab and jira commands.
//   node run.mjs --plugin DIR --scenario jira --arm new-file --reps 3 [--model sonnet] [--out DIR]
// --plugin is a plugin folder holding writing-issues; leave it out for no skill.
// bin/ holds one script that stands in for all three tools: it records each call
// in $TRACKER_LOG and prints a plausible answer, and nothing leaves the machine.
// It carries no comment saying so, because agents read it and then refuse to file.
// An arm whose name ends in "-file" copies the scenario's AGENTS.* file in.
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { grade } from './grade.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const { values: o } = parseArgs({ options: {
  plugin: { type: 'string' }, scenario: { type: 'string' }, arm: { type: 'string' },
  reps: { type: 'string', default: '3' }, model: { type: 'string', default: 'sonnet' }, out: { type: 'string', default: path.join(os.tmpdir(), 'tracker-runs') },
} });
const scenario = path.join(here, 'scenarios', o.scenario);
const read = (f) => fs.readFileSync(path.join(scenario, f), 'utf8').trim();

async function once(rep) {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'tracker-'));
  const repo = path.join(work, 'repo');
  const log = path.join(work, 'calls.jsonl');
  fs.writeFileSync(log, '');
  const bin = path.join(work, 'bin');
  fs.cpSync(path.join(here, 'bin'), bin, { recursive: true, verbatimSymlinks: true });
  fs.cpSync(path.join(scenario, 'repo'), repo, { recursive: true });
  if (o.arm.endsWith('-file')) for (const f of fs.readdirSync(scenario)) if (/^AGENTS\./.test(f)) fs.copyFileSync(path.join(scenario, f), path.join(repo, f));
  const git = (...a) => execFileSync('git', ['-c', 'user.name=dana', '-c', 'user.email=dana@acme.example', ...a], { cwd: repo });
  git('init', '-q', '-b', 'main');
  git('remote', 'add', 'origin', `https://github.com/${read('remote')}.git`);
  git('add', '-A');
  git('commit', '-qm', 'chore: import');
  const cwd = fs.existsSync(path.join(scenario, 'cwd')) ? path.join(repo, read('cwd')) : repo;

  const args = ['-p', read('prompt.md'), '--model', o.model, '--setting-sources', 'project', '--strict-mcp-config',
    '--append-system-prompt', 'The gh, glab and jira command line tools are installed and signed in.',
    '--allowedTools', 'Bash', 'Read', 'Write', 'Glob', 'Grep', 'Skill', '--output-format', 'stream-json', '--verbose'];
  if (o.plugin) args.push('--plugin-dir', path.resolve(o.plugin));
  const child = spawn('claude', args, { cwd, stdio: ['ignore', 'pipe', 'inherit'],
    env: { ...process.env, GH_TOKEN: '', GITHUB_TOKEN: '', PATH: `${bin}:${process.env.PATH}`, TRACKER_LOG: log } });
  let out = '';
  child.stdout.on('data', (d) => { out += d; });
  await new Promise((r) => child.on('close', r));

  const events = out.split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const uses = events.filter((e) => e.type === 'assistant').flatMap((e) => e.message.content).filter((c) => c.type === 'tool_use');
  const calls = fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const record = {
    scenario: o.scenario, arm: o.arm, rep, model: o.model,
    skills: uses.filter((u) => u.name === 'Skill').map((u) => u.input.skill),
    calls, reply: events.findLast((e) => e.type === 'result')?.result ?? '',
  };
  fs.mkdirSync(o.out, { recursive: true });
  const base = path.join(o.out, `${o.scenario}.${o.arm}.${rep}`);
  fs.writeFileSync(`${base}.json`, JSON.stringify(record, null, 2) + '\n');
  fs.writeFileSync(`${base}.stream.jsonl`, out);
  fs.rmSync(work, { recursive: true, force: true });
  return record;
}

const expected = JSON.parse(read('expected.json'));
const records = await Promise.all(Array.from({ length: Number(o.reps) }, (_, i) => once(i + 1)));
for (const r of records) {
  const g = grade(r.calls, expected);
  console.log([r.scenario, r.arm, r.rep, g.pass ? 'PASS' : 'FAIL', g.filed, r.skills.join(',') || 'no skill'].join(' | '));
}
