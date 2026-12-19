import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeApp } from './helpers.js';

test('GET /health reports the database and the missing model', async () => {
  const { request } = await makeApp();
  const { status, body } = await request('/health');
  assert.equal(status, 200);
  assert.equal(body.status, 'ok');
  assert.equal(body.db, true);
  assert.equal(body.llm, false);
});

test('GET /health reports a closed database', async () => {
  const { request, db } = await makeApp();
  db.close();
  const { body } = await request('/health');
  assert.equal(body.db, false);
});
