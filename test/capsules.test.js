import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeApp } from './helpers.js';

const SECRET = 'Ozon tabakası delindiği için';
const FIRST_AT = '2026-09-19T08:10:00.000Z';
const SECOND_AT = '2026-12-19T13:05:00.000Z';

// ada is in class 1, grace is only in class 2. Capsules 1-3 are published, 4 is a draft.
async function setup({ config } = {}) {
  const app = await makeApp({ config, now: () => new Date('2026-12-19T12:00:00.000Z') });
  app.db.exec(`
    INSERT INTO users (id, firebase_uid, name, role) VALUES
      (1, 'teacher', 'T', 'teacher'), (2, 'ada', 'Ada', 'student'), (3, 'grace', 'Grace', 'student');
    INSERT INTO classes (id, teacher_id, name, subject, level, join_code) VALUES
      (1, 1, '9-A', 'Coğrafya', '9. sınıf', 'A'), (2, 1, '9-B', 'Coğrafya', '9. sınıf', 'B');
    INSERT INTO class_students (class_id, student_id) VALUES (1, 2), (2, 3);
    INSERT INTO capsules (id, class_id, title, question, outcome, opens_at, status) VALUES
      (1, 1, 'Fotosentez', 'Bitkiler besinini nasıl üretir?', 'K', '2027-03-18T21:00:00.000Z', 'published'),
      (2, 1, 'İklim', 'Küresel ısınma neden oluşur?', 'K', '2026-12-18T21:00:00.000Z', 'published'),
      (3, 1, 'Depremler', 'Depremler neden olur?', 'K', '2027-01-14T21:00:00.000Z', 'published'),
      (4, 1, 'Taslak', 'S', 'K', '2027-01-14T21:00:00.000Z', 'draft'),
      (5, 2, 'Başka sınıf', 'S', 'K', '2027-01-14T21:00:00.000Z', 'published');
  `);
  const insert = app.db.prepare(
    'INSERT INTO responses (capsule_id, student_id, round, text, confidence, submitted_at) VALUES (?, ?, ?, ?, ?, ?)');
  const respond = (capsuleId, round, text = SECRET, studentId = 2) =>
    insert.run(capsuleId, studentId, round, text, 70, round === 1 ? FIRST_AT : SECOND_AT);
  const get = (path, as = 'ada') => app.request(`/api/capsules${path}`, { as });
  return { ...app, respond, get };
}

test('the list has only published capsules of the class, sorted by opening day', async () => {
  const { respond, get } = await setup();
  respond(2, 1);
  respond(3, 1);
  const { status, body } = await get('');
  assert.equal(status, 200);
  assert.deepEqual(body.map((c) => [c.id, c.state]), [[2, 'ready'], [3, 'locked'], [1, 'active']]);
  assert.deepEqual(body[0], {
    id: 2, title: 'İklim', className: '9-A', subject: 'Coğrafya', state: 'ready',
    opensAt: '2026-12-18T21:00:00.000Z', firstSubmittedAt: FIRST_AT, analysisId: null,
  });
});

test('the first response is never returned before the second one', async () => {
  const { db, respond, get } = await setup();
  respond(2, 1); // ready
  respond(3, 1); // locked
  db.exec('INSERT INTO demo_openings (capsule_id, student_id) VALUES (3, 2)');
  for (const path of ['', '/2', '/3']) {
    const { status, body } = await get(path);
    assert.equal(status, 200);
    assert.ok(!JSON.stringify(body).includes(SECRET), path);
  }
  assert.deepEqual((await get('/2')).body, {
    id: 2, title: 'İklim', className: '9-A', subject: 'Coğrafya', state: 'ready',
    opensAt: '2026-12-18T21:00:00.000Z', firstSubmittedAt: FIRST_AT, analysisId: null,
    question: 'Küresel ısınma neden oluşur?', responses: [],
  });

  respond(2, 2, 'Sera gazları ısıyı tutar');
  const { body } = await get('/2');
  assert.equal(body.state, 'analyzing');
  assert.deepEqual(body.responses, [
    { round: 1, text: SECRET, confidence: 70, submittedAt: FIRST_AT },
    { round: 2, text: 'Sera gazları ısıyı tutar', confidence: 70, submittedAt: SECOND_AT },
  ]);
  assert.ok(!JSON.stringify((await get('')).body).includes(SECRET));
});

test('one student finishing does not change another student', async () => {
  const { db, respond, get } = await setup();
  db.exec('INSERT INTO class_students (class_id, student_id) VALUES (1, 3)');
  respond(2, 1);
  respond(2, 2);
  respond(2, 1, 'Grace yanıtı', 3);
  db.exec("INSERT INTO analyses (id, capsule_id, student_id, status) VALUES (12, 2, 2, 'completed')");

  const ada = (await get('/2')).body;
  assert.equal(ada.state, 'completed');
  assert.equal(ada.analysisId, 12);
  const grace = (await get('/2', 'grace')).body;
  assert.equal(grace.state, 'ready');
  assert.equal(grace.analysisId, null);
  assert.deepEqual(grace.responses, []);
});

test('a demo opening works for that student only, and only in demo mode', async () => {
  for (const [demoMode, expected] of [[true, 'ready'], [false, 'locked']]) {
    const { db, respond, get } = await setup({ config: { demoMode } });
    db.exec('INSERT INTO class_students (class_id, student_id) VALUES (1, 3)');
    db.exec('INSERT INTO demo_openings (capsule_id, student_id) VALUES (3, 2)');
    respond(3, 1);
    respond(3, 1, 'x', 3);
    assert.equal((await get('/3')).body.state, expected);
    assert.equal((await get('/3', 'grace')).body.state, 'locked');
  }
});

test('another class returns 403, drafts and unknown capsules return 404', async () => {
  const { get } = await setup();
  for (const [path, status, code] of [['/5', 403, 'forbidden'], ['/4', 404, 'not_found'], ['/99', 404, 'not_found'], ['/abc', 404, 'not_found']]) {
    const res = await get(path);
    assert.equal(res.status, status, path);
    assert.equal(res.body.code, code);
  }
});
