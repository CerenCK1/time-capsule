import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeApp } from './helpers.js';

test('GET /api/me reports whether demo mode is on', async () => {
  for (const demoMode of [true, false]) {
    const { request } = await makeApp({ config: { demoMode } });
    assert.equal((await request('/api/me', { as: 'ada' })).body.demo, demoMode);
  }
});

test('PATCH /api/me saves the trimmed name and never the role', async () => {
  const { request } = await makeApp();
  const { id } = (await request('/api/me', { as: 'ada' })).body;
  const body = { name: '  Ada Şen ', role: 'teacher', id: 99, email: 'x@example.com' };
  const expected = { id, name: 'Ada Şen', email: 'ada@example.com', role: 'student', demo: true };

  const patched = await request('/api/me', { as: 'ada', method: 'PATCH', body });
  assert.equal(patched.status, 200);
  assert.deepEqual(patched.body, expected);
  assert.deepEqual((await request('/api/me', { as: 'ada' })).body, expected);
});

test('PATCH /api/me only changes the signed-in user', async () => {
  const { request } = await makeApp();
  await request('/api/me', { as: 'grace' });
  await request('/api/me', { as: 'ada', method: 'PATCH', body: { name: 'Yeni' } });
  assert.equal((await request('/api/me', { as: 'grace' })).body.name, 'grace');
});

test('PATCH /api/me accepts 1 to 80 characters', async () => {
  const { request } = await makeApp();
  const patch = (body) => request('/api/me', { as: 'ada', method: 'PATCH', body });
  for (const body of [{}, [], { name: '   ' }, { name: 5 }, { name: 'a'.repeat(81) }]) {
    const res = await patch(body);
    assert.equal(res.status, 400);
    assert.equal(res.body.code, 'invalid_input');
  }
  assert.equal((await patch({ name: 'a'.repeat(80) })).status, 200);
});
