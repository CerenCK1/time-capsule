import test from 'node:test';
import assert from 'node:assert/strict';
import { makeApp } from './helpers.js';

const time = '2026-12-19T15:20:00.000Z';

async function setup(t) {
  const { db, request } = await makeApp({ now: () => new Date(time) });
  t.after(() => db.close());
  db.exec(`
    INSERT INTO users (id, firebase_uid, name, role) VALUES
      (1,'teacher','T','teacher'), (2,'ada','Ada','student'), (3,'other','B','teacher');
    INSERT INTO classes (id,teacher_id,name,subject,level,join_code) VALUES (1,1,'9A','Fen','9','A');
    INSERT INTO class_students (class_id, student_id) VALUES (1,2);
    INSERT INTO capsules (id,class_id,title,question,outcome,opens_at,status)
      VALUES (1,1,'Isı','Buz neden erir?','Erime','2026-01-01','published');
    INSERT INTO responses (capsule_id,student_id,round,text,confidence,submitted_at)
      VALUES (1,2,1,'Buz erir.',30,'a'), (1,2,2,'Isı alır.',70,'b');
    INSERT INTO analyses (id,capsule_id,student_id,status) VALUES (12,1,2,'completed');
    INSERT INTO scores (id,analysis_id,round,criterion,ai_score,reliability,quote,rationale) VALUES
      (40,12,1,'neden_sonuc',20,'normal','Buz','İlk'),
      (41,12,2,'neden_sonuc',60,'dusuk','Isı','Gerekçe'),
      (42,12,2,'terim_kullanimi',NULL,'dusuk',NULL,'Konu dışı');
    INSERT INTO suggestions (id, analysis_id, kind, text, reason)
      VALUES (4,12,'takip_sorusu','Isı nedir?','Eksik');
  `);
  return {
    db,
    list: (as = 'teacher') => request('/api/reviews', { as }),
    patch: (path, body, as = 'teacher') => request('/api/' + path, { as, method: 'PATCH', body }),
    report: async () => (await request('/api/analyses/12', { as: 'ada' })).body,
  };
}

test('pending scores belong to the teacher and approval updates the student report', async t => {
  const { list, report, patch } = await setup(t);
  const { status, body } = await list();
  assert.equal(status, 200);
  assert.equal(body.length, 2);
  assert.deepEqual(body[0], {
    scoreId: 41, analysisId: 12, capsule: { id: 1, title: 'Isı' }, student: { id: 2, name: 'Ada' },
    round: 2, criterion: 'neden_sonuc', aiValue: 60, quote: 'Isı', rationale: 'Gerekçe',
  });
  assert.equal(body[1].aiValue, null);
  assert.equal(body[1].quote, null);
  assert.equal((await report()).result, 'inceleniyor');
  assert.deepEqual(await patch('scores/41', { note: ' Yeterli ' }), {
    status: 200, body: { scoreId: 41, teacherValue: null, note: 'Yeterli', reviewedAt: time },
  });
  const approved = await report();
  assert.equal(approved.scores[0].second.value, 60);
  assert.equal(approved.result, 'gelisti');
  assert.doesNotMatch(JSON.stringify(approved), /Yeterli/);
  assert.equal((await patch('scores/42', {})).status, 200);
  assert.deepEqual((await report()).scores[1].second, { state: 'unscored', value: null, quote: null });
  assert.deepEqual((await list()).body, []);
});

test('corrections include zero and preserve the original AI score', async t => {
  const { patch, db, report } = await setup(t);
  for (const score of [100, 0]) {
    const result = await patch('scores/41', { score, note: 'Düzeltildi' });
    assert.equal(result.status, 200);
    assert.equal(result.body.teacherValue, score);
    assert.equal((await report()).scores[0].second.value, score);
  }
  assert.equal((await report()).result, 'geriledi');
  assert.equal(db.prepare('SELECT ai_score FROM scores WHERE id = 41').pluck().get(), 60);
});

test('other teachers and students cannot change scores or suggestions', async t => {
  const { list, patch, db } = await setup(t);
  assert.equal((await list('ada')).status, 403);
  assert.deepEqual((await list('other')).body, []);
  for (const user of ['ada', 'other']) {
    assert.equal((await patch('scores/41', { score: 90 }, user)).status, 403);
    assert.equal((await patch('suggestions/4', { status: 'ret' }, user)).status, 403);
  }
  assert.equal((await list()).body.length, 2);
  assert.equal(db.prepare('SELECT status FROM suggestions').pluck().get(), 'bekliyor');
});

test('only valid updates on completed analyses are accepted', async t => {
  const { list, patch, db } = await setup(t);
  for (const score of [-1, 101, 1.2, '50', null]) {
    assert.equal((await patch('scores/41', { score })).status, 400);
  }
  assert.equal((await patch('scores/41', { note: 2 })).status, 400);
  assert.equal((await patch('scores/41', { studentId: 1 })).status, 400);
  assert.equal((await patch('scores/99', {})).status, 404);
  assert.equal((await patch('suggestions/4', { status: 'bekliyor' })).status, 400);
  assert.equal((await list()).body.length, 2);
  db.exec("UPDATE analyses SET status = 'running'");
  assert.deepEqual((await list()).body, []);
  assert.equal((await patch('scores/41', {})).status, 404);
  assert.equal((await patch('suggestions/4', { status: 'ret' })).status, 404);
});

test('the owning teacher can accept or decline a suggestion', async t => {
  const { patch, db } = await setup(t);
  for (const status of ['kabul', 'ret']) {
    assert.deepEqual(await patch('suggestions/4', { status }), { status: 200, body: { id: 4, status } });
    assert.deepEqual(db.prepare('SELECT status, decided_at FROM suggestions').get(), { status, decided_at: time });
  }
});
