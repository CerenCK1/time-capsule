import test from 'node:test';
import assert from 'node:assert/strict';
import { createLlm } from '../src/agent/gemini.js';

const turn = { system: 's', history: [], tools: [] };

// broken: keys that fail. Every call is recorded as [key, maxRetries].
function setup(t, broken) {
  t.mock.method(console, 'warn', () => {});
  const calls = [];
  const connect = (key) => ({
    interactions: {
      create: async (_body, { maxRetries }) => {
        calls.push([key, maxRetries]);
        if (broken.has(key)) throw Object.assign(new Error(`quota ${key}`), { status: 429 });
        return { steps: [key] };
      },
    },
  });
  return { calls, llm: createLlm({ apiKey: 'a', backupKeys: ['b', ' c ', 'a', ''], connect }) };
}

test('the first key is used while it works', async (t) => {
  const { calls, llm } = setup(t, new Set());
  assert.deepEqual(await llm.agentTurn(turn), ['a']);
  assert.deepEqual(calls, [['a', 0]]);
});

test('a failing key hands over to the next one, which then stays in use', async (t) => {
  const broken = new Set(['a']);
  const { calls, llm } = setup(t, broken);
  assert.deepEqual(await llm.agentTurn(turn), ['b']);
  assert.deepEqual(await llm.agentTurn(turn), ['b']);
  assert.deepEqual(calls.map(([key]) => key), ['a', 'b', 'b']);

  broken.add('b');
  assert.deepEqual(await llm.agentTurn(turn), ['c']);
  broken.delete('a');
  broken.add('c');
  assert.deepEqual(await llm.agentTurn(turn), ['a']); // wraps around
});

test('the error is reported when every key fails, and no key is logged', async (t) => {
  const { calls, llm } = setup(t, new Set(['a', 'b', 'c']));
  await assert.rejects(llm.agentTurn(turn), { status: 429 });
  assert.deepEqual(calls, [['a', 0], ['b', 0], ['c', 2]]);
  const logged = console.warn.mock.calls.map(({ arguments: [text] }) => text).join(' ');
  assert.doesNotMatch(logged, /quota/);
});

test('without any key there is no model', () => {
  assert.equal(createLlm({ apiKey: null, backupKeys: [' '] }), null);
});
