import test from 'node:test';
import assert from 'node:assert/strict';
import { seed } from '../src/db/seed.js';
import { makeApp } from './helpers.js';

const CLIMATE = 1; // open
const QUAKES = 2; // locked for the demo students
const PLANTS = 3; // no first response yet

async function setup(t, { demoMode = true } = {}) {
  const config = { demoMode, teacherUids: ['teacher'], demoStudentUids: ['ada', 'deniz'] };
  const { db, request } = await makeApp({
    config,
    queue: { llmReady: true, enqueue() {} },
    now: () => new Date('2026-12-19T13:00:00.000Z'),
  });
  t.after(() => db.close());
  seed(db, config);
  db.exec(`
    INSERT INTO users (firebase_uid, name, role) VALUES
      ('other', 'Başka Öğretmen', 'teacher'), ('guest', 'Konuk', 'student'), ('outsider', 'Yabancı', 'student');
    INSERT INTO class_students (class_id, student_id) SELECT 1, id FROM users WHERE firebase_uid = 'guest';
  `);
  const post = (path, as, body) => request(`/api/${path}`, { as, method: 'POST', body });
  return {
    db,
    request,
    id: (uid) => db.prepare('SELECT id FROM users WHERE firebase_uid = ?').pluck().get(uid),
    open: (as, body) => post('demo/open', as, body),
    reset: (as) => post('demo/reset', as),
    answer: (as, capsuleId) => post(`capsules/${capsuleId}/responses`, as, { text: 'Levhalar hareket eder.', confidence: 80 }),
    sample: (as, capsuleId) => request(`/api/demo/sample/${capsuleId}`, { as }),
    // Only the 9-A class: the other demo classes follow the same rules.
    states: async (as) => (await request('/api/capsules', { as })).body
      .filter(({ className }) => className === '9-A').map((capsule) => capsule.state),
  };
}

const assertError = ({ status, body }, expectedStatus, code) => {
  assert.equal(status, expectedStatus);
  assert.equal(body.code, code);
};

test('a student opens only their own locked capsule', async (t) => {
  const { db, id, open, answer, states } = await setup(t);
  assertError(await open('ada', { capsuleId: QUAKES, studentId: id('deniz') }), 403, 'forbidden');

  assert.deepEqual(await open('ada', { capsuleId: QUAKES }), { status: 200, body: { state: 'ready' } });
  assert.deepEqual(await states('ada'), ['ready', 'ready', 'active']);
  assert.deepEqual(await states('deniz'), ['ready', 'locked', 'active']);

  const second = await answer('ada', QUAKES);
  assert.equal(second.body.round, 2);
  const submittedAt = db.prepare('SELECT submitted_at FROM responses WHERE capsule_id = ? AND student_id = ? AND round = 2')
    .pluck().get(QUAKES, id('ada'));
  assert.equal(submittedAt, '2027-01-14T21:00:00.000Z');
});

test('only a locked capsule can be opened', async (t) => {
  const { db, open } = await setup(t);
  for (const capsuleId of [CLIMATE, PLANTS]) assertError(await open('ada', { capsuleId }), 409, 'not_locked');
  assert.equal(db.prepare('SELECT count(*) FROM demo_openings').pluck().get(), 0);

  assert.equal((await open('ada', { capsuleId: QUAKES })).status, 200);
  assertError(await open('ada', { capsuleId: QUAKES }), 409, 'not_locked');
});

test('a teacher opens a capsule for a student of their own class', async (t) => {
  const { id, open, states } = await setup(t);
  const body = { capsuleId: QUAKES, studentId: id('ada') };
  assertError(await open('other', body), 403, 'forbidden');
  assertError(await open('teacher', { capsuleId: QUAKES }), 400, 'invalid_input');
  assertError(await open('teacher', { capsuleId: QUAKES, studentId: id('outsider') }), 404, 'not_found');
  assert.deepEqual(await open('teacher', body), { status: 200, body: { state: 'ready' } });
  assert.deepEqual(await states('ada'), ['ready', 'ready', 'active']);
});

test('wrong capsules and bodies are refused', async (t) => {
  const { open } = await setup(t);
  for (const body of [{}, { capsuleId: '2' }, { capsuleId: QUAKES, studentId: 'x' }]) {
    assertError(await open('ada', body), 400, 'invalid_input');
  }
  assertError(await open('ada', { capsuleId: 999 }), 404, 'not_found');
  assertError(await open('outsider', { capsuleId: QUAKES }), 403, 'forbidden');
});

