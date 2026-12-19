import { Router } from 'express';
import { z } from 'zod';
import { getTeacherCapsule } from '../db/access.js';
import { requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/errors.js';

const scoreInput = z.strictObject({
  score: z.int().min(0).max(100).optional(),
  note: z.string().trim().optional(),
});
const suggestionInput = z.strictObject({ status: z.enum(['kabul', 'ret']) });

function parse(schema, body) {
  const result = schema.safeParse(body);
  if (!result.success) throw new HttpError(400, 'invalid_input', 'Geçersiz değerlendirme.');
  return result.data;
}

function authorize(db, user, row) {
  if (!row) throw new HttpError(404, 'not_found', 'Değerlendirme bulunamadı.');
  getTeacherCapsule(db, user, row.capsule_id);
}

export function reviewRouter({ db, now }) {
  const router = Router();
  const teacher = requireRole('teacher');

  router.get('/reviews', teacher, (req, res) => {
    const rows = db.prepare(`
      SELECT s.id AS scoreId, a.id AS analysisId, c.id AS capsuleId, c.title,
        u.id AS studentId, u.name, s.round, s.criterion, s.ai_score AS aiValue, s.rationale, s.quote
      FROM scores s
      JOIN analyses a ON a.id = s.analysis_id
      JOIN capsules c ON c.id = a.capsule_id
      JOIN classes k ON k.id = c.class_id
      JOIN users u ON u.id = a.student_id
      WHERE k.teacher_id = ? AND a.status = 'completed' AND s.reliability = 'dusuk'
        AND s.reviewed_at IS NULL AND s.teacher_score IS NULL
      ORDER BY a.finished_at, a.id, s.round, s.id
    `).all(req.user.id);
    res.set('Cache-Control', 'no-store').json(rows.map(({ capsuleId, title, studentId, name, ...score }) => ({
      ...score, capsule: { id: capsuleId, title }, student: { id: studentId, name },
    })));
  });

  router.patch('/scores/:id', teacher, (req, res) => {
    const id = Number(req.params.id);
    const row = db.prepare(`
      SELECT a.capsule_id FROM scores s JOIN analyses a ON a.id = s.analysis_id
      WHERE s.id = ? AND a.status = 'completed'
    `).get(id);
    authorize(db, req.user, row);
    const { score, note } = parse(scoreInput, req.body);
    // Approval uses the original AI score. Only an explicit correction sets teacher_score.
    const updated = db.prepare(`
      UPDATE scores SET teacher_score = ?, teacher_note = ?, reviewed_at = ? WHERE id = ?
      RETURNING id AS scoreId, teacher_score AS teacherValue, teacher_note AS note, reviewed_at AS reviewedAt
    `).get(score ?? null, note || null, now().toISOString(), id);
    res.json(updated);
  });

  router.patch('/suggestions/:id', teacher, (req, res) => {
    const id = Number(req.params.id);
    const row = db.prepare(`
      SELECT a.capsule_id FROM suggestions s JOIN analyses a ON a.id = s.analysis_id
      WHERE s.id = ? AND a.status = 'completed'
    `).get(id);
    authorize(db, req.user, row);
    const { status } = parse(suggestionInput, req.body);
    const updated = db.prepare(`
      UPDATE suggestions SET status = ?, decided_at = ? WHERE id = ? RETURNING id, status
    `).get(status, now().toISOString(), id);
    res.json(updated);
  });

  return router;
}
