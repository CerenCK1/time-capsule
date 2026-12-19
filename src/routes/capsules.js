import { Router } from 'express';
import { getStudentCapsule, getTeacherCapsule } from '../db/access.js';
import { studentState } from '../domain/capsuleState.js';
import { opensAtToOpensOn, opensOnToOpensAt } from '../domain/dates.js';
import { resultOf, visibleScore } from '../domain/scoring.js';
import { requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/errors.js';

const MAX_TEXT_LENGTH = 4000;

// Why a student in each of these states cannot send a response.
const CONFLICTS = {
  locked: ['not_open', 'Kapsül henüz açılmadı. İkinci yanıtını açılış gününde verebilirsin.'],
  missed: ['missed', 'İlk yanıt verilmediği için bu kapsül kaçırıldı.'],
  analyzing: ['already_submitted', 'Bu kapsüle iki yanıtını da verdin.'],
  completed: ['already_submitted', 'Bu kapsüle iki yanıtını da verdin.'],
  failed: ['already_submitted', 'Bu kapsüle iki yanıtını da verdin.'],
};

// One row per capsule and student with everything needed to compute the state.
// Response texts are left out on purpose: see GET /:id.
const STUDENT_ROWS = `
  SELECT c.id, c.title, c.question, c.status, c.opens_at, k.name AS class_name, k.subject,
    u.id AS student_id, u.name AS student_name,
    r1.submitted_at AS first_submitted_at, r2.submitted_at AS second_submitted_at,
    a.id AS analysis_id, a.status AS analysis_status, d.capsule_id IS NOT NULL AS demo_open
  FROM class_students s
  JOIN users u ON u.id = s.student_id
  JOIN classes k ON k.id = s.class_id
  JOIN capsules c ON c.class_id = k.id
  LEFT JOIN responses r1 ON r1.capsule_id = c.id AND r1.student_id = s.student_id AND r1.round = 1
  LEFT JOIN responses r2 ON r2.capsule_id = c.id AND r2.student_id = s.student_id AND r2.round = 2
  LEFT JOIN analyses a ON a.capsule_id = c.id AND a.student_id = s.student_id
  LEFT JOIN demo_openings d ON d.capsule_id = c.id AND d.student_id = s.student_id
`;
const STUDENT_CAPSULES = `${STUDENT_ROWS} WHERE c.status = 'published' AND s.student_id = ?`;

// needs_review counts the scores that visibleScore() reports as in_review.
const TEACHER_CAPSULES = `
  SELECT c.*, k.name AS class_name, k.subject,
    (SELECT COUNT(*) FROM class_students WHERE class_id = k.id) AS students,
    (SELECT COUNT(*) FROM responses WHERE capsule_id = c.id AND round = 1) AS first,
    (SELECT COUNT(*) FROM responses WHERE capsule_id = c.id AND round = 2) AS second,
    (SELECT COUNT(*) FROM analyses WHERE capsule_id = c.id AND status = 'completed') AS completed,
    (SELECT COUNT(*) FROM scores s JOIN analyses a ON a.id = s.analysis_id
      WHERE a.capsule_id = c.id AND a.status = 'completed' AND s.reliability = 'dusuk'
        AND s.teacher_score IS NULL AND s.reviewed_at IS NULL) AS needs_review
  FROM capsules c
  JOIN classes k ON k.id = c.class_id
`;

const toTeacherListJson = (row) => ({
  id: row.id,
  title: row.title,
  className: row.class_name,
  subject: row.subject,
  status: row.status,
  opensAt: row.opens_at,
  counts: {
    students: row.students,
    first: row.first,
    second: row.second,
    completed: row.completed,
    needsReview: row.needs_review,
  },
});

const toTeacherJson = (row) => ({
  ...toTeacherListJson(row),
  classId: row.class_id,
  question: row.question,
  outcome: row.outcome,
  keyConcepts: JSON.parse(row.key_concepts),
  opensOn: opensAtToOpensOn(row.opens_at),
});

const invalid = (message) => new HttpError(400, 'invalid_input', message);

function parseText(value, label, max) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text || text.length > max) throw invalid(`${label} 1 ile ${max} karakter arasında olmalı.`);
  return text;
}

