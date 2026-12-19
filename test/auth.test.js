import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

const fakeVerify = async (token) => {
  if (token !== 'valid-token') throw new Error('bad token');
  return { uid: 'u1', email: 'a@example.com', name: 'Ada', firebase: { sign_in_provider: 'password' } };
};

async function request(path, headers = {}) {
  const server = createApp({ verifyIdToken: fakeVerify, webDist: '/nonexistent' }).listen(0);
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}${path}`, { headers });
    return { status: res.status, body: await res.json() };
  } finally {
    server.close();
  }
}

test('GET /api/me without a token returns 401', async () => {
  const { status } = await request('/api/me');
  assert.equal(status, 401);
});

test('GET /api/me with an invalid token returns 401', async () => {
  const { status } = await request('/api/me', { Authorization: 'Bearer nope' });
  assert.equal(status, 401);
});

test('GET /api/me with a valid token returns the user', async () => {
  const { status, body } = await request('/api/me', { Authorization: 'Bearer valid-token' });
  assert.equal(status, 200);
  assert.deepEqual(body, { uid: 'u1', email: 'a@example.com', name: 'Ada', provider: 'password' });
});

test('unknown /api route returns JSON 404 for signed-in users', async () => {
  const { status } = await request('/api/nope', { Authorization: 'Bearer valid-token' });
  assert.equal(status, 404);
});
