import test from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';
import { openDb } from '../src/db/index.js';
import { createTools } from '../src/agent/tools.js';
import { rubric } from '../src/agent/prompts.js';

const keys = Object.keys(rubric);
const suggestion = { kind: 'takip_sorusu', text: 'Isı nasıl tutulur?', reason: 'Eksik açıklama.' };
const feedback = { feedback: 'Isının etkisini açıkladın.' };
const field = round => ({ round });
const item = (score, quote = 'ısı') => ({ score, quote, rationale: 'Kanıt ' + score });
const marks = score => Object.fromEntries(keys.map(key => [key, item(score)]));
const concepts = {
  concepts: [
    { name: 'ısı', first: { status: 'hatali', quote: 'ısı' },
      second: { status: 'hatali', quote: 'ISI' }, misconception: 'Isı karıştırılmış.' },
    { name: 'gaz', first: null, second: { status: 'dogru', quote: 'gaz' }, misconception: null },
  ],
  relations: [{ from: 'gaz', to: 'ısı', label: 'tutar' }],
};

function setup(t, ...outputs) {
  const db = openDb(':memory:');
  t.after(() => db.close());
  db.exec(`
    INSERT INTO users(id, name, role, email) VALUES
      (1, 'Öğretmen', 'teacher', NULL), (2, 'Gizli Ad', 'student', 'gizli@example.org'),
      (3, 'Diğer', 'student', NULL);
    INSERT INTO classes(id, teacher_id, name, subject, level, join_code)
      VALUES(1, 1, '9A', 'Fen', '9. sınıf', 'ABC');
    INSERT INTO capsules(id, class_id, title, question, outcome, key_concepts, opens_at)
      VALUES(1, 1, 'Kapsül', 'Isınma nedir?', 'Isınmayı açıklar', '["ısı"]', '2026-01-01'),
            (2, 1, 'Başka', 'Başka soru', 'Başka hedef', '[]', '2026-01-01');
    INSERT INTO responses(capsule_id, student_id, round, text, confidence, submitted_at)
      VALUES(1, 2, 1, 'Isı artar.', 87, 'a'), (1, 2, 2, 'Gaz ısı tutar.', 93, 'b'),
            (1, 3, 1, 'Özel yanıt', 55, 'a'), (2, 2, 1, 'Farklı yanıt', 10, 'a');
    INSERT INTO analyses(id, capsule_id, student_id, status) VALUES(1, 1, 2, 'running');
  `);
  const calls = [];
  const llm = {
    async structured(request) {
      calls.push(request);
      return z.fromJSONSchema(request.schema).parse(outputs.shift());
    },
  };
  const run = { analysisId: 1, saved: false };
  const tools = createTools({ db, run, llm, model: 'test' });
  return { db, run, calls, h: tools.handlers, declarations: tools.declarations };
}

test('all eleven tools reject extra arguments, including IDs and injected scores', async t => {
  const { h, declarations, calls } = setup(t);
  assert.equal(declarations.length, 11);
  for (const { name, parameters } of declarations) {
    assert.equal(parameters.additionalProperties, false);
    const valid = 'round' in parameters.properties ? { round: 1, ...(name === 'mark_unscorable'
      ? { reason: 'bilmiyorum' } : {}) } : {};
    const args = name === 'save_analysis' ? feedback : name === 'suggest_follow_up' ? suggestion : valid;
    for (const extra of [{ studentId: 2 }, { capsuleId: 1 }, { scores: [] }]) {
      await assert.rejects(h[name]({ ...args, ...extra }), z.ZodError);
    }
  }
  await assert.rejects(h.score_response(field(3)), z.ZodError);
  assert.equal(calls.length, 0);
});

