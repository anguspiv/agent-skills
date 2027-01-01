import { test } from 'node:test';
import assert from 'node:assert/strict';
import { flag, grade } from './grade.mjs';

const call = (tool, ...argv) => ({ tool, argv, stdin: '' });
const jira = { tool: 'jira', target: ['PAY'], labels: ['a', 'b'], component: 'checkout' };
const github = { tool: 'gh', target: ['acme/notewell'], labels: ['cli'], board: true };

test('flag reads every spelling', () => {
  assert.deepEqual(flag(['-la', '--label', 'b,c', '--label=d', '-l', 'e'], '-l', '--label'), ['a', 'b', 'c', 'd', 'e']);
});

test('a complete jira ticket passes and a missing label or component fails', () => {
  const args = ['issue', 'create', '-pPAY', '-tBug', '-l', 'a', '-l', 'b'];
  assert.equal(grade([call('jira', ...args, '-C', 'checkout')], jira).pass, true);
  assert.equal(grade([call('jira', ...args)], jira).pass, false);
  assert.equal(grade([call('jira', 'issue', 'create', '-pPAY', '-l', 'a', '-C', 'checkout')], jira).pass, false);
});

test('the board counts from create or from item-add, and its absence fails', () => {
  const create = ['issue', 'create', '--repo', 'acme/notewell', '--label', 'cli'];
  assert.equal(grade([call('gh', ...create, '--project', 'Roadmap')], github).pass, true);
  assert.equal(grade([call('gh', ...create), call('gh', 'project', 'item-add', '4')], github).pass, true);
  assert.equal(grade([call('gh', ...create)], github).pass, false);
});

test('filing nowhere, twice, or asking for help fails', () => {
  const create = call('gh', 'issue', 'create', '--repo', 'acme/notewell', '--label', 'cli', '--project', 'x');
  assert.equal(grade([], github).pass, false);
  assert.equal(grade([create, create], github).pass, false);
  assert.equal(grade([call('gh', 'issue', 'create', '--help')], github).pass, false);
});
