import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeApp } from './helpers.js';

const FORM = {
  classId: 1,
  title: 'Su Döngüsü',
  question: 'Yağmur nasıl oluşur?',
  outcome: 'Su döngüsünü açıklayabilme',
  keyConcepts: ['buharlaşma', 'yoğuşma'],
  opensOn: '2027-02-10',
};

// Class 1 belongs to teacher and has ada, çınar and zoe. Class 2 belongs to other.
async function setup() {
  const app = await makeApp({ now: () => new Date('2026-12-19T12:00:00.000Z') });
  app.db.exec(`
    INSERT INTO users (id, firebase_uid, name, role) VALUES
      (1, 'teacher', 'T', 'teacher'), (2, 'other', 'O', 'teacher'),
      (3, 'zoe', 'Zoe', 'student'), (4, 'cinar', 'Çınar', 'student'), (5, 'ada', 'Ada', 'student');
    INSERT INTO classes (id, teacher_id, name, subject, level, join_code) VALUES
      (1, 1, '9-A', 'Coğrafya', '9. sınıf', 'A'), (2, 2, '9-B', 'Tarih', '9. sınıf', 'B');
    INSERT INTO class_students (class_id, student_id) VALUES (1, 3), (1, 4), (1, 5);
    INSERT INTO capsules (id, class_id, title, question, outcome, key_concepts, opens_at, status) VALUES
      (1, 1, 'İklim', 'Soru?', 'Kazanım', '["atmosfer"]', '2026-12-18T21:00:00.000Z', 'published'),
      (2, 2, 'Başka', 'Soru?', 'Kazanım', '[]', '2027-01-14T21:00:00.000Z', 'draft');
    INSERT INTO responses (capsule_id, student_id, round, text, confidence, submitted_at) VALUES
      (1, 5, 1, 'ilk', 40, '2026-10-01T09:00:00.000Z'), (1, 5, 2, 'ikinci', 80, '2026-12-19T09:00:00.000Z'),
      (1, 4, 1, 'ilk', 50, '2026-10-01T09:00:00.000Z');
    INSERT INTO analyses (id, capsule_id, student_id, status) VALUES (12, 1, 5, 'completed');
    INSERT INTO scores (analysis_id, round, criterion, ai_score, reliability) VALUES
      (12, 1, 'neden_sonuc', 20, 'normal'), (12, 2, 'neden_sonuc', 80, 'normal'),
      (12, 1, 'terim_kullanimi', 20, 'normal'), (12, 2, 'terim_kullanimi', 60, 'dusuk');
  `);
  const call = (method) => (path, body, as = 'teacher') => app.request(`/api/capsules${path}`, { as, method, body });
  return { ...app, get: (path, as = 'teacher') => call('GET')(path, undefined, as), post: call('POST'), patch: call('PATCH') };
}

const COUNTS = { students: 3, first: 2, second: 1, completed: 1, needsReview: 1 };

test('the teacher sees only their own capsules, with counts', async () => {
  const { get } = await setup();
  const summary = {
    id: 1, title: 'İklim', className: '9-A', subject: 'Coğrafya', status: 'published',
    opensAt: '2026-12-18T21:00:00.000Z', counts: COUNTS,
  };
  assert.deepEqual((await get('')).body, [summary]);
  assert.deepEqual((await get('/1')).body, {
    ...summary, classId: 1, question: 'Soru?', outcome: 'Kazanım', keyConcepts: ['atmosfer'], opensOn: '2026-12-19',
  });
});

test('reviewed scores no longer need a review', async () => {
  const { db, get } = await setup();
  db.exec("UPDATE scores SET reviewed_at = '2026-12-19T10:00:00.000Z' WHERE reliability = 'dusuk'");
  assert.equal((await get('/1')).body.counts.needsReview, 0);
  assert.equal((await get('/1/students')).body[0].needsReview, 0);
});