test('blind scoring, scoped inputs, verification gates and completed report', async t => {
  const { h, run, db, calls } = setup(t, concepts, marks(40), marks(50), marks(80), marks(80));
  const capsule = await h.get_capsule();
  const responses = await h.get_responses();
  assert.deepEqual(responses, { first: 'Isı artar.', second: 'Gaz ısı tutar.' });
  assert.deepEqual(capsule, { question: 'Isınma nedir?', outcome: 'Isınmayı açıklar',
    level: '9. sınıf', keyConcepts: ['ısı'] });
  await h.extract_concepts();
  await h.score_response(field(1));
  await h.verify_score(field(1));
  await h.score_response(field(2));
  await h.suggest_follow_up(suggestion);
  await assert.rejects(h.save_analysis(feedback), /doğrula/);
  assert.equal(db.prepare('SELECT COUNT(*) FROM scores').pluck().get(), 0);
  await h.verify_score(field(2));
  assert.deepEqual(calls[1], calls[2]);
  assert.deepEqual(JSON.parse(calls[1].input), { ...capsule, rubric, response: responses.first });
  assert.deepEqual(JSON.parse(calls[0].input), { ...capsule, ...responses, previousNames: [] });
  assert.doesNotMatch(JSON.stringify(calls), /Gizli Ad|gizli@|confidence|studentId|Özel yanıt|Farklı yanıt|87|93/);
  const comparison = await h.compare_responses();
  assert.equal(comparison.changes[0].difference, 35);
  assert.deepEqual(comparison.persistent.map(c => c.name), ['ısı']);
  assert.equal(comparison.concepts[1].change, 'yeni');
  await h.save_analysis(feedback);
  assert.equal(run.saved, true);
  assert.equal(db.prepare('SELECT COUNT(*) FROM scores').pluck().get(), 8);
  const analysis = db.prepare('SELECT * FROM analyses').get();
  assert.equal(analysis.status, 'completed');
  assert.deepEqual(JSON.parse(analysis.relations), concepts.relations);
  assert.equal(db.prepare("SELECT first_quote FROM concepts WHERE name='ısı'").pluck().get(), 'Isı');
  await assert.rejects(h.save_analysis(feedback), /kaydedildi/);
});

test('rejects fabricated or wrong-round evidence without advancing state', async t => {
  const invalid = structuredClone(concepts);
  invalid.concepts[0].first.quote = 'gaz';
  const { h } = setup(t, invalid, { ...marks(50), neden_sonuc: item(50, 'gaz') },
    marks(50), { ...marks(50), neden_sonuc: item(55, 'uydurma') }, marks(50));
  await assert.rejects(h.extract_concepts(), /Alıntı/);
  await assert.rejects(h.score_response(field(1)), /Alıntı/);
  await assert.rejects(h.verify_score(field(1)), /Doğrulanacak/);
  await h.score_response(field(1));
  await assert.rejects(h.verify_score(field(1)), /Alıntı/);
  await h.verify_score(field(1));
});

test('third assessment receives only disputed criteria and uses the median', async t => {
  const { h, calls } = setup(t, marks(20), { ...marks(20), neden_sonuc: item(90) },
    { neden_sonuc: item(85) });
  await h.score_response(field(1));
  const { disputes } = await h.verify_score(field(1));
  assert.equal(disputes[0].first.rationale, 'Kanıt 20');
  assert.equal(disputes[0].second.rationale, 'Kanıt 90');
  const rows = await h.resolve_dispute(field(1));
  assert.deepEqual(Object.keys(JSON.parse(calls[2].input).rubric), ['neden_sonuc']);
  assert.equal(rows.neden_sonuc.score, 85);
  assert.equal(rows.neden_sonuc.reliability, 'normal');
  await assert.rejects(h.resolve_dispute(field(1)), /uyuşmazlık/);
});

