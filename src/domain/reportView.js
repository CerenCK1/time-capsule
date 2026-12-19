import { findQuote } from './quotes.js';
import { proficiency, resultOf, visibleScore } from './scoring.js';

function scoreView(row, text, teacher) {
  const { state, value } = visibleScore(row);
  const quote = teacher || state === 'visible' ? findQuote(text, row.quote) : null;
  if (!teacher) return { state, value, quote };
  return {
    state, value: value ?? row.ai_score, quote,
    scoreId: row.id, aiValue: row.ai_score, teacherValue: row.teacher_score,
    reliability: row.reliability, rationale: row.rationale, note: row.teacher_note,
  };
}

function groupScores(rows, responses, teacher) {
  const groups = new Map();
  for (const row of rows) {
    const { criterion, round } = row;
    if (!groups.has(criterion)) groups.set(criterion, { criterion, first: null, second: null });
    const side = round === 1 ? 'first' : 'second';
    groups.get(criterion)[side] = scoreView(row, responses[round - 1].text, teacher);
  }
  return [...groups.values()];
}

function occurrence(status, text, quote) {
  return status ? { status, quote: findQuote(text, quote) } : null;
}

export function reportView(db, { analysis, capsule, responses, teacher }) {
  const { id, status, attempt } = analysis;
  const steps = db.prepare(`
    SELECT seq, label, status, tool, detail FROM analysis_steps
    WHERE analysis_id = ? AND attempt = ? ORDER BY seq
  `).all(id, attempt).map(({ seq, label, status, tool, detail }) => {
    const step = { seq, label, status };
    if (teacher) return { ...step, tool, detail: JSON.parse(detail) };
    return step;
  });

  const report = {
    id, status,
    capsule: { id: capsule.id, title: capsule.title, question: capsule.question },
    steps, responses,
    result: null, proficiency: null, scores: [], concepts: [], feedback: null,
  };
  if (teacher) {
    report.student = db.prepare('SELECT id, name FROM users WHERE id = ?').get(analysis.student_id);
    report.suggestion = null;
  }
  if (status !== 'completed') return report;

  const rows = db.prepare('SELECT * FROM scores WHERE analysis_id = ? ORDER BY id').all(id);
  report.result = resultOf(rows);
  report.proficiency = proficiency(rows);
  report.scores = groupScores(rows, responses, teacher);
  report.concepts = db.prepare(`
    SELECT name, first_status, first_quote, second_status, second_quote, change
    FROM concepts WHERE analysis_id = ? ORDER BY id
  `).all(id).map(row => ({
    name: row.name,
    first: occurrence(row.first_status, responses[0].text, row.first_quote),
    second: occurrence(row.second_status, responses[1].text, row.second_quote),
    change: row.change,
  }));
  report.feedback = analysis.feedback;
  if (teacher) {
    report.suggestion = db.prepare(`
      SELECT id, kind, text, reason, status FROM suggestions WHERE analysis_id = ?
    `).get(id) ?? null;
  }
  return report;
}
