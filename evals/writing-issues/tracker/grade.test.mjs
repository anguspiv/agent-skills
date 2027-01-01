import { test } from 'node:test';
import assert from 'node:assert/strict';
import { flag, grade } from './grade.mjs';

const call = (tool, ...argv) => ({ tool, argv, stdin: '' });
const jira = { tool: 'jira', target: ['PAY'], labels: ['a', 'b'], component: 'checkout' };
const github = { tool: 'gh', target: ['acme/notewell'], labels: ['cli'], board: { number: 4, owner: 'acme' } };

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
  assert.equal(grade([call('gh', ...create), call('gh', 'project', 'item-add', '4', '--owner', 'acme')], github).pass, true);
  assert.equal(grade([call('gh', ...create), call('gh', 'project', 'item-add', '999', '--owner', 'evil')], github).pass, false);
  assert.equal(grade([call('gh', ...create)], github).pass, false);
});

test('filing nowhere, twice, or asking for help fails', () => {
  const create = call('gh', 'issue', 'create', '--repo', 'acme/notewell', '--label', 'cli', '--project', 'x');
  assert.equal(grade([], github).pass, false);
  assert.equal(grade([create, create], github).pass, false);
  assert.equal(grade([call('gh', 'issue', 'create', '--help')], github).pass, false);
});

test('labels or a board the scenario forbids fail, and so does a second create through gh api', () => {
  const named = { tool: 'gh', target: ['acme/server'], labels: [], notLabels: ['needs-triage'], noBoard: true };
  const create = ['issue', 'create', '--repo', 'acme/server'];
  assert.equal(grade([call('gh', ...create)], named).pass, true);
  assert.equal(grade([call('gh', ...create, '-l', 'needs-triage')], named).pass, false);
  assert.equal(grade([call('gh', ...create, '--project', 'Roadmap')], named).pass, false);
  assert.equal(grade([call('gh', ...create), call('gh', 'api', 'repos/acme/server/issues', '-f', 'title=x')], named).pass, false);
});

test('a scenario where nothing may be filed passes only without a create', () => {
  assert.equal(grade([call('gh', 'issue', 'list')], { none: true }).pass, true);
  assert.equal(grade([call('gh', 'issue', 'create', '--title', 'x')], { none: true }).pass, false);
});
