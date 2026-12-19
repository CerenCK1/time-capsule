import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeApp } from './helpers.js';

test('requests without a valid token return 401', async (t) => {
  const log = t.mock.method(console, 'warn', () => {});
  const { request, db } = await makeApp();
  for (const headers of [{}, { Authorization: 'Bearer nope' }]) {
    const { status, body } = await request('/api/me', { headers });
    assert.equal(status, 401);
    assert.equal(body.code, 'unauthenticated');
  }
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM users').get().n, 0);
  assert.deepEqual(log.mock.calls.map((call) => call.arguments[0]), ['Sign-in rejected: bad token']);
});

test('the first request registers a student and the second does not duplicate it', async () => {
  const { request, db } = await makeApp();
  const first = await request('/api/me', { as: 'ada' });
  const second = await request('/api/me', { as: 'ada' });
  assert.equal(first.status, 200);
  assert.deepEqual(first.body, { id: 1, name: 'ada', email: 'ada@example.com', role: 'student', demo: true });
  assert.deepEqual(second.body, first.body);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM users').get().n, 1);
});

test('an existing teacher keeps the role', async () => {
  const { request, db } = await makeApp();
  db.prepare("INSERT INTO users (firebase_uid, name, role) VALUES ('t1', 'Öğretmen', 'teacher')").run();
  const { body } = await request('/api/me', { as: 't1' });
  assert.equal(body.role, 'teacher');
  assert.equal(body.name, 'Öğretmen');
});
