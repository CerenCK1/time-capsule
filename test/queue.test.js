import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../src/db/index.js';
import { createQueue } from '../src/agent/queue.js';

function setup(t, llm, count = 1) {
  const db = openDb(':memory:');
  t.after(() => db.close());
  db.exec(`
    INSERT INTO users(id, role) VALUES (1,'teacher');
    INSERT INTO classes(id, teacher_id, name, subject, level, join_code)
      VALUES(1,1,'Demo','Fen','9. sınıf','DEMO');
    INSERT INTO capsules(id,class_id,title,question,outcome,opens_at)
      VALUES(1,1,'Isı','Buz neden erir?', 'Isı alışverişini açıklar.', 'a');
  `);
  for (let id = 1; id <= count; id++) {
    db.prepare('INSERT INTO users(id) VALUES(?)').run(id + 1);
    db.prepare('INSERT INTO analyses(id, capsule_id, student_id) VALUES(?, 1, ?)').run(id, id + 1);
    for (const round of [1, 2]) {
      db.prepare(`INSERT INTO responses(capsule_id, student_id, round, text, confidence, submitted_at)
        VALUES(1, ?, ?, 'Bilmiyorum.', 0, 'a')`).run(id + 1, round);
    }
  }
  return { db, queue: createQueue({ db, config: { geminiModel: 'test' }, llm }) };
}

function fakeModel() {
  const call = (name, args) => ({ type: 'function_call', id: name + (args.round ?? ''), name, arguments: args });
  return {
    agentTurn: async () => [
      call('mark_unscorable', { round: 1, reason: 'bilmiyorum' }),
      call('mark_unscorable', { round: 2, reason: 'bilmiyorum' }),
      call('extract_concepts', {}),
      call('suggest_follow_up', { kind: 'takip_sorusu', text: 'Isı nedir?', reason: 'Hazırlık' }),
      call('save_analysis', { feedback: 'Isının etkisini düşün.' }),
    ],
    structured: async () => ({ concepts: [], relations: [] }),
  };
}

test('missing API key fails without writing fake scores', async t => {
  const { db, queue } = setup(t, undefined);
  assert.equal(queue.llmReady, false);
  await queue.enqueue(1);
  const row = db.prepare('SELECT * FROM analyses').get();
  assert.equal(row.status, 'failed');
  assert.ok(row.finished_at);
  assert.equal(db.prepare('SELECT count(*) FROM scores').pluck().get(), 0);
});

test('limits concurrency to two, coalesces duplicates and continues after failure', async t => {
  const gate = Promise.withResolvers();
  const started = Promise.withResolvers();
  let calls = 0;
  const llm = fakeModel();
  const original = llm.agentTurn;
  llm.agentTurn = async () => {
    const n = ++calls;
    if (n === 2) started.resolve();
    await gate.promise;
    if (n === 1) throw new Error('sensitive diagnostic');
    return original();
  };
  const { db, queue } = setup(t, llm, 3);
  const jobs = [1, 1, 2, 3].map(queue.enqueue);
  assert.equal(jobs[0], jobs[1]);
  await started.promise;
  const states = () => db.prepare('SELECT status FROM analyses ORDER BY id').pluck().all();
  assert.deepEqual(states(), ['running', 'running', 'queued']);
  gate.resolve();
  await Promise.all(jobs);
  assert.deepEqual(states(), ['failed', 'completed', 'completed']);
  assert.doesNotMatch(db.prepare('SELECT error FROM analyses WHERE id = 1').pluck().get(), /sensitive/);
  await queue.enqueue(2);
  assert.equal(calls, 3);
});

test('resume only retries interrupted work below the third attempt', async t => {
  const { db, queue } = setup(t, fakeModel(), 5);
  db.exec(`
    UPDATE analyses SET status = 'running', attempt = id WHERE id IN (2, 3);
    UPDATE analyses SET status = 'failed' WHERE id = 4;
    UPDATE analyses SET status = 'completed' WHERE id = 5;
    INSERT INTO analysis_steps(analysis_id,attempt,seq,tool,label,status,started_at)
      VALUES(2,2,1,'get_capsule','Okunuyor','running','a');
  `);
  await queue.resume();
  assert.deepEqual(db.prepare('SELECT status, attempt FROM analyses ORDER BY id').raw().all(), [
    ['completed', 1], ['completed', 3], ['failed', 3], ['failed', 1], ['completed', 1],
  ]);
  const steps = db.prepare('SELECT attempt, status FROM analysis_steps WHERE analysis_id = 2 ORDER BY id').all();
  assert.deepEqual(steps[0], { attempt: 2, status: 'error' });
  assert.equal(steps.length, 6);
  assert.ok(steps.slice(1).every(s => s.attempt === 3 && s.status === 'ok'));
});

test('a timed-out model turn cannot write steps after the queue marks it failed', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const turn = Promise.withResolvers();
  const started = Promise.withResolvers();
  const { db, queue } = setup(t, {
    agentTurn() {
      started.resolve();
      return turn.promise;
    },
  });
  const job = queue.enqueue(1);
  await started.promise;
  t.mock.timers.tick(120_000);
  await job;
  turn.resolve([{ type: 'function_call', name: 'get_capsule', id: 'late', arguments: {} }]);
  await Promise.resolve();
  assert.equal(db.prepare('SELECT status FROM analyses').pluck().get(), 'failed');
  assert.equal(db.prepare('SELECT COUNT(*) FROM analysis_steps').pluck().get(), 0);
});
