import { visibleScore } from '../domain/scoring.js';

export function classStats(db, capsuleId, excludeId = null) {
  const rows = db.prepare(`
    SELECT s.criterion, s.round, s.ai_score, s.teacher_score, s.reliability, s.reviewed_at
    FROM scores s JOIN analyses a ON a.id = s.analysis_id
    WHERE a.capsule_id = ? AND a.status = 'completed' AND a.id IS NOT ?
  `).all(capsuleId, excludeId);
  const groups = new Map();
  for (const row of rows) {
    const { value } = visibleScore(row);
    if (value === null) continue;
    if (!groups.has(row.criterion)) groups.set(row.criterion, { first: [], second: [] });
    const group = groups.get(row.criterion);
    (row.round === 1 ? group.first : group.second).push(value);
  }

  const criteria = Array.from(groups, ([criterion, { first, second }]) => ({
    criterion, first: mean(first), second: mean(second),
    struggling: second.filter(score => score < 50).length,
  }));
  const misconceptions = db.prepare(`
    SELECT c.name, COUNT(*) AS students FROM concepts c JOIN analyses a ON a.id = c.analysis_id
    WHERE a.capsule_id = ? AND a.status = 'completed' AND a.id IS NOT ?
      AND c.first_status = 'hatali' AND c.second_status = 'hatali'
    GROUP BY c.name ORDER BY students DESC, c.name
  `).all(capsuleId, excludeId);
  return { criteria, misconceptions };
}

function mean(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}
