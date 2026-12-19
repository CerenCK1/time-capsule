import test from 'node:test';
import assert from 'node:assert/strict';
import { findQuote } from '../src/domain/quotes.js';

test('preserves original spelling, punctuation and whitespace for highlighting', () => {
  const text = '🌍 “ISI,  İÇİNDE\nkaldı!” dedi.';
  const expected = 'ISI,  İÇİNDE\nkaldı';
  const result = findQuote(text, 'ısı içinde kaldı.');
  assert.deepEqual(result, { text: expected, start: 4, end: 4 + expected.length });
  assert.equal(text.slice(result.start, result.end), expected);
});

test('distinguishes dotted and dotless Turkish i', () => {
  assert.equal(findQuote('ISI', 'isi'), null);
  assert.equal(findQuote('İL', 'ıl'), null);
  assert.deepEqual(findQuote('İL', 'il'), { text: 'İL', start: 0, end: 2 });
});

test('normalization does not shift offsets of decomposed characters', () => {
  const text = 'I\u0307l: C\u0327ığ';
  assert.deepEqual(findQuote(text, 'çığ'), { text: 'C\u0327ığ', start: 5, end: 9 });
});

test('rejects invented, reordered and nonconsecutive quotes', () => {
  const text = 'Sera etkisi ısıyı tutar.';
  for (const quote of ['Dünya ısınıyor', 'etkisi sera', 'sera ısıyı', 'sera etkisi azalır']) {
    assert.equal(findQuote(text, quote), null, quote);
  }
});

test('requires whole words including digits', () => {
  for (const text of ['seramik', 'biosera', 'sera2']) {
    assert.equal(findQuote(text, 'sera'), null);
  }
  assert.equal(findQuote('CO2', 'CO'), null);
});

test('returns the first complete match even after a partial match', () => {
  assert.deepEqual(findQuote('a a b a b', 'a b'), { text: 'a b', start: 2, end: 5 });
});

test('empty or missing quotes cannot serve as evidence', () => {
  for (const quote of ['', '  ', '...?!', null, undefined]) {
    assert.equal(findQuote('sera', quote), null);
  }
  assert.equal(findQuote('', 'sera'), null);
});
