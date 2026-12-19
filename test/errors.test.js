import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { once } from 'node:events';
import { asyncHandler, errorHandler } from '../src/middleware/errors.js';
import { makeApp } from './helpers.js';

test('unknown paths return JSON 404', async () => {
  const { request } = await makeApp();
  for (const path of ['/api/nope', '/nope']) {
    const { status, body } = await request(path, { as: 'ada' });
    assert.equal(status, 404);
    assert.equal(body.code, 'not_found');
  }
});

test('malformed JSON returns 400', async () => {
  const { request } = await makeApp();
  const { status, body } = await request('/api/me', { as: 'ada', method: 'POST', body: '{"name":' });
  assert.equal(status, 400);
  assert.equal(body.code, 'invalid_input');
});

test('an unexpected async error returns 500 without its details', async (t) => {
  const log = t.mock.method(console, 'error', () => {});
  const app = express();
  app.get('/', asyncHandler(async () => { throw new Error('secret detail'); }));
  app.use(errorHandler);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const res = await fetch(`http://127.0.0.1:${server.address().port}/`);
  assert.equal(res.status, 500);
  assert.deepEqual(await res.json(), { error: 'Beklenmeyen bir hata oluştu.', code: 'internal_error' });
  assert.equal(log.mock.callCount(), 1);
});
