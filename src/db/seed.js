import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../config.js';
import { opensOnToOpensAt } from '../domain/dates.js';
import { HttpError } from '../middleware/errors.js';
import { demoClasses, FIRST_SUBMITTED_AT, PUBLISHED_AT, SECOND_SUBMITTED_AT } from './demoData.js';
import { openDb } from './index.js';

// Never overwrites: a response that is already there stays as it is.
function addResponse(db, capsuleId, studentId, round, [text, confidence]) {
  db.prepare(`
    INSERT INTO responses (capsule_id, student_id, round, text, confidence, submitted_at)
    VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING
  `).run(capsuleId, studentId, round, text, confidence, round === 1 ? FIRST_SUBMITTED_AT : SECOND_SUBMITTED_AT);
}

function enroll(db, classId, studentId) {
  db.prepare('INSERT INTO class_students (class_id, student_id) VALUES (?, ?) ON CONFLICT DO NOTHING')
    .run(classId, studentId);
}

const classIdByCode = (db, joinCode) =>
  db.prepare('SELECT id FROM classes WHERE join_code = ?').pluck().get(joinCode);

const demoCapsuleId = (db, classId, title) =>
  db.prepare('SELECT id FROM capsules WHERE class_id = ? AND title = ?').pluck().get(classId, title);

// Puts a jury student in every demo class with the prepared first responses.
function prepareDemoStudent(db, studentId) {
  for (const { joinCode, capsules } of demoClasses) {
    const classId = classIdByCode(db, joinCode);
    if (!classId) continue; // a database seeded before this class was added
    enroll(db, classId, studentId);
    for (const { title, demoResponse } of capsules) {
      if (demoResponse) addResponse(db, demoCapsuleId(db, classId, title), studentId, 1, demoResponse);
    }
  }
}

function saveFictionalStudent(db, classId, capsuleId, { name, first, second }) {
  let id = db.prepare(`
    SELECT u.id FROM users u JOIN class_students s ON s.student_id = u.id
    WHERE s.class_id = ? AND u.firebase_uid IS NULL AND u.name = ?
  `).pluck().get(classId, name);
  id ??= db.prepare('INSERT INTO users (name) VALUES (?)').run(name).lastInsertRowid;
  enroll(db, classId, id);
  addResponse(db, capsuleId, id, 1, first);
  addResponse(db, capsuleId, id, 2, second);
}

// Creates the demo classes. Safe to run again: it adds what is missing and keeps everyone's progress.
// Writes only responses, never reports: those come from the real agent (--analyze).
export function seed(db, { teacherUids, demoStudentUids }) {
  if (!teacherUids.length) throw new Error('TEACHER_UIDS is empty');
  if (!demoStudentUids.length) throw new Error('DEMO_STUDENT_UIDS is empty');
  const overlap = teacherUids.find((uid) => demoStudentUids.includes(uid));
  if (overlap) throw new Error('A UID is in both TEACHER_UIDS and DEMO_STUDENT_UIDS');

  db.transaction(() => {
    // Matched by UID, never by email: anyone could sign up first with a known email address.
    // A teacher who has already signed in is a student until now, so the role is updated too.
    const saveTeacher = db.prepare(`
      INSERT INTO users (firebase_uid, name, role) VALUES (?, 'Demo Öğretmen', 'teacher')
      ON CONFLICT (firebase_uid) DO UPDATE SET role = 'teacher'
    `);
    for (const uid of teacherUids) saveTeacher.run(uid);
    const userId = db.prepare('SELECT id FROM users WHERE firebase_uid = ?').pluck();

    for (const { name, subject, level, term, joinCode, capsules } of demoClasses) {
      db.prepare(`
        INSERT INTO classes (teacher_id, name, subject, level, term, join_code) VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT (join_code) DO UPDATE SET teacher_id = excluded.teacher_id
      `).run(userId.get(teacherUids[0]), name, subject, level, term, joinCode);
      const classId = classIdByCode(db, joinCode);

      for (const capsule of capsules) {
        let capsuleId = demoCapsuleId(db, classId, capsule.title);
        capsuleId ??= db.prepare(`
          INSERT INTO capsules (class_id, title, question, outcome, key_concepts, opens_at, status, published_at)
          VALUES (?, ?, ?, ?, ?, ?, 'published', ?)
        `).run(classId, capsule.title, capsule.question, capsule.outcome, JSON.stringify(capsule.keyConcepts),
          opensOnToOpensAt(capsule.opensOn), PUBLISHED_AT).lastInsertRowid;
        for (const student of capsule.students) saveFictionalStudent(db, classId, capsuleId, student);
      }
    }

    const saveStudent = db.prepare('INSERT INTO users (firebase_uid, name) VALUES (?, ?) ON CONFLICT DO NOTHING');
    demoStudentUids.forEach((uid, i) => {
      saveStudent.run(uid, `Demo Öğrenci ${i + 1}`);
      prepareDemoStudent(db, userId.get(uid));
    });
  }).immediate();
}

// Deletes what a jury student did in the demo classes and restores the prepared first responses.
// The caller must check that no analysis is running. Other students are refused: their work is real.
export function resetDemoStudent(db, userId, { demoStudentUids }) {
  db.transaction(() => {
    const uid = db.prepare('SELECT firebase_uid FROM users WHERE id = ?').pluck().get(userId);
    const codes = demoClasses.map(({ joinCode }) => joinCode);
    if (!classIdByCode(db, codes[0]) || !demoStudentUids.includes(uid)) {
      throw new HttpError(403, 'forbidden', 'Yalnızca demo hesapları baştan başlayabilir.');
    }
    for (const table of ['analyses', 'responses', 'demo_openings']) {
      db.prepare(`
        DELETE FROM ${table}
        WHERE student_id = ? AND capsule_id IN (
          SELECT c.id FROM capsules c JOIN classes k ON k.id = c.class_id
          WHERE k.join_code IN (SELECT value FROM json_each(?))
        )
      `).run(userId, JSON.stringify(codes));
    }
    prepareDemoStudent(db, userId);
  }).immediate();
}

// npm run seed [-- --analyze]
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const config = loadConfig();
  const db = openDb(config.dbPath);
  seed(db, config);
  console.log(`Demo classes are ready in ${config.dbPath}`);
  if (process.argv.includes('--analyze')) {
    const { analyzeSeed } = await import('../agent/analyzeSeed.js');
    await analyzeSeed({ db, config });
  }
  db.close();
}
