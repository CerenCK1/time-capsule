import test from 'node:test';
import assert from 'node:assert/strict';
import {
  combineScores, resolveScores, conceptChange, visibleScore, proficiency, resultOf,
} from '../src/domain/scoring.js';

test('combineScores rounds half up at 15 and flags disputes at 16', () => {
  assert.deepEqual(combineScores(55, 40), { score: 50, reliability: 'normal' });
  assert.deepEqual(combineScores(40, 44), { score: 40, reliability: 'normal' });
  assert.deepEqual(combineScores(40, 56), { score: null, reliability: 'dusuk' });
});

test('resolveScores uses the numeric median and its closest neighbor', () => {
  assert.deepEqual(resolveScores(100, 5, 20), { score: 20, reliability: 'normal' });
  assert.deepEqual(resolveScores(60, 75, 0), { score: 60, reliability: 'normal' });
  assert.deepEqual(resolveScores(66, 34, 50), { score: 50, reliability: 'dusuk' });
});

test('conceptChange covers every valid pair of concept states', () => {
  const states = [null, 'hatali', 'kismi', 'dogru'];
  const expected = [
    [null, 'yeni', 'yeni', 'yeni'],
    ['kayboldu', 'suruyor', 'ilerledi', 'ilerledi'],
    ['kayboldu', 'geriledi', 'suruyor', 'ilerledi'],
    ['kayboldu', 'geriledi', 'geriledi', 'korundu'],
  ];
  assert.throws(() => conceptChange(null, null), RangeError);
  for (const [i, first] of states.entries()) {
    for (const [j, second] of states.entries()) {
      if (expected[i][j]) assert.equal(conceptChange(first, second), expected[i][j]);
    }
  }
});

function row(round, score, criterion = 'neden_sonuc') {
  return { round, criterion, ai_score: score, reliability: 'normal',
    teacher_score: null, reviewed_at: null };
}

const pending = { ...row(2, 90), reliability: 'dusuk' };

test('visibleScore hides pending scores and respects approval and teacher zero', () => {
  assert.deepEqual(visibleScore(pending), { state: 'in_review', value: null });
  const approved = { ...pending, reviewed_at: '2026-12-19T12:00:00Z' };
  assert.deepEqual(visibleScore(approved), { state: 'visible', value: 90 });
  assert.deepEqual(visibleScore({ ...approved, ai_score: null }), { state: 'unscored', value: null });
  assert.deepEqual(visibleScore({ ...pending, teacher_score: 0 }), { state: 'visible', value: 0 });
});

test('only paired visible criteria count, regardless of row order', () => {
  const rows = [
    pending, row(1, 100), row(2, 0, 'terim_kullanimi'), row(1, 15, 'kavramsal_bilgi'),
    row(1, 0, 'terim_kullanimi'), row(2, 34, 'kavramsal_bilgi'), row(2, 80, 'aciklama_yeterliligi'),
  ];
  assert.deepEqual(proficiency(rows), { first: 7.5, second: 17 });
  assert.equal(resultOf(rows), 'degismedi');
});

test('without matching scores only pending reviews produce inceleniyor', () => {
  assert.equal(resultOf([]), 'degerlendirilemedi');
  const rows = [row(1, 60), row(2, 70, 'terim_kullanimi')];
  assert.equal(proficiency(rows), null);
  assert.equal(resultOf(rows), 'degerlendirilemedi');
  assert.equal(resultOf([...rows, pending]), 'inceleniyor');
});

test('resultOf includes both 10-point thresholds', () => {
  for (const [delta, result] of [[-10, 'geriledi'], [-9, 'degismedi'], [9, 'degismedi'], [10, 'gelisti']]) {
    assert.equal(resultOf([row(1, 50), row(2, 50 + delta)]), result);
  }
});

test('fractional averages preserve an exact ten-point improvement', () => {
  const rows = ['neden_sonuc', 'terim_kullanimi', 'kavramsal_bilgi'].flatMap((criterion, i) => [
    row(1, i === 0 ? 25 : 0, criterion), row(2, i === 0 ? 35 : 10, criterion),
  ]);
  assert.equal(resultOf(rows), 'gelisti');
});