function parseConcepts(value) {
  if (!Array.isArray(value) || value.length > 10) throw invalid('En fazla 10 anahtar kavram girilebilir.');
  return JSON.stringify([...new Set(value.map((concept) => parseText(concept, 'Anahtar kavram', 60)))]);
}

function parseOpeningDay(value) {
  const opensAt = opensOnToOpensAt(value);
  if (!opensAt) throw invalid('Geçerli bir açılış tarihi girin.');
  return opensAt;
}

function parseResponse(body) {
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  // SQLite counts the length only up to a NUL character, so reject it here.
  if (!text || text.length > MAX_TEXT_LENGTH || text.includes('\0')) {
    throw invalid(`Yanıt 1 ile ${MAX_TEXT_LENGTH} karakter arasında olmalı.`);
  }
  const { confidence } = body;
  if (!Number.isInteger(confidence) || confidence < 0 || confidence > 100) {
    throw invalid('Eminlik 0 ile 100 arasında bir tam sayı olmalı.');
  }
  return { text, confidence };
}

export function capsulesRouter({ db, queue, config, now, limits }) {
  const router = Router();

  const stateOf = (row) => studentState({
    capsule: row,
    first: row.first_submitted_at,
    second: row.second_submitted_at,
    analysis: row.analysis_id && { status: row.analysis_status },
    demoOpen: config.demoMode && Boolean(row.demo_open),
    now: now(),
  });

  const toStudentJson = (row) => ({
    id: row.id,
    title: row.title,
    className: row.class_name,
    subject: row.subject,
    state: stateOf(row),
    opensAt: row.opens_at,
    firstSubmittedAt: row.first_submitted_at,
    analysisId: row.analysis_id,
  });

  const teacherCapsule = (id) => toTeacherJson(db.prepare(`${TEACHER_CAPSULES} WHERE c.id = ?`).get(id));

  router.get('/', (req, res) => {
    if (req.user.role === 'teacher') {
      const rows = db.prepare(`${TEACHER_CAPSULES} WHERE k.teacher_id = ? ORDER BY c.opens_at, c.id`).all(req.user.id);
      return res.json(rows.map(toTeacherListJson));
    }
    const rows = db.prepare(`${STUDENT_CAPSULES} ORDER BY c.opens_at, c.id`).all(req.user.id);
    res.json(rows.map(toStudentJson));
  });

  router.get('/:id', (req, res) => {
    if (req.user.role === 'teacher') {
      return res.json(teacherCapsule(getTeacherCapsule(db, req.user, req.params.id).id));
    }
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

  // The server decides the round from the student's state. Runs in one transaction, so a second
  // response is never saved without its analysis.
  const submit = db.transaction((studentId, capsuleId, { text, confidence }) => {
    const row = db.prepare(`${STUDENT_CAPSULES} AND c.id = ?`).get(studentId, capsuleId);
    const state = stateOf(row);
    if (state !== 'active' && state !== 'ready') throw new HttpError(409, ...CONFLICTS[state]);

    const round = state === 'active' ? 1 : 2;
    const time = now().toISOString();
    // A capsule opened early with the demo button: date the second response on the opening day.
    const submittedAt = round === 2 && time < row.opens_at ? row.opens_at : time;
    db.prepare(`
      INSERT INTO responses (capsule_id, student_id, round, text, confidence, submitted_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(capsuleId, studentId, round, text, confidence, submittedAt);
    if (round === 1) return { round, state: 'locked', analysisId: null };

    const { lastInsertRowid } = db.prepare('INSERT INTO analyses (capsule_id, student_id) VALUES (?, ?)')
      .run(capsuleId, studentId);
    return { round, state: 'analyzing', analysisId: Number(lastInsertRowid) };
  });

  router.post('/:id/responses', requireRole('student'), limits.analysis, (req, res) => {
    const { id } = getStudentCapsule(db, req.user, req.params.id);
    const result = submit.immediate(req.user.id, id, parseResponse(req.body));
    if (result.analysisId) queue.enqueue(result.analysisId); // only after the transaction is saved
    res.status(201).json(result);
  });

  // Reads the capsule form. Fields that are not sent keep the value in current, if there is one.
  function parseCapsule(user, body, current) {
    const field = (key, column, parse) => (current && body[key] === undefined ? current[column] : parse(body[key]));
    return {
      classId: field('classId', 'class_id', (id) => {
        if (!Number.isInteger(id)) throw invalid('Bir sınıf seçin.');
        const found = db.prepare('SELECT teacher_id FROM classes WHERE id = ?').get(id);
        if (!found) throw new HttpError(404, 'not_found', 'Sınıf bulunamadı.');
        if (found.teacher_id !== user.id) throw new HttpError(403, 'forbidden', 'Bu sınıfa erişiminiz yok.');
        return id;
      }),
      title: field('title', 'title', (value) => parseText(value, 'Başlık', 120)),
      question: field('question', 'question', (value) => parseText(value, 'Soru', 1000)),
      outcome: field('outcome', 'outcome', (value) => parseText(value, 'Kazanım', 500)),
      keyConcepts: field('keyConcepts', 'key_concepts', parseConcepts),
      opensAt: field('opensOn', 'opens_at', parseOpeningDay),
    };
  }

  // After publishing, both responses must answer the same question, so nothing can change.
  function getDraft(user, id) {
    const capsule = getTeacherCapsule(db, user, id);
    if (capsule.status !== 'draft') throw new HttpError(409, 'not_draft', 'Yayınlanmış kapsül değiştirilemez.');
    return capsule;
  }

  router.post('/', requireRole('teacher'), (req, res) => {
    const { lastInsertRowid } = db.prepare(`
      INSERT INTO capsules (class_id, title, question, outcome, key_concepts, opens_at)
      VALUES (@classId, @title, @question, @outcome, @keyConcepts, @opensAt)
    `).run(parseCapsule(req.user, req.body));
    res.status(201).json(teacherCapsule(lastInsertRowid));
  });

  router.patch('/:id', requireRole('teacher'), (req, res) => {
    const draft = getDraft(req.user, req.params.id);
    db.prepare(`
      UPDATE capsules SET class_id = @classId, title = @title, question = @question, outcome = @outcome,
        key_concepts = @keyConcepts, opens_at = @opensAt
      WHERE id = @id
    `).run({ ...parseCapsule(req.user, req.body, draft), id: draft.id });
    res.json(teacherCapsule(draft.id));
  });

  router.post('/:id/publish', requireRole('teacher'), (req, res) => {
    const draft = getDraft(req.user, req.params.id);
    const time = now().toISOString();
    if (draft.opens_at <= time) throw invalid('Açılış tarihi bugünden sonra olmalı.');
    db.prepare("UPDATE capsules SET status = 'published', published_at = ? WHERE id = ?").run(time, draft.id);
    res.json(teacherCapsule(draft.id));
  });

  router.get('/:id/students', requireRole('teacher'), (req, res) => {
    const { id } = getTeacherCapsule(db, req.user, req.params.id);
    const responses = db.prepare(`
      SELECT student_id, round, text, confidence, submitted_at AS submittedAt
      FROM responses WHERE capsule_id = ? ORDER BY round
    `).all(id);
    const scores = db.prepare(`
      SELECT s.* FROM scores s JOIN analyses a ON a.id = s.analysis_id
      WHERE a.capsule_id = ? AND a.status = 'completed'
    `).all(id);

    const students = db.prepare(`${STUDENT_ROWS} WHERE c.id = ?`).all(id).map((row) => {
      const own = scores.filter((score) => score.analysis_id === row.analysis_id);
      return {
        student: { id: row.student_id, name: row.student_name },
        state: stateOf(row),
        responses: responses
          .filter((response) => response.student_id === row.student_id)
          .map(({ student_id, ...response }) => response),
        analysisId: row.analysis_id,
        result: row.analysis_status === 'completed' ? resultOf(own) : null,
        needsReview: own.filter((score) => visibleScore(score).state === 'in_review').length,
      };
    });
    res.json(students.sort((a, b) => a.student.name.localeCompare(b.student.name, 'tr')));
  });

  return router;
}
