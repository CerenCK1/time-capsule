import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeApp } from './helpers.js';

const OPENS_AT = '2026-12-18T21:00:00.000Z';
const BEFORE = '2026-10-01T09:00:00.000Z';
const AFTER = '2026-12-19T12:00:00.000Z';

// ada and grace are in the class of capsule 1 (published) and capsule 2 (draft). zoe is in no class.
async function setup({ config } = {}) {
  let time = BEFORE;
  const enqueued = [];
  const app = await makeApp({
    config,
    now: () => new Date(time),
    queue: {
      llmReady: false,
      resume() {},
      enqueue(id) {
        assert.equal(app.db.inTransaction, false);
        assert.ok(app.db.prepare('SELECT 1 FROM analyses WHERE id = ?').get(id));
        enqueued.push(id);
      },
    },
  });
  app.db.exec(`
    INSERT INTO users (id, firebase_uid, name, role) VALUES
      (1, 'teacher', 'T', 'teacher'), (2, 'ada', 'Ada', 'student'), (3, 'grace', 'Grace', 'student');
    INSERT INTO classes (id, teacher_id, name, subject, level, join_code) VALUES (1, 1, '9-A', 'Coğrafya', '9. sınıf', 'A');
    INSERT INTO class_students (class_id, student_id) VALUES (1, 2), (1, 3);
    INSERT INTO capsules (id, class_id, title, question, outcome, opens_at, status) VALUES
      (1, 1, 'İklim', 'S', 'K', '${OPENS_AT}', 'published'), (2, 1, 'Taslak', 'S', 'K', '${OPENS_AT}', 'draft');
  `);
  return {
    ...app,
    enqueued,
    setTime: (value) => { time = value; },
    send: (as = 'ada', body = { text: 'Yanıt', confidence: 60 }, id = 1) =>
      app.request(`/api/capsules/${id}/responses`, { as, method: 'POST', body }),
    stateOf: async (as) => (await app.request('/api/capsules/1', { as })).body.state,
    rows: () => app.db.prepare('SELECT student_id, round, text, confidence, submitted_at FROM responses ORDER BY id').all(),
    analyses: () => app.db.prepare('SELECT id, capsule_id, student_id, status, attempt FROM analyses').all(),
  };
}

test('the server decides the round and the second response starts the analysis', async () => {
  const { send, setTime, rows, analyses, enqueued } = await setup();

  const first = await send('ada', { text: '  İlk ', confidence: 0, round: 2 });
  assert.equal(first.status, 201);
  assert.deepEqual(first.body, { round: 1, state: 'locked', analysisId: null });
  assert.deepEqual(analyses(), []);

  setTime(AFTER);
  const second = await send('ada', { text: 'İkinci', confidence: 100, round: 1 });
  assert.equal(second.status, 201);
  assert.deepEqual(second.body, { round: 2, state: 'analyzing', analysisId: 1 });

  assert.deepEqual(rows(), [
    { student_id: 2, round: 1, text: 'İlk', confidence: 0, submitted_at: BEFORE },
    { student_id: 2, round: 2, text: 'İkinci', confidence: 100, submitted_at: AFTER },
  ]);
  assert.deepEqual(analyses(), [{ id: 1, capsule_id: 1, student_id: 2, status: 'queued', attempt: 1 }]);
  assert.deepEqual(enqueued, [1]);
});

test('responses are refused with 409 when the state does not allow them', async () => {
  const { send, setTime, rows, db, enqueued } = await setup();
  const refused = async (as, code) => {
    const { status, body } = await send(as);
    assert.equal(status, 409);
    assert.equal(body.code, code);
  };
  await send('ada');
  await refused('ada', 'not_open'); // the first response sent twice
  setTime(AFTER);
  await refused('grace', 'missed');
  await send('ada');
  for (const status of ['queued', 'completed', 'failed']) {
    db.prepare('UPDATE analyses SET status = ?').run(status);
    await refused('ada', 'already_submitted');
  }
  assert.equal(rows().length, 2);
  assert.equal(enqueued.length, 1);
});

test('two simultaneous second responses save only one', async () => {
  const { send, setTime, rows, enqueued } = await setup();
  await send();
  setTime(AFTER);
  const results = await Promise.all([send(), send()]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  assert.equal(rows().length, 2);
  assert.equal(enqueued.length, 1);
});

test('the second response is not saved when its analysis cannot be created', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { send, setTime, db, rows, enqueued } = await setup();
  await send();
  setTime(AFTER);
  db.exec("CREATE TRIGGER fail BEFORE INSERT ON analyses BEGIN SELECT RAISE(ABORT, 'no'); END");
  assert.equal((await send()).status, 500);
  assert.equal(rows().length, 1);
  assert.deepEqual(enqueued, []);
});

test('one student finishing does not change another student', async () => {
  const { send, setTime, stateOf } = await setup();
  await send('ada');
  await send('grace');
  setTime(AFTER);
  await send('ada');
  assert.equal(await stateOf('ada'), 'analyzing');
  assert.equal(await stateOf('grace'), 'ready');
});

test('a capsule opened early in the demo dates the second response on the opening day', async () => {
  const { send, db, rows } = await setup();
  await send();
  db.exec('INSERT INTO demo_openings (capsule_id, student_id) VALUES (1, 2)');
  assert.equal((await send()).body.round, 2);
  assert.equal(rows()[1].submitted_at, OPENS_AT);
});

test('invalid input returns 400 and saves nothing', async () => {
  const { send, rows } = await setup();
  const ok = { text: 'Yanıt', confidence: 50 };
  const invalid = [
    {}, { ...ok, text: '  ' }, { ...ok, text: 5 }, { ...ok, text: 'a'.repeat(4001) }, { ...ok, text: 'a\0b' },
    { text: 'Yanıt' }, { ...ok, confidence: -1 }, { ...ok, confidence: 101 }, { ...ok, confidence: 50.5 }, { ...ok, confidence: '50' },
  ];
  for (const body of invalid) {
    const res = await send('ada', body);
    assert.equal(res.status, 400);
    assert.equal(res.body.code, 'invalid_input');
  }
  assert.deepEqual(rows(), []);
  assert.equal((await send('ada', { ...ok, text: 'ş'.repeat(4000) })).status, 201);
});

test('teachers and students of other classes cannot respond, drafts do not exist', async () => {
  const { send, rows } = await setup();
  assert.equal((await send('teacher')).status, 403);
  assert.equal((await send('zoe')).status, 403);
  assert.equal((await send('ada', undefined, 2)).status, 404);
  assert.deepEqual(rows(), []);
});

test('the thirty-first submission within an hour returns 429', async () => {
  const { send } = await setup();
  for (let i = 0; i < 30; i++) assert.notEqual((await send()).status, 429);
  const { status, body } = await send();
  assert.equal(status, 429);
  assert.equal(body.code, 'rate_limited');
  assert.equal((await send('grace')).status, 201);
});
