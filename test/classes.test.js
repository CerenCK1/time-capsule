import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeApp } from './helpers.js';

const CLASS = { id: 1, name: '9-A', subject: 'Coğrafya', level: '9. sınıf', term: '2026-2027 Güz' };

async function setup(options) {
  const app = await makeApp(options);
  app.db.exec(`
    INSERT INTO users (id, firebase_uid, name, role) VALUES (1, 'teacher', 'T', 'teacher'), (2, 'other', 'O', 'teacher');
    INSERT INTO classes (id, teacher_id, name, subject, level, term, join_code) VALUES
      (1, 1, '9-A', 'Coğrafya', '9. sınıf', '2026-2027 Güz', 'IKLIM9'),
      (2, 2, '10-B', 'Biyoloji', '10. sınıf', NULL, 'BITKI10');
  `);
  const join = (as, code) => app.request('/api/classes/join', { as, method: 'POST', body: { code } });
  const list = (as) => app.request('/api/classes', { as });
  return { ...app, join, list };
}

test('a student joins with the code and never sees the code or the count', async () => {
  const { join, list } = await setup();
  assert.deepEqual((await list('ada')).body, []);

  const joined = await join('ada', 'IKLIM9');
  assert.equal(joined.status, 200);
  assert.deepEqual(joined.body, CLASS);
  assert.deepEqual((await list('ada')).body, [CLASS]);
  assert.deepEqual((await list('grace')).body, []);
});

test('a teacher sees only their own classes, with the code and the count', async () => {
  const { join, list } = await setup();
  await join('ada', 'IKLIM9');
  await join('grace', 'IKLIM9');
  assert.deepEqual((await list('teacher')).body, [{ ...CLASS, joinCode: 'IKLIM9', studentCount: 2 }]);
});

test('joining twice is not an error and adds one membership', async () => {
  const { join, db } = await setup();
  await join('ada', 'IKLIM9');
  assert.equal((await join('ada', 'IKLIM9')).status, 200);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM class_students').get().n, 1);
});

test('the code ignores case, spaces and the Turkish dotted capital', async () => {
  const { join } = await setup();
  for (const code of [' iklim9 ', 'İKLİM9', 'ıklım9']) assert.equal((await join('ada', code)).status, 200);
});

test('a wrong code returns 404 and a missing code returns 400', async () => {
  const { join } = await setup();
  const wrong = await join('ada', 'YOK');
  assert.equal(wrong.status, 404);
  assert.equal(wrong.body.code, 'not_found');
  for (const code of [undefined, ' ', 5]) assert.equal((await join('ada', code)).status, 400);
});

test('a teacher cannot join a class', async () => {
  const { join, db } = await setup();
  const { status, body } = await join('teacher', 'BITKI10');
  assert.equal(status, 403);
  assert.equal(body.code, 'forbidden');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM class_students').get().n, 0);
});

test('the eleventh attempt within a minute returns 429', async () => {
  let time = new Date('2026-12-19T10:00:00Z');
  const { join } = await setup({ now: () => time });
  for (let i = 0; i < 10; i++) assert.equal((await join('ada', 'YOK')).status, 404);
  assert.equal((await join('ada', 'IKLIM9')).status, 429);
  assert.equal((await join('grace', 'IKLIM9')).status, 200);
  time = new Date('2026-12-19T10:01:00Z');
  assert.equal((await join('ada', 'IKLIM9')).status, 200);
});
