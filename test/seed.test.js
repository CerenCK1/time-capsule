import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demoCapsules } from '../src/db/demoData.js';
import { resetDemoStudent, seed } from '../src/db/seed.js';
import { makeApp } from './helpers.js';

const UIDS = { teacherUids: ['teacher'], demoStudentUids: ['jury1', 'jury2'] };
const TABLES = ['users', 'classes', 'class_students', 'capsules', 'responses', 'analyses', 'demo_openings'];

async function setup(queue) {
  const app = await makeApp({ config: UIDS, queue, now: () => new Date('2026-12-19T16:00:00.000Z') });
  const { db, request } = app;
  return {
    ...app,
    dump: () => TABLES.map((table) => db.prepare(`SELECT * FROM ${table}`).all()),
    states: async (as) => (await request('/api/capsules', { as })).body.map((c) => [c.title, c.state]),
    send: (as, id) => request(`/api/capsules/${id}/responses`, { as, method: 'POST', body: { text: 'Yanıt', confidence: 50 } }),
    userId: (uid) => db.prepare('SELECT id FROM users WHERE firebase_uid = ?').pluck().get(uid),
  };
}

const INITIAL = [['İklim Değişikliği', 'ready'], ['Depremler', 'locked'], ['Fotosentez', 'active']];

test('each jury student starts with a ready, a locked and an active capsule', async () => {
  const { db, config, states } = await setup();
  seed(db, config);
  assert.deepEqual(await states('jury1'), INITIAL);
  assert.deepEqual(await states('jury2'), INITIAL);
});

test('seeding again adds nothing and keeps the progress made in between', async () => {
  // Keep the analysis queued while we verify that reseeding preserves progress.
  const { db, config, dump, send, states } = await setup({ llmReady: true, enqueue() {} });
  seed(db, config);
  const initial = dump();
  seed(db, config);
  assert.deepEqual(dump(), initial);

  assert.equal((await send('jury1', 1)).body.round, 2);
  const progressed = dump();
  seed(db, config);
  assert.deepEqual(dump(), progressed);
  assert.deepEqual((await states('jury1'))[0], ['İklim Değişikliği', 'analyzing']);
});

test('accounts that signed in before the seed keep their name, and the teacher gets the role', async () => {
  const { db, config, request } = await setup();
  assert.equal((await request('/api/me', { as: 'teacher' })).body.role, 'student');
  await request('/api/me', { as: 'jury1' });
  seed(db, config);

  const teacher = (await request('/api/me', { as: 'teacher' })).body;
  assert.deepEqual([teacher.name, teacher.role], ['teacher', 'teacher']);
  const jury = (await request('/api/me', { as: 'jury1' })).body;
  assert.deepEqual([jury.name, jury.role], ['jury1', 'student']);
  const [cls] = (await request('/api/classes', { as: 'teacher' })).body;
  assert.deepEqual([cls.name, cls.joinCode, cls.studentCount], ['9-A', 'IKLIM9', 8]);
});

test('the six fictional students have both responses and no made-up report', async () => {
  const { db, config } = await setup();
  seed(db, config);
  const rows = db.prepare(`
    SELECT u.name, r.round, r.text, r.confidence FROM responses r JOIN users u ON u.id = r.student_id
    WHERE u.firebase_uid IS NULL ORDER BY u.id, r.round
  `).all();
  assert.deepEqual(rows, demoCapsules[0].students.flatMap(({ name, first, second }) => [
    { name, round: 1, text: first[0], confidence: first[1] },
    { name, round: 2, text: second[0], confidence: second[1] },
  ]));
  assert.equal(rows.length, 12);
  for (const table of ['analyses', 'scores']) assert.equal(db.prepare(`SELECT COUNT(*) FROM ${table}`).pluck().get(), 0);
});

test('resetDemoStudent restores one student and leaves the others alone', async () => {
  const { db, config, send, states, userId } = await setup();
  seed(db, config);
  for (const as of ['jury1', 'jury2']) {
    await send(as, 1);
    await send(as, 3);
  }
  db.prepare('INSERT INTO demo_openings (capsule_id, student_id) VALUES (2, ?)').run(userId('jury1'));
  db.prepare(`INSERT INTO suggestions (analysis_id, kind, text, reason)
    SELECT id, 'takip_sorusu', 'S', 'N' FROM analyses`).run();
  const other = await states('jury2');

  resetDemoStudent(db, userId('jury1'), config);
  assert.deepEqual(await states('jury1'), INITIAL);
  assert.deepEqual(await states('jury2'), other);
  assert.equal(db.prepare('SELECT COUNT(*) FROM suggestions').pluck().get(), 1);
});

test('resetDemoStudent refuses accounts that are not demo students', async () => {
  const { db, config, request, dump, userId } = await setup();
  seed(db, config);
  await request('/api/classes/join', { as: 'ada', method: 'POST', body: { code: 'IKLIM9' } });
  const before = dump();
  for (const uid of ['ada', 'teacher']) {
    assert.throws(() => resetDemoStudent(db, userId(uid), config), { status: 403 });
  }
  assert.deepEqual(dump(), before);
});

test('the seed needs separate teacher and student UIDs', async () => {
  const { db, config } = await setup();
  assert.throws(() => seed(db, { ...config, teacherUids: [] }), /TEACHER_UIDS/);
  assert.throws(() => seed(db, { ...config, demoStudentUids: [] }), /DEMO_STUDENT_UIDS/);
  assert.throws(() => seed(db, { ...config, demoStudentUids: ['teacher'] }), /both/);
});