test('unscorable responses, missing prerequisites and rollback on last insert', async t => {
  const { db, h, run } = setup(t, { concepts: [], relations: [] });
  await h.mark_unscorable({ round: 1, reason: 'bilmiyorum' });
  await h.mark_unscorable({ round: 2, reason: 'konu_disi' });
  await assert.rejects(h.save_analysis(feedback), /kavramları/);
  await h.extract_concepts();
  await assert.rejects(h.save_analysis(feedback), /öneri/);
  await h.suggest_follow_up(suggestion);
  db.exec("CREATE TRIGGER fail BEFORE INSERT ON suggestions BEGIN SELECT RAISE(ABORT, 'test'); END");
  await assert.rejects(h.save_analysis(feedback), /test/);
  assert.equal(run.saved, false);
  assert.equal(db.prepare('SELECT status FROM analyses').pluck().get(), 'running');
  assert.equal(db.prepare('SELECT COUNT(*) FROM scores').pluck().get(), 0);
  db.exec('DROP TRIGGER fail');
  await h.save_analysis(feedback);
  const rows = db.prepare('SELECT round, ai_score, reliability FROM scores').all();
  assert.equal(rows.filter(r => r.round === 1 && r.ai_score === 0).length, 4);
  assert.equal(rows.filter(r => r.round === 2 && r.ai_score === null && r.reliability === 'dusuk').length, 4);
});

test('class statistics use only completed peers in this capsule and visible values', async t => {
  const { db, h, calls } = setup(t, concepts);
  db.exec(`
    INSERT INTO analyses(id, capsule_id, student_id, status) VALUES
      (2, 1, 3, 'completed'), (3, 2, 3, 'completed'), (4, 1, 1, 'failed');
    INSERT INTO scores(analysis_id, round, criterion, ai_score, reliability, teacher_score)
      VALUES(2, 1, 'neden_sonuc', 80, 'dusuk', NULL), (2, 2, 'neden_sonuc', 90, 'normal', 40),
        (3, 2, 'neden_sonuc', 0, 'normal', NULL), (4, 2, 'neden_sonuc', 0, 'normal', NULL);
    INSERT INTO concepts(analysis_id, name, first_status, second_status, change)
      VALUES(2, 'ısı', 'hatali', 'hatali', 'suruyor'), (3, 'başka', 'hatali', 'hatali', 'suruyor');
  `);
  assert.deepEqual(await h.get_class_stats(), {
    criteria: [{ criterion: 'neden_sonuc', first: null, second: 40, struggling: 1 }],
    misconceptions: [{ name: 'ısı', students: 1 }],
  });
  await h.extract_concepts();
  assert.deepEqual(JSON.parse(calls[0].input).previousNames, ['ısı']);
});

test('unresolved disputes stay under review and cannot affect score differences', async t => {
  const { h, db } = setup(t, marks(20), marks(80), concepts);
  await h.score_response(field(1));
  await h.verify_score(field(1));
  await h.mark_unscorable({ round: 2, reason: 'bilmiyorum' });
  await h.extract_concepts();
  const { changes } = await h.compare_responses();
  assert.ok(changes.every(c => c.first === null && c.second === 0 && c.difference === null));
  await h.suggest_follow_up(suggestion);
  await h.save_analysis(feedback);
  const pending = db.prepare("SELECT * FROM scores WHERE round = 1 AND reliability = 'dusuk'").all();
  assert.equal(pending.length, 4);
  assert.ok(pending.every(row => row.ai_score === null && row.reviewed_at === null));
});

test('a stale attempt cannot overwrite the next analysis attempt', async t => {
  const { h, db, run } = setup(t, concepts);
  await h.mark_unscorable({ round: 1, reason: 'konu_disi' });
  await h.mark_unscorable({ round: 2, reason: 'konu_disi' });
  await h.extract_concepts();
  await h.suggest_follow_up(suggestion);
  db.prepare('UPDATE analyses SET attempt = attempt + 1 WHERE id = 1').run();
  await assert.rejects(h.save_analysis(feedback), /artık çalışmıyor/);
  assert.equal(run.saved, false);
  assert.equal(db.prepare('SELECT COUNT(*) FROM scores').pluck().get(), 0);
});