test('a draft can be created, changed and published, then nothing changes', async () => {
  const { get, post, patch } = await setup();
  const created = await post('', { ...FORM, title: '  Su Döngüsü ', keyConcepts: ['buharlaşma', ' buharlaşma', 'yoğuşma'], status: 'published' });
  assert.equal(created.status, 201);
  const { id } = created.body;
  assert.deepEqual(created.body, {
    ...FORM, id, className: '9-A', subject: 'Coğrafya', status: 'draft', opensAt: '2027-02-09T21:00:00.000Z',
    counts: { students: 3, first: 0, second: 0, completed: 0, needsReview: 0 },
  });
  assert.equal((await get(`/${id}`, 'ada')).status, 404);
  assert.equal((await get('', 'ada')).body.length, 1);

  const changed = await patch(`/${id}`, { title: 'Yağış', opensOn: '2027-03-01' });
  assert.deepEqual(changed.body, { ...created.body, title: 'Yağış', opensOn: '2027-03-01', opensAt: '2027-02-28T21:00:00.000Z' });

  const published = await post(`/${id}/publish`);
  assert.equal(published.status, 200);
  assert.deepEqual(published.body, { ...changed.body, status: 'published' });
  assert.equal((await get(`/${id}`, 'ada')).body.state, 'active');

  for (const res of [await patch(`/${id}`, { title: 'X' }), await post(`/${id}/publish`)]) {
    assert.equal(res.status, 409);
    assert.equal(res.body.code, 'not_draft');
  }
  assert.deepEqual((await get(`/${id}`)).body, published.body);
});

test('a capsule cannot be published on or after its opening day', async () => {
  const { post } = await setup();
  for (const [opensOn, status] of [['2026-12-18', 400], ['2026-12-19', 400], ['2026-12-20', 200]]) {
    const { body } = await post('', { ...FORM, opensOn });
    assert.equal((await post(`/${body.id}/publish`)).status, status, opensOn);
  }
});

test('invalid forms return 400 and save nothing', async () => {
  const { db, post, patch } = await setup();
  const { id } = (await post('', FORM)).body;
  const before = db.prepare('SELECT * FROM capsules').all();
  const invalid = [
    { title: ' ' }, { title: 'a'.repeat(121) }, { question: 5 }, { question: 'a'.repeat(1001) }, { outcome: '' },
    { keyConcepts: 'atmosfer' }, { keyConcepts: [''] }, { keyConcepts: Array(11).fill('a') },
    { opensOn: '2027-02-30' }, { opensOn: null }, { classId: '1' },
  ];
  for (const fields of invalid) {
    for (const res of [await post('', { ...FORM, ...fields }), await patch(`/${id}`, fields)]) {
      assert.equal(res.status, 400, JSON.stringify(fields));
      assert.equal(res.body.code, 'invalid_input');
    }
  }
  for (const key of Object.keys(FORM)) {
    assert.equal((await post('', { ...FORM, [key]: undefined })).status, 400, key);
  }
  assert.deepEqual(db.prepare('SELECT * FROM capsules').all(), before);
});

test('teachers cannot reach the classes and capsules of other teachers', async () => {
  const { db, get, post, patch } = await setup();
  const { id } = (await post('', FORM)).body;
  const before = db.prepare('SELECT * FROM capsules').all();
  const refused = [
    await get('/2'), await get('/2/students'), await patch('/2', { title: 'X' }), await post('/2/publish'),
    await post('', { ...FORM, classId: 2 }), await patch(`/${id}`, { classId: 2 }),
  ];
  for (const { status, body } of refused) {
    assert.equal(status, 403);
    assert.equal(body.code, 'forbidden');
  }
  assert.equal((await post('', { ...FORM, classId: 99 })).status, 404);
  assert.equal((await get('/99/students')).status, 404);
  assert.deepEqual(db.prepare('SELECT * FROM capsules').all(), before);
});

test('students cannot create, change, publish or list students', async () => {
  const { get, post, patch } = await setup();
  for (const res of [await post('', FORM, 'ada'), await patch('/1', { title: 'X' }, 'ada'), await post('/1/publish', undefined, 'ada'), await get('/1/students', 'ada')]) {
    assert.equal(res.status, 403);
  }
});

test('the student list has states, responses and results in Turkish order', async () => {
  const { get } = await setup();
  const { status, body } = await get('/1/students');
  assert.equal(status, 200);
  const first = { round: 1, text: 'ilk', submittedAt: '2026-10-01T09:00:00.000Z' };
  assert.deepEqual(body, [
    {
      student: { id: 5, name: 'Ada' }, state: 'completed',
      responses: [{ ...first, confidence: 40 }, { round: 2, text: 'ikinci', confidence: 80, submittedAt: '2026-12-19T09:00:00.000Z' }],
      analysisId: 12, result: 'gelisti', needsReview: 1,
    },
    { student: { id: 4, name: 'Çınar' }, state: 'ready', responses: [{ ...first, confidence: 50 }], analysisId: null, result: null, needsReview: 0 },
    { student: { id: 3, name: 'Zoe' }, state: 'missed', responses: [], analysisId: null, result: null, needsReview: 0 },
  ]);
});
