import { Router } from 'express';
import { requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/errors.js';

// Join codes are stored in plain capitals. A Turkish keyboard may send "İ" instead of "I".
const normalizeCode = (code) => code.trim().toUpperCase().replaceAll('İ', 'I');

export function classesRouter({ db, limits }) {
  const router = Router();

  router.get('/', (req, res) => {
    if (req.user.role === 'teacher') {
      return res.json(db.prepare(`
        SELECT id, name, subject, level, term, join_code AS joinCode,
          (SELECT COUNT(*) FROM class_students WHERE class_id = classes.id) AS studentCount
        FROM classes
        WHERE teacher_id = ?
        ORDER BY name, id
      `).all(req.user.id));
    }
    res.json(db.prepare(`
      SELECT c.id, c.name, c.subject, c.level, c.term
      FROM classes c
      JOIN class_students s ON s.class_id = c.id
      WHERE s.student_id = ?
      ORDER BY c.name, c.id
    `).all(req.user.id));
  });

  router.post('/join', requireRole('student'), limits.join, (req, res) => {
    const code = typeof req.body.code === 'string' ? normalizeCode(req.body.code) : '';
    if (!code) throw new HttpError(400, 'invalid_input', 'Sınıf kodunu girin.');

    const found = db.prepare('SELECT id, name, subject, level, term FROM classes WHERE join_code = ?').get(code);
    if (!found) throw new HttpError(404, 'not_found', 'Bu kodla bir sınıf bulunamadı.');

    db.prepare('INSERT INTO class_students (class_id, student_id) VALUES (?, ?) ON CONFLICT DO NOTHING')
      .run(found.id, req.user.id);
    res.json(found);
  });

  return router;
}
