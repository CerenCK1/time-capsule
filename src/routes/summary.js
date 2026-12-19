import { Router } from 'express';
import { getTeacherCapsule } from '../db/access.js';
import { classStats } from '../db/classStats.js';
import { findQuote } from '../domain/quotes.js';
import { requireRole } from '../middleware/auth.js';

function examples(db, capsuleId, name) {
  return db.prepare(`
    SELECT c.misconception, c.second_quote FROM concepts c
    JOIN analyses a ON a.id = c.analysis_id
    WHERE a.capsule_id = ? AND a.status = 'completed' AND c.name = ?
      AND c.first_status = 'hatali' AND c.second_status = 'hatali'
    ORDER BY c.id
  `).all(capsuleId, name);
}

export function summaryRouter({ db }) {
  const router = Router();

  router.get('/:id/summary', requireRole('teacher'), (req, res) => {
    const capsule = getTeacherCapsule(db, req.user, req.params.id);
    const roster = db.prepare(`
      SELECT u.name, r.id AS firstResponse FROM class_students cs
      JOIN users u ON u.id = cs.student_id
      LEFT JOIN responses r ON r.student_id = cs.student_id AND r.capsule_id = ? AND r.round = 1
      WHERE cs.class_id = ?
    `).all(capsule.id, capsule.class_id);
    const studentCount = roster.length;
    const participants = roster.filter(row => row.firstResponse !== null).length;
    const completedCount = db.prepare(`
      SELECT COUNT(*) FROM analyses WHERE capsule_id = ? AND status = 'completed'
    `).pluck().get(capsule.id);

    // Free text can repeat a student's name. Omit identifying examples without rewriting quotes.
    const names = roster.map(row => row.name.trim()).filter(Boolean);
    const anonymous = text => !text || (!text.includes('@') && !names.some(name => findQuote(text, name)));
    const stats = classStats(db, capsule.id);
    const misconceptions = stats.misconceptions.filter(item => anonymous(item.name)).slice(0, 3)
      .map(({ name, students }) => {
        const rows = examples(db, capsule.id, name);
        const text = rows.find(row => row.misconception && anonymous(row.misconception))?.misconception;
        const quotes = rows.map(row => row.second_quote).filter(quote => quote && anonymous(quote));
        return { name, text: text ?? null, students, quotes: [...new Set(quotes)] };
      });
    const suggestions = db.prepare(`
      SELECT s.id, s.kind, s.text, s.reason, s.status FROM suggestions s
      JOIN analyses a ON a.id = s.analysis_id
      WHERE a.capsule_id = ? AND a.status = 'completed' ORDER BY s.id
    `).all(capsule.id).filter(row => anonymous(row.text) && anonymous(row.reason));

    res.set('Cache-Control', 'no-store').json({
      studentCount, completedCount,
      participation: studentCount ? Math.round(100 * participants / studentCount) : 0,
      criteria: stats.criteria, misconceptions, suggestions,
    });
  });

  return router;
}
