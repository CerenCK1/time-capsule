import test from 'node:test';
import assert from 'node:assert/strict';
import { makeApp } from './helpers.js';

async function setup(t) {
  const { db, request } = await makeApp();
  t.after(() => db.close());
  db.exec(`
    INSERT INTO users (id, firebase_uid, name, role) VALUES
      (1,'teacher','T','teacher'), (2,'ada','Ada','student'), (3,'other','B','teacher'),
      (4,'efe','Efe','student'), (5,'ela','Ela','student');
    INSERT INTO classes (id,teacher_id,name,subject,level,join_code) VALUES (1,1,'9A','Fen','9','A');
    INSERT INTO class_students (class_id, student_id) VALUES (1,2), (1,4), (1,5);
    INSERT INTO capsules (id,class_id,title,question,outcome,opens_at,status) VALUES
      (1,1,'Isı','Buz neden erir?','Erime','2026-01-01','published'),
      (2,1,'Diğer','S','K','2026-01-01','published');
    INSERT INTO responses (capsule_id,student_id,round,text,confidence,submitted_at)
      VALUES (1,2,1,'Buz',30,'a'), (1,4,1,'Isı',70,'b'), (2,5,1,'Diğer',10,'b');
    INSERT INTO analyses (id,capsule_id,student_id,status) VALUES
      (1,1,2,'completed'), (2,1,4,'completed'), (3,1,5,'failed'), (4,2,2,'completed');
    INSERT INTO scores (analysis_id,round,criterion,ai_score,reliability,teacher_score) VALUES
      (1,1,'neden_sonuc',40,'normal',NULL), (1,2,'neden_sonuc',90,'normal',0),
      (2,1,'neden_sonuc',80,'dusuk',NULL), (2,2,'neden_sonuc',50,'normal',NULL),
      (3,2,'neden_sonuc',20,'normal',NULL), (4,2,'neden_sonuc',80,'normal',NULL);
    INSERT INTO concepts (analysis_id,name,first_status,second_status,misconception,second_quote,change) VALUES
      (1,'ısı','hatali','hatali','Isı karıştırılmış','Isı kaybolur','suruyor'),
      (2,'ısı','hatali','hatali','Isı karıştırılmış','Efe böyle söyledi','suruyor'),
      (1,'a','hatali','hatali','A','A','suruyor'),
      (1,'b','hatali','hatali','B','B','suruyor'),
      (1,'c','hatali','hatali','C','C','suruyor'),
      (2,'c','kismi','kismi',NULL,'C','suruyor'),
      (3,'c','hatali','hatali','C','C','suruyor'),
      (4,'c','hatali','hatali','C','C','suruyor');
    INSERT INTO suggestions (id,analysis_id,kind,text,reason) VALUES
      (1,1,'tekrar_etkinligi','Deney','Kavram karışmış'),
      (2,2,'takip_sorusu','Ada ne dedi?','Özel'),
      (3,3,'takip_sorusu','Başarısız','Özel'),
      (4,4,'takip_sorusu','Diğer','Özel');
  `);
  return { db, get: (as = 'teacher', id = 1) => request('/api/capsules/' + id + '/summary', { as }) };
}

test('summary counts participants, visible scores and top three persistent errors without names', async t => {
  const { db, get } = await setup(t);
  const { status, body } = await get();
  assert.equal(status, 200);
  assert.equal(body.studentCount, 3);
  assert.equal(body.completedCount, 2);
  assert.equal(body.participation, 67);
  assert.deepEqual(body.criteria, [{ criterion: 'neden_sonuc', first: 40, second: 25, struggling: 1 }]);
  assert.deepEqual(body.misconceptions.map(item => item.name), ['ısı', 'a', 'b']);
  assert.deepEqual(body.misconceptions[0], {
    name: 'ısı', text: 'Isı karıştırılmış', students: 2, quotes: ['Isı kaybolur'],
  });
  assert.deepEqual(body.suggestions, [
    { id: 1, kind: 'tekrar_etkinligi', text: 'Deney', reason: 'Kavram karışmış', status: 'bekliyor' },
  ]);
  assert.doesNotMatch(JSON.stringify(body), /Ada|Efe|Ela|studentId|analysisId|email/);
  db.exec("UPDATE scores SET reviewed_at = 'now' WHERE reliability = 'dusuk'");
  assert.equal((await get()).body.criteria[0].first, 60);
});

test('access is restricted to the teacher of the capsule', async t => {
  const { get } = await setup(t);
  assert.equal((await get('other')).status, 403);
  assert.equal((await get('ada')).status, 403);
  assert.equal((await get('teacher', 99)).status, 404);
});

test('empty class has zero participation and no report entries', async t => {
  const { db, get } = await setup(t);
  db.exec('DELETE FROM analyses; DELETE FROM class_students;');
  assert.deepEqual((await get()).body, {
    studentCount: 0, completedCount: 0, participation: 0, criteria: [], misconceptions: [], suggestions: [],
  });
});
