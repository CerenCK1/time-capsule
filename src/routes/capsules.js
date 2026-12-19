import { Router } from 'express';
import { getStudentCapsule } from '../db/access.js';
import { studentState } from '../domain/capsuleState.js';

// Published capsules of the student's classes with everything needed to compute the state.
// Response texts are left out on purpose: see GET /:id.
const STUDENT_CAPSULES = `
  SELECT c.id, c.title, c.question, c.status, c.opens_at, k.name AS class_name, k.subject,
    r1.submitted_at AS first_submitted_at, r2.submitted_at AS second_submitted_at,
    a.id AS analysis_id, a.status AS analysis_status, d.capsule_id IS NOT NULL AS demo_open
  FROM class_students s
  JOIN classes k ON k.id = s.class_id
  JOIN capsules c ON c.class_id = k.id AND c.status = 'published'
  LEFT JOIN responses r1 ON r1.capsule_id = c.id AND r1.student_id = s.student_id AND r1.round = 1
  LEFT JOIN responses r2 ON r2.capsule_id = c.id AND r2.student_id = s.student_id AND r2.round = 2
  LEFT JOIN analyses a ON a.capsule_id = c.id AND a.student_id = s.student_id
  LEFT JOIN demo_openings d ON d.capsule_id = c.id AND d.student_id = s.student_id
  WHERE s.student_id = ?
`;

export function capsulesRouter({ db, config, now }) {
  const router = Router();

  const toStudentJson = (row) => ({
    id: row.id,
    title: row.title,
    className: row.class_name,
    subject: row.subject,
    state: studentState({
      capsule: row,
      first: row.first_submitted_at,
      second: row.second_submitted_at,
      analysis: row.analysis_id && { status: row.analysis_status },
      demoOpen: config.demoMode && Boolean(row.demo_open),
      now: now(),
    }),
    opensAt: row.opens_at,
    firstSubmittedAt: row.first_submitted_at,
    analysisId: row.analysis_id,
  });

  router.get('/', (req, res, next) => {
    if (req.user.role !== 'student') return next(); // the teacher list comes with E8
    const rows = db.prepare(`${STUDENT_CAPSULES} ORDER BY c.opens_at, c.id`).all(req.user.id);
    res.json(rows.map(toStudentJson));
  });

  router.get('/:id', (req, res, next) => {
    if (req.user.role !== 'student') return next(); // the teacher view comes with E8
    const { id } = getStudentCapsule(db, req.user, req.params.id);
    const row = db.prepare(`${STUDENT_CAPSULES} AND c.id = ?`).get(req.user.id, id);
    // The first response must stay hidden until the second one is saved.
    const responses = row.second_submitted_at
      ? db.prepare(`
          SELECT round, text, confidence, submitted_at AS submittedAt
          FROM responses WHERE capsule_id = ? AND student_id = ? ORDER BY round
        `).all(id, req.user.id)
      : [];
    res.json({ ...toStudentJson(row), question: row.question, responses });
  });

  return router;
}