test('a demo student starts over without touching anyone else', async (t) => {
  const { db, id, open, reset, answer, states } = await setup(t);
  await open('ada', { capsuleId: QUAKES });
  for (const as of ['ada', 'deniz']) await answer(as, CLIMATE);
  assertError(await reset('ada'), 409, 'analysis_running');

  db.prepare("UPDATE analyses SET status = 'completed' WHERE student_id = ?").run(id('ada'));
  assert.deepEqual(await reset('ada'), { status: 200, body: { ok: true } }); // deniz is still being analyzed
  assert.deepEqual(await states('ada'), ['ready', 'locked', 'active']);
  assert.deepEqual(await states('deniz'), ['analyzing', 'locked', 'active']);
});

test('a student who is not a demo account keeps their work', async (t) => {
  const { db, id, reset, answer } = await setup(t);
  await answer('guest', PLANTS);
  assertError(await reset('guest'), 403, 'forbidden');
  assert.equal(db.prepare('SELECT count(*) FROM responses WHERE student_id = ?').pluck().get(id('guest')), 1);
});

test('a teacher takes back only their own review decisions', async (t) => {
  const { db, id, reset } = await setup(t);
  db.exec(`
    INSERT INTO classes (id, teacher_id, name, subject, level, join_code) VALUES (90, ${id('other')}, '9-B', 'Fen', '9', 'B');
    INSERT INTO capsules (id, class_id, title, question, outcome, opens_at, status) VALUES (90, 90, 'x', 'x', 'x', '2026-01-01', 'published');
  `);
  for (const [analysisId, capsuleId] of [[1, CLIMATE], [2, 90]]) {
    db.exec(`
      INSERT INTO analyses (id, capsule_id, student_id, status) VALUES (${analysisId}, ${capsuleId}, ${id('ada')}, 'completed');
      INSERT INTO scores (analysis_id, round, criterion, ai_score, reliability, teacher_score, teacher_note, reviewed_at)
        VALUES (${analysisId}, 2, 'neden_sonuc', 60, 'dusuk', 80, 'Not', 'x');
      INSERT INTO suggestions (analysis_id, kind, text, reason, status, decided_at)
        VALUES (${analysisId}, 'takip_sorusu', 'x', 'x', 'kabul', 'x');
    `);
  }
  const decisions = (analysisId) => [
    db.prepare('SELECT ai_score, teacher_score, teacher_note, reviewed_at FROM scores WHERE analysis_id = ?').raw().get(analysisId),
    db.prepare('SELECT status, decided_at FROM suggestions WHERE analysis_id = ?').raw().get(analysisId),
  ];

  db.exec("UPDATE analyses SET status = 'running' WHERE id = 1");
  assertError(await reset('teacher'), 409, 'analysis_running');
  assert.deepEqual(decisions(1)[0], [60, 80, 'Not', 'x']);

  db.exec("UPDATE analyses SET status = 'completed' WHERE id = 1");
  assert.deepEqual(await reset('teacher'), { status: 200, body: { ok: true } });
  assert.deepEqual(decisions(1), [[60, null, null, null], ['bekliyor', null]]);
  assert.deepEqual(decisions(2), [[60, 80, 'Not', 'x'], ['kabul', 'x']]);
});

test('demo endpoints do not exist outside demo mode', async (t) => {
  const { open, reset, sample } = await setup(t, { demoMode: false });
  assertError(await sample('ada', PLANTS), 404, 'not_found');
  assertError(await open('ada', { capsuleId: QUAKES }), 404, 'not_found');
  assertError(await reset('ada'), 404, 'not_found');
});

test('the ready-made answer follows the round and never shows the first response', async (t) => {
  const { db, open, sample, answer, request } = await setup(t);
  assertError(await sample('ada', QUAKES), 409, 'not_answerable');
  const first = await sample('ada', PLANTS);
  assert.equal(first.status, 200);

  await open('ada', { capsuleId: QUAKES });
  for (const { id, state } of (await request('/api/capsules', { as: 'ada' })).body) {
    const { status, body } = await sample('ada', id);
    if (state === 'locked') assert.equal(status, 409);
    else {
      assert.equal(status, 200);
      const saved = db.prepare('SELECT text FROM responses WHERE capsule_id = ? AND round = 1').pluck().all(id);
      assert.ok(body.text && Number.isInteger(body.confidence) && !saved.includes(body.text));
    }
  }

  await answer('ada', QUAKES);
  assertError(await sample('ada', QUAKES), 409, 'not_answerable');
  assertError(await sample('teacher', PLANTS), 403, 'forbidden');
  assertError(await sample('outsider', PLANTS), 403, 'forbidden');
  db.prepare("UPDATE capsules SET title = 'Başka' WHERE id = ?").run(PLANTS);
  assertError(await sample('ada', PLANTS), 404, 'not_found');
});
