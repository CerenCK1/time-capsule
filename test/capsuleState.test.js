import { test } from 'node:test';
import assert from 'node:assert/strict';
import { studentState } from '../src/domain/capsuleState.js';
import { opensAtToOpensOn, opensOnToOpensAt } from '../src/domain/dates.js';

const capsule = { status: 'published', opens_at: '2026-12-18T21:00:00.000Z' };
const before = new Date('2026-12-18T20:59:59.999Z');
const after = new Date('2026-12-18T21:00:00.000Z');
const first = {};
const second = {};

test('studentState covers all seven states', () => {
  const cases = [
    ['active', { now: before }],
    ['missed', { now: after }],
    ['locked', { now: before, first }],
    ['ready', { now: after, first }],
    ['analyzing', { now: after, first, second }],
    ['analyzing', { now: after, first, second, analysis: { status: 'queued' } }],
    ['analyzing', { now: after, first, second, analysis: { status: 'running' } }],
    ['completed', { now: after, first, second, analysis: { status: 'completed' } }],
    ['failed', { now: after, first, second, analysis: { status: 'failed' } }],
  ];
  for (const [expected, input] of cases) assert.equal(studentState({ capsule, ...input }), expected);
});

test('a demo opening unlocks the capsule early and a draft has no state', () => {
  assert.equal(studentState({ capsule, first, demoOpen: true, now: before }), 'ready');
  assert.equal(studentState({ capsule: { ...capsule, status: 'draft' }, now: before }), null);
});

test('opening days start at midnight in Turkey', () => {
  assert.equal(opensOnToOpensAt('2026-12-19'), '2026-12-18T21:00:00.000Z');
  assert.equal(opensOnToOpensAt('2027-01-01'), '2026-12-31T21:00:00.000Z');
  assert.equal(opensAtToOpensOn('2026-12-18T21:00:00.000Z'), '2026-12-19');
  assert.equal(opensAtToOpensOn('2026-12-18T20:59:59.999Z'), '2026-12-18');
  for (const bad of ['2026-02-30', '2026-13-01', '19.12.2026', '', null, undefined]) {
    assert.equal(opensOnToOpensAt(bad), null);
  }
});
