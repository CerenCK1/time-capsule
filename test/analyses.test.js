import test from 'node:test';
import assert from 'node:assert/strict';
import { makeApp } from './helpers.js';

async function setup(t) {
  const jobs = [];
  const { db, request } = await makeApp({
    queue: {
      enqueue(id) {
        jobs.push(db.prepare('SELECT id, status, attempt, error, finished_at FROM analyses WHERE id = ?').get(id));
      },
    },
  });
  t.after(() => db.close());
  db.exec(`
    INSERT INTO users (id, firebase_uid, name, role) VALUES
      (1, 'teacher', 'T', 'teacher'), (2, 'ada', 'Ada', 'student'),
      (3, 'peer', 'Can', 'student'), (4, 'other', 'B', 'teacher');
    INSERT INTO classes (id, teacher_id, name, subject, level, join_code)
      VALUES (1, 1, '9A', 'Fen', '9', 'ABC');
    INSERT INTO class_students (class_id, student_id) VALUES (1, 2), (1, 3);
    INSERT INTO capsules (id, class_id, title, question, outcome, opens_at, status)
      VALUES (1, 1, 'Isı', 'Buz neden erir?', 'Erime', '2026-01-01', 'published');
    INSERT INTO responses (capsule_id, student_id, round, text, confidence, submitted_at) VALUES
      (1, 2, 1, 'Buz erir.', 40, 'a'), (1, 2, 2, 'Buz ISI alır.', 85, 'b'),
      (1, 3, 1, 'Başka yanıt', 90, 'c');
    INSERT INTO analyses (id, capsule_id, student_id, status, feedback, attempt)
      VALUES (12, 1, 2, 'completed', 'Isıyı açıkladın.', 2);
    INSERT INTO analysis_steps (analysis_id, attempt, seq, tool, label, status, detail, started_at) VALUES
      (12, 1, 1, 'old', 'Eski', 'error', NULL, 'a'),
      (12, 2, 2, 'verify_score', 'Doğrulanıyor', 'ok', '{"score":91}', 'b'),
      (12, 2, 1, 'get_capsule', 'Okunuyor', 'ok', NULL, 'a');
    INSERT INTO scores (id, analysis_id, round, criterion, ai_score, reliability, quote, rationale) VALUES
      (1, 12, 1, 'neden_sonuc', 20, 'normal', 'buz', 'Gerekçe'),
      (2, 12, 2, 'neden_sonuc', 80, 'normal', 'ısı', 'Gerekçe'),
      (3, 12, 1, 'terim_kullanimi', 10, 'normal', 'erir', 'Gerekçe'),
      (4, 12, 2, 'terim_kullanimi', 91, 'dusuk', 'ısı alır', 'Özel not');
    INSERT INTO concepts (analysis_id, name, second_status, second_quote, change)
      VALUES (12, 'ısı', 'dogru', 'ısı', 'yeni');
    INSERT INTO suggestions (analysis_id, kind, text, reason)
      VALUES (12, 'takip_sorusu', 'Peki su?', 'Öğretmene özel');
  `);
  return {
    db, jobs,
    get: (as = 'ada', id = 12) => request('/api/analyses/' + id, { as }),
    retry: (as = 'ada') => request('/api/analyses/12/retry', { as, method: 'POST' }),
  };
}

test('student sees only visible evidence, paired averages and current steps', async t => {
  const { get, db } = await setup(t);
  const { status, body } = await get();
  assert.equal(status, 200);
  assert.deepEqual(body.capsule, { id: 1, title: 'Isı', question: 'Buz neden erir?' });
  assert.deepEqual(body.steps, [
    { seq: 1, label: 'Okunuyor', status: 'ok' },
    { seq: 2, label: 'Doğrulanıyor', status: 'ok' },
  ]);
  assert.deepEqual(body.responses, [
    { round: 1, text: 'Buz erir.', confidence: 40, submittedAt: 'a' },
    { round: 2, text: 'Buz ISI alır.', confidence: 85, submittedAt: 'b' },
  ]);
  const quote = { text: 'ISI', start: 4, end: 7 };
  assert.deepEqual(body.scores[0].second, { state: 'visible', value: 80, quote });
  assert.deepEqual(body.scores[1].second, { state: 'in_review', value: null, quote: null });
  assert.deepEqual(body.concepts, [{ name: 'ısı', first: null, second: { status: 'dogru', quote }, change: 'yeni' }]);
  assert.equal(body.result, 'gelisti');
  assert.equal(body.feedback, 'Isıyı açıkladın.');
  assert.deepEqual(body.proficiency, { first: 20, second: 80 });
  assert.doesNotMatch(JSON.stringify(body), /91|student|suggestion|aiValue|rationale|teacherValue|Özel not|verify_score/);

  db.exec("UPDATE scores SET reviewed_at = 'now' WHERE id = 4");
  const approved = (await get()).body;
  assert.equal(approved.scores[1].second.value, 91);
  assert.deepEqual(approved.proficiency, { first: 15, second: 85.5 });
  db.exec("UPDATE scores SET teacher_score = 0, teacher_note = 'Özel not' WHERE id = 4");
  const corrected = (await get()).body;
  assert.equal(corrected.scores[1].second.value, 0);
  assert.doesNotMatch(JSON.stringify(corrected), /91|Özel not/);
});

