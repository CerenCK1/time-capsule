import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getStudentCapsule, getTeacherCapsule } from '../src/db/access.js';
import { openDb } from '../src/db/index.js';

test('openDb creates the file once and keeps its data when reopened', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'time-capsule-'));
  t.after(() => rmSync(dir, { recursive: true }));
  const path = join(dir, 'nested', 'app.db');

  const first = openDb(path);
  first.prepare("INSERT INTO users (name) VALUES ('Ada')").run();
  first.close();

  const db = openDb(path);
  t.after(() => db.close());
  assert.equal(db.prepare('SELECT name FROM users').get().name, 'Ada');
  assert.equal(db.pragma('foreign_keys', { simple: true }), 1);
  assert.equal(db.pragma('journal_mode', { simple: true }), 'wal');
  assert.equal(db.pragma('busy_timeout', { simple: true }), 5000);
});

test('capsules are only visible to their own teacher and students', () => {
  const db = openDb(':memory:');
  db.exec(`
    INSERT INTO users (id, name, role) VALUES
      (1, 'T1', 'teacher'), (2, 'T2', 'teacher'), (3, 'S1', 'student'), (4, 'S2', 'student');
    INSERT INTO classes (id, teacher_id, name, subject, level, join_code)
      VALUES (1, 1, '9-A', 'Coğrafya', '9. sınıf', 'KOD');
    INSERT INTO class_students (class_id, student_id) VALUES (1, 3);
    INSERT INTO capsules (id, class_id, title, question, outcome, opens_at, status) VALUES
      (1, 1, 'Yayında', 'S', 'K', '2026-12-18T21:00:00.000Z', 'published'),
      (2, 1, 'Taslak', 'S', 'K', '2026-12-18T21:00:00.000Z', 'draft');
  `);
  const [teacher, otherTeacher, student, otherStudent] = db.prepare('SELECT * FROM users ORDER BY id').all();
  const forbidden = { status: 403, code: 'forbidden' };
  const notFound = { status: 404, code: 'not_found' };

  assert.equal(getTeacherCapsule(db, teacher, '1').class_name, '9-A');
  assert.equal(getTeacherCapsule(db, teacher, 2).status, 'draft');
  assert.throws(() => getTeacherCapsule(db, otherTeacher, 1), forbidden);
  assert.throws(() => getTeacherCapsule(db, student, 1), forbidden);
  assert.throws(() => getTeacherCapsule(db, teacher, 99), notFound);
  assert.throws(() => getTeacherCapsule(db, teacher, 'abc'), notFound);

  assert.equal(getStudentCapsule(db, student, 1).title, 'Yayında');
  assert.throws(() => getStudentCapsule(db, otherStudent, 1), forbidden);
  assert.throws(() => getStudentCapsule(db, teacher, 1), forbidden);
  assert.throws(() => getStudentCapsule(db, student, 2), notFound);
});
