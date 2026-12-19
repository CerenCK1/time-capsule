const AGREEMENT_LIMIT = 15;
const CONCEPT_LEVELS = ['hatali', 'kismi', 'dogru'];

export function combineScores(a, b) {
  if (Math.abs(a - b) > AGREEMENT_LIMIT) {
    return { score: null, reliability: 'dusuk' };
  }
  const average = (a + b) / 2;
  return { score: Math.round(average / 5) * 5, reliability: 'normal' };
}

export function resolveScores(a, b, c) {
  const [low, score, high] = [a, b, c].sort((x, y) => x - y);
  const nearest = Math.min(score - low, high - score);
  return { score, reliability: nearest <= AGREEMENT_LIMIT ? 'normal' : 'dusuk' };
}

export function conceptChange(first, second) {
  if (first == null && second == null) throw new RangeError('Missing concept');
  if (first == null) return 'yeni';
  if (second == null) return 'kayboldu';
  if (first === second) return first === 'dogru' ? 'korundu' : 'suruyor';
  return CONCEPT_LEVELS.indexOf(second) > CONCEPT_LEVELS.indexOf(first)
    ? 'ilerledi' : 'geriledi';
}

export function visibleScore(row) {
  if (row.teacher_score != null) return { state: 'visible', value: row.teacher_score };
  if (row.reliability === 'dusuk' && row.reviewed_at == null) {
    return { state: 'in_review', value: null };
  }
  if (row.ai_score == null) return { state: 'unscored', value: null };
  return { state: 'visible', value: row.ai_score };
}

// Rows belong to one analysis, with one score per criterion and round.
function pairedTotals(rows) {
  const first = new Map();
  const second = new Map();
  for (const row of rows) {
    const { state, value } = visibleScore(row);
    if (state !== 'visible') continue;
    const scores = row.round === 1 ? first : second;
    scores.set(row.criterion, value);
  }

  let count = 0;
  let firstTotal = 0;
  let secondTotal = 0;
  for (const [criterion, value] of first) {
    if (!second.has(criterion)) continue;
    firstTotal += value;
    secondTotal += second.get(criterion);
    count++;
  }
  return { count, firstTotal, secondTotal };
}

export function proficiency(rows) {
  const { count, firstTotal, secondTotal } = pairedTotals(rows);
  if (!count) return null;
  return { first: firstTotal / count, second: secondTotal / count };
}

export function resultOf(rows) {
  const { count, firstTotal, secondTotal } = pairedTotals(rows);
  if (!count) {
    return rows.some(row => visibleScore(row).state === 'in_review')
      ? 'inceleniyor' : 'degerlendirilemedi';
  }
  const difference = (secondTotal - firstTotal) / count;
  if (difference >= 10) return 'gelisti';
  if (difference <= -10) return 'geriledi';
  return 'degismedi';
}
