import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../src/db/index.js';
import { runAnalysis, AnalysisLimitError } from '../src/agent/run.js';

function setup(t) {
  const db = openDb(':memory:');
  t.after(() => db.close());
  db.exec(`
    INSERT INTO users(id) VALUES (1), (2);
    INSERT INTO classes(id, teacher_id, name, subject, level, join_code)
      VALUES(1,1,'Demo','Fen','9. sınıf','DEMO');
    INSERT INTO capsules(id,class_id,title,question,outcome,opens_at)
      VALUES(1,1,'Isı','Buz neden erir?', 'Isı alışverişini açıklar.', 'a');
    INSERT INTO analyses(id,capsule_id,student_id,status) VALUES(1,1,2,'running');
  `);
  return { db, run: { analysisId: 1, attempt: 1 }, tools: { declarations: [], handlers: {} } };
}

const call = (id, name) => ({ type: 'function_call', name, id, arguments: { round: 1 } });

test('runs dependent calls sequentially, preserves thought steps and recovers from tool errors', async t => {
  const context = setup(t);
  const { db, run, tools } = context;
  const thought = { type: 'thought', signature: 'opaque' };
  let ready = false;
  let turns = 0;
  tools.handlers.score_response = async () => {
    await Promise.resolve();
    assert.equal(db.prepare('SELECT status FROM analysis_steps').pluck().get(), 'running');
    ready = true;
    return { score: 45 };
  };
  tools.handlers.verify_score = () => ({ verified: ready });
  tools.handlers.save_analysis = () => {
    run.saved = true;
    return { saved: true };
  };
  const llm = {
    async agentTurn({ history }) {
      if (++turns === 1) return [thought, call('a', 'score_response'), call('b', 'verify_score'), call('c', 'unknown')];
      assert.equal(history[1], thought);
      const results = history.filter(step => step.type === 'function_result');
      assert.deepEqual(results.map(r => r.call_id), ['a', 'b', 'c']);
      assert.deepEqual(JSON.parse(results[1].result[0].text), { verified: true });
      assert.equal(results[2].is_error, true);
      return [call('d', 'save_analysis'), call('e', 'unknown')];
    },
  };
  await runAnalysis({ ...context, llm });
  const steps = db.prepare('SELECT * FROM analysis_steps ORDER BY seq').all();
  assert.deepEqual(steps.map(step => step.status), ['ok', 'ok', 'error', 'ok']);
  assert.equal(steps[0].label, 'İlk yanıt puanlanıyor');
  assert.ok(steps.every((step, i) => step.seq === i + 1 && step.finished_at && step.attempt === 1));
});

test('stops after fourteen turns without a save', async t => {
  let turns = 0;
  const llm = { agentTurn: async () => { turns++; return []; } };
  await assert.rejects(runAnalysis({ ...setup(t), llm }), AnalysisLimitError);
  assert.equal(turns, 14);
});

test('a late model response cannot start a save', async t => {
  const context = setup(t);
  let time = 0;
  const llm = { agentTurn: async () => { time = 120_000; return [call('a', 'save_analysis')]; } };
  await assert.rejects(runAnalysis({ ...context, llm, now: () => time }), /süre/);
  assert.equal(context.db.prepare('SELECT COUNT(*) FROM analysis_steps').pluck().get(), 0);
});

test('deadline interrupts a hanging tool and closes its step', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const context = setup(t);
  const started = Promise.withResolvers();
  context.tools.handlers.score_response = () => {
    started.resolve();
    return new Promise(() => {});
  };
  const llm = { agentTurn: async () => [call('a', 'score_response')] };
  const result = assert.rejects(runAnalysis({ ...context, llm }), /süre/);
  await started.promise;
  t.mock.timers.tick(120_000);
  await result;
  assert.equal(context.db.prepare('SELECT status FROM analysis_steps').pluck().get(), 'error');
});
