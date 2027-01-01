import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prGroup, prHold, stackedOn } from '../scripts/lib/notes.mjs';

const kind = (pr) => prHold(pr)?.kind ?? null;

test('prHold reads the labels in any case, with a space, a hyphen or an underscore', () => {
  for (const label of ['alpha', 'Alpha', 'needs-testing', 'Needs Testing', 'to_test']) assert.equal(kind({ labels: [label] }), 'test', label);
  for (const label of ['hold', 'On Hold', 'do-not-merge', 'WIP']) assert.equal(kind({ labels: [label] }), 'hold', label);
  assert.equal(kind({ labels: ['enhancement', 'documentation'] }), null);
  assert.equal(prHold({ labels: ['alpha'] }).text, 'Test in alpha');
});

test('prHold reads the title', () => {
  assert.equal(kind({ title: 'Streamed sats count what arrived (alpha)' }), 'test');
  assert.equal(kind({ title: 'UI batch: changes for Chad to test' }), 'test');
  assert.equal(kind({ title: 'Person feeds, do not merge' }), 'hold');
  assert.equal(kind({ title: 'Feasibility note (not for merge)' }), 'hold');
  assert.equal(kind({ title: 'Fix the alpha channel of the cover art' }), null);
});

test('a test mark wins over hold, and both win over a plain draft', () => {
  assert.equal(kind({ labels: ['hold'], title: 'X (alpha)', isDraft: true }), 'test');
  assert.equal(kind({ labels: ['hold'], isDraft: true }), 'hold');
  assert.equal(kind({ isDraft: true }), 'draft');
  assert.equal(kind({ isDraft: false }), null);
});

test('prGroup puts each PR in one group', () => {
  const open = new Set([94, 95]);
  assert.equal(prGroup({ title: 'Quick fix', mergeable: 'MERGEABLE', checks: 'SUCCESS' }, open), 'ready');
  assert.equal(prGroup({ title: 'No checks', mergeable: 'UNKNOWN', checks: null }, open), 'ready');
  assert.equal(prGroup({ title: 'Conflict', mergeable: 'CONFLICTING', checks: null }, open), 'fix');
  assert.equal(prGroup({ title: 'Red', mergeable: 'MERGEABLE', checks: 'FAILURE' }, open), 'fix');
  assert.equal(prGroup({ title: 'Running', mergeable: 'MERGEABLE', checks: 'PENDING' }, open), 'fix');
  assert.equal(prGroup({ title: 'Next (stacked on #94)', checks: null }, open), 'fix');
  assert.equal(prGroup({ title: 'Next (stacked on #93)', checks: null }, open), 'ready');
  assert.equal(prGroup({ title: 'Green', labels: ['hold'], checks: 'SUCCESS' }, open), 'hold');
  assert.equal(stackedOn({ title: 'x \u2014 stacked on #94' }), 94);
});