test('own teacher sees pending evidence and additional review fields', async t => {
  const { get } = await setup(t);
  const { status, body } = await get('teacher');
  assert.equal(status, 200);
  assert.deepEqual(body.student, { id: 2, name: 'Ada' });
  assert.deepEqual(body.steps[1].detail, { score: 91 });
  assert.equal(body.steps[1].tool, 'verify_score');
  assert.equal(body.steps[0].detail, null);
  assert.deepEqual(body.scores[1].second, {
    state: 'in_review', value: 91, quote: { text: 'ISI alır', start: 4, end: 12 },
    scoreId: 4, aiValue: 91, teacherValue: null, reliability: 'dusuk', rationale: 'Özel not', note: null,
  });
  assert.deepEqual(body.proficiency, { first: 20, second: 80 });
  assert.deepEqual(body.suggestion, {
    id: 1, kind: 'takip_sorusu', text: 'Peki su?', reason: 'Öğretmene özel', status: 'bekliyor',
  });
});

test('classmates, outsiders and unrelated teachers cannot read or retry', async t => {
  const { db, get, retry, jobs } = await setup(t);
  db.exec("UPDATE analyses SET status = 'failed'");
  for (const user of ['peer', 'stranger', 'other']) {
    assert.equal((await get(user)).status, 403);
    assert.equal((await retry(user)).status, 403);
  }
  assert.deepEqual(jobs, []);
  assert.equal((await get('ada', 99)).status, 404);
  db.exec('DELETE FROM responses WHERE student_id = 2 AND round = 2');
  const missing = await get();
  assert.equal(missing.status, 404);
  assert.doesNotMatch(JSON.stringify(missing.body), /Buz erir/);
});

test('unfinished reports keep responses and progress but hide all final results', async t => {
  const { db, get } = await setup(t);
  for (const status of ['queued', 'running', 'failed']) {
    db.prepare('UPDATE analyses SET status = ?').run(status);
    const { body } = await get();
    assert.equal(body.status, status);
    assert.equal(body.responses.length, 2);
    assert.equal(body.steps.length, 2);
    assert.equal(body.result, null);
    assert.equal(body.proficiency, null);
    assert.equal(body.feedback, null);
    assert.deepEqual(body.scores, []);
    assert.deepEqual(body.concepts, []);
  }
});

test('student and teacher can retry only failed attempts and enqueue once', async t => {
  const { db, get, retry, jobs } = await setup(t);
  for (const status of ['completed', 'running', 'queued']) {
    db.prepare('UPDATE analyses SET status = ?').run(status);
    const conflict = await retry();
    assert.equal(conflict.status, 409);
    assert.equal(conflict.body.code, 'analysis_running');
  }
  for (const user of ['ada', 'teacher']) {
    db.exec("UPDATE analyses SET status = 'failed', error = 'old', finished_at = 'a'");
    assert.deepEqual(await retry(user), { status: 202, body: { analysisId: 12, status: 'queued' } });
    assert.equal((await retry(user)).status, 409);
    assert.deepEqual((await get()).body.steps, []);
  }
  assert.deepEqual(jobs, [3, 4].map(attempt => ({ id: 12, status: 'queued', attempt, error: null, finished_at: null })));
});

test('retry uses the hourly analysis limit', async t => {
  const { retry } = await setup(t);
  for (let i = 0; i < 30; i++) assert.equal((await retry()).status, 409);
  assert.equal((await retry()).status, 429);
});
