import { HttpError } from '../middleware/errors.js';

const notFound = () => new HttpError(404, 'not_found', 'Kapsül bulunamadı.');
const forbidden = () => new HttpError(403, 'forbidden', 'Bu kapsüle erişiminiz yok.');

function findCapsule(db, id) {
  const capsule = db.prepare(`
    SELECT c.*, k.teacher_id, k.name AS class_name, k.subject, k.level
    FROM capsules c
    JOIN classes k ON k.id = c.class_id
    WHERE c.id = ?
  `).get(Number(id));
  if (!capsule) throw notFound();
  return capsule;
}

// Returns the capsule row plus teacher_id, class_name, subject and level.
export function getTeacherCapsule(db, user, id) {
  const capsule = findCapsule(db, id);
  if (user.role !== 'teacher' || capsule.teacher_id !== user.id) throw forbidden();
  return capsule;
}

// Same row for a student of the class. Drafts look like they do not exist.
export function getStudentCapsule(db, user, id) {
  const capsule = findCapsule(db, id);
  if (capsule.status !== 'published') throw notFound();
  const member = db.prepare('SELECT 1 FROM class_students WHERE class_id = ? AND student_id = ?')
    .get(capsule.class_id, user.id);
  if (user.role !== 'student' || !member) throw forbidden();
  return capsule;
}
