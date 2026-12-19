import { Router } from 'express';
import { getStudentCapsule, getTeacherCapsule } from '../db/access.js';
import { reportView } from '../domain/reportView.js';
import { HttpError } from '../middleware/errors.js';

function authorize(db, user, id) {
  const analysis = db.prepare(`
    SELECT id, capsule_id, student_id, status, attempt, feedback FROM analyses WHERE id = ?
  `).get(Number(id));
  if (!analysis) throw new HttpError(404, 'not_found', 'Analiz bulunamadı.');

  const teacher = user.role === 'teacher';
  if (!teacher && user.id !== analysis.student_id) {
    throw new HttpError(403, 'forbidden', 'Bu rapora erişiminiz yok.');
  }
  const capsule = teacher
    ? getTeacherCapsule(db, user, analysis.capsule_id)
    : getStudentCapsule(db, user, analysis.capsule_id);

  const responses = db.prepare(`
    SELECT round, text, confidence, submitted_at AS submittedAt
    FROM responses WHERE capsule_id = ? AND student_id = ? ORDER BY round
  `).all(capsule.id, analysis.student_id);
  // Never expose a first response through a partially populated analysis.
  if (responses.length !== 2) throw new HttpError(404, 'not_found', 'Yanıtlar tamamlanmadı.');
  return { analysis, capsule, responses, teacher };
}

export function analysesRouter({ db, queue, limits }) {
  const router = Router();

  router.get('/:id', (req, res) => {
    const context = authorize(db, req.user, req.params.id);
    res.set('Cache-Control', 'no-store').json(reportView(db, context));
  });

  router.post('/:id/retry', limits.analysis, (req, res) => {
    const { analysis } = authorize(db, req.user, req.params.id);
    const result = db.prepare(`
      UPDATE analyses SET status = 'queued', attempt = attempt + 1, error = NULL, finished_at = NULL
      WHERE id = ? AND status = 'failed' AND attempt = ?
    `).run(analysis.id, analysis.attempt);
    if (!result.changes) {
      throw new HttpError(409, 'analysis_running', 'Yalnızca başarısız analizler yeniden başlatılabilir.');
    }
    queue.enqueue(analysis.id);
    res.status(202).json({ analysisId: analysis.id, status: 'queued' });
  });

  return router;
}
