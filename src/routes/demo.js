import { Router } from 'express';
import { getStudentCapsule, getTeacherCapsule } from '../db/access.js';
import { demoSample } from '../db/demoData.js';
import { resetDemoStudent } from '../db/seed.js';
import { studentState } from '../domain/capsuleState.js';
import { requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/errors.js';

const isId = (value) => Number.isInteger(value) && value > 0;

// Mounted only when DEMO_MODE is on, so these endpoints are 404 otherwise.
export function demoRouter({ db, config, now }) {
  const router = Router();

  // Returns the capsule and the student whose opening day moves. Students can only choose themselves.
  function findTarget(user, { capsuleId, studentId }) {
    if (!isId(capsuleId) || (studentId !== undefined && !isId(studentId))) {
      throw new HttpError(400, 'invalid_input', 'Kapsül ve öğrenci seçimi geçersiz.');
    }
    if (user.role === 'student') {
      const capsule = getStudentCapsule(db, user, capsuleId);
      if (studentId !== undefined && studentId !== user.id) {
        throw new HttpError(403, 'forbidden', 'Yalnızca kendi kapsülünü açabilirsin.');
      }
      return { capsule, studentId: user.id };
    }
    const capsule = getTeacherCapsule(db, user, capsuleId);
    if (studentId === undefined) throw new HttpError(400, 'invalid_input', 'Bir öğrenci seçin.');
    const member = db.prepare('SELECT 1 FROM class_students WHERE class_id = ? AND student_id = ?')
      .get(capsule.class_id, studentId);
    if (!member) throw new HttpError(404, 'not_found', 'Öğrenci bu sınıfta bulunamadı.');
    return { capsule, studentId };
  }

  // What studentState() needs to know about one student and capsule, except the analysis.
  function progress(capsule, studentId) {
    const rounds = db.prepare('SELECT round FROM responses WHERE capsule_id = ? AND student_id = ?')
      .pluck().all(capsule.id, studentId);
    const demoOpen = Boolean(
      db.prepare('SELECT 1 FROM demo_openings WHERE capsule_id = ? AND student_id = ?').get(capsule.id, studentId),
    );
    return { capsule, first: rounds.includes(1), second: rounds.includes(2), demoOpen, now: now() };
  }

  // A ready-made answer to fill in the form with. The student still sends it, and the agent really analyzes it.
  router.get('/sample/:capsuleId', requireRole('student'), (req, res) => {
    const capsule = getStudentCapsule(db, req.user, req.params.capsuleId);
    const round = { active: 1, ready: 2 }[studentState(progress(capsule, req.user.id))];
    if (!round) throw new HttpError(409, 'not_answerable', 'Bu kapsüle şu an yanıt verilemez.');
    const joinCode = db.prepare('SELECT join_code FROM classes WHERE id = ?').pluck().get(capsule.class_id);
    const sample = demoSample(joinCode, capsule.title, round);
    if (!sample) throw new HttpError(404, 'not_found', 'Bu kapsül için hazır cevap yok.');
    res.json({ text: sample[0], confidence: sample[1] });
  });

  router.post('/open', (req, res) => {
    const { capsule, studentId } = findTarget(req.user, req.body);
    const student = progress(capsule, studentId);
    // Without a first response, moving the day would only turn the capsule into "missed".
    if (studentState(student) !== 'locked') {
      throw new HttpError(409, 'not_locked', 'Yalnızca ilk yanıtı verilmiş, kilitli kapsül açılabilir.');
    }
    db.prepare('INSERT INTO demo_openings (capsule_id, student_id) VALUES (?, ?)').run(capsule.id, studentId);
    res.json({ state: studentState({ ...student, demoOpen: true }) });
  });

  router.post('/reset', (req, res) => {
    const { id, role } = req.user;
    // Students wait only for their own analysis, teachers for any in their classes.
    const mine = role === 'teacher'
      ? `capsule_id IN (SELECT c.id FROM capsules c JOIN classes k ON k.id = c.class_id WHERE k.teacher_id = ?)`
      : 'student_id = ?';
    if (db.prepare(`SELECT 1 FROM analyses WHERE status IN ('queued', 'running') AND ${mine}`).get(id)) {
      throw new HttpError(409, 'analysis_running', 'Analiz sürerken baştan başlanamaz. Bitince tekrar deneyin.');
    }

    if (role === 'teacher') {
      const analyses = `analysis_id IN (SELECT id FROM analyses WHERE ${mine})`;
      db.transaction(() => {
        db.prepare(`
          UPDATE scores SET teacher_score = NULL, teacher_note = NULL, reviewed_at = NULL WHERE ${analyses}
        `).run(id);
        db.prepare(`UPDATE suggestions SET status = 'bekliyor', decided_at = NULL WHERE ${analyses}`).run(id);
      }).immediate();
    } else {
      resetDemoStudent(db, id, config);
    }
    res.json({ ok: true });
  });

  return router;
}
