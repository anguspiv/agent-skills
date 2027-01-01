#!/usr/bin/env node
// Check the AGENTS data file schema: this repo's own file, every YAML example
// in docs/agents-data-file.md and every eval scenario's YAML or JSON file must
// pass, and every file in scripts/lib/fixtures/agents-data/invalid must fail.
// Needs network access to the npm registry (ajv-cli).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (process.argv.includes('--help')) {
  console.log('usage: node scripts/check-agents-data.mjs\n  validates AGENTS data files and examples against docs/schemas/agents-data.schema.json');
  process.exit(0);
}

const schema = path.join(root, 'docs/schemas/agents-data.schema.json');
const invalidDir = path.join(root, 'scripts/lib/fixtures/agents-data/invalid');
const scenarios = path.join(root, 'evals/writing-issues/tracker/scenarios');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'agents-data-'));

const doc = fs.readFileSync(path.join(root, 'docs/agents-data-file.md'), 'utf8');
const examples = [...doc.matchAll(/^```yaml\n(.*?)^```$/gms)].map(([, yaml], i) => {
  const file = path.join(tmp, `doc-example-${i + 1}.yaml`);
  fs.writeFileSync(file, yaml);
  return file;
});
const scenarioFiles = fs.readdirSync(scenarios).flatMap((s) =>
  ['AGENTS.yaml', 'AGENTS.yml', 'AGENTS.json'].map((f) => path.join(scenarios, s, f)).filter((f) => fs.existsSync(f)));
const valid = [path.join(root, 'AGENTS.yaml'), ...examples, ...scenarioFiles];
const invalid = fs.readdirSync(invalidDir).map((f) => path.join(invalidDir, f));

const ajv = (expectation, files) =>
  execFileSync('npx', ['-y', 'ajv-cli@5.0.0', 'test', '--spec=draft2020', '--strict=false', '-s', schema, ...files.flatMap((f) => ['-d', f]), expectation], { stdio: 'inherit' });

try {
  if (!examples.length || !invalid.length) throw new Error('no doc examples or no invalid fixtures found');
  ajv('--valid', valid);
  ajv('--invalid', invalid);
  console.log(`ok: ${valid.length} AGENTS data files pass the schema, ${invalid.length} bad ones are rejected`);
} catch (e) {
  console.error(`✖ ${e.message.split('\n')[0]}`);
  process.exitCode = 1;
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
