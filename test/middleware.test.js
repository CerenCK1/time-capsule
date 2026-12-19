import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../src/config.js';
import { requireRole } from '../src/middleware/auth.js';
import { createLimits } from '../src/middleware/rateLimit.js';

// Runs a synchronous middleware and returns the error it passes to next().
function run(middleware, user) {
  let result;
  middleware({ user }, {}, (err) => { result = err; });
  return result;
}

test('requireRole only lets the given role through', () => {
  assert.equal(run(requireRole('teacher'), { role: 'teacher' }), undefined);
  assert.equal(run(requireRole('teacher'), { role: 'student' }).status, 403);
});

test('limits count each user separately and expire', () => {
  let time = new Date('2026-12-19T10:00:00Z');
  const { join } = createLimits({ now: () => time });
  for (let i = 0; i < 10; i++) assert.equal(run(join, { id: 1 }), undefined);
  assert.equal(run(join, { id: 1 }).code, 'rate_limited');
  assert.equal(run(join, { id: 2 }), undefined);
  time = new Date('2026-12-19T10:01:00Z');
  assert.equal(run(join, { id: 1 }), undefined);
});

test('loadConfig applies defaults, parses lists and rejects a bad port', () => {
  const config = loadConfig({ PORT: '', GEMINI_API_KEY: ' ', TEACHER_UIDS: 'a, b,' });
  assert.equal(config.port, 3000);
  assert.equal(config.dbPath, 'data/app.db');
  assert.equal(config.geminiApiKey, null);
  assert.equal(config.demoMode, false);
  assert.deepEqual(config.teacherUids, ['a', 'b']);
  assert.throws(() => loadConfig({ PORT: 'abc' }), /Invalid PORT/);
});
