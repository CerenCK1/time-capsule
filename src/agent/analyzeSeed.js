import { demoClasses } from '../db/demoData.js';
import { createQueue } from './queue.js';

export async function analyzeSeed({ db, config }) {
  const queue = createQueue({ db, config });
  const lookup = db.prepare(`
    SELECT c.id AS capsuleId, u.id AS studentId, a.id, a.status
    FROM classes k
    JOIN capsules c ON c.class_id = k.id
    JOIN class_students cs ON cs.class_id = k.id
    JOIN users u ON u.id = cs.student_id
    LEFT JOIN analyses a ON a.capsule_id = c.id AND a.student_id = u.id
    WHERE k.join_code = ? AND c.title = ? AND u.name = ?
      AND u.firebase_uid IS NULL AND u.role = 'student'
  `);
  const prepare = db.transaction((joinCode, title, name) => {
    const row = lookup.get(joinCode, title, name);
    if (!row) throw new Error('Örnek öğrenci bulunamadı. Önce örnek verileri yükleyin.');
    if (row.status === 'completed') return null;
    if (row.status === 'running') throw new Error('Örnek analiz zaten çalışıyor.');
    if (!queue.llmReady) throw new Error('GEMINI_API_KEY gerekli.');
    if (!row.id) {
      return db.prepare('INSERT INTO analyses (capsule_id, student_id) VALUES (?, ?)')
        .run(row.capsuleId, row.studentId).lastInsertRowid;
    }
    if (row.status === 'failed') {
      db.prepare(`
        UPDATE analyses SET status = 'queued', attempt = attempt + 1, error = NULL, finished_at = NULL
        WHERE id = ?
      `).run(row.id);
    }
    return row.id;
  });

  // Preserve seed order so later analyses can see earlier class statistics.
  const work = demoClasses.flatMap(({ joinCode, capsules }) => capsules.map((capsule) => ({ joinCode, ...capsule })));
  for (const { joinCode, title, students } of work) {
    for (const { name } of students) {
      const id = prepare.immediate(joinCode, title, name);
      if (id === null) {
        console.log(`${name} için rapor hazır, atlandı.`);
        continue;
      }
      console.log(`${name} analiz ediliyor.`);
      await queue.enqueue(id);
      const result = db.prepare('SELECT status, error FROM analyses WHERE id = ?').get(id);
      if (result?.status !== 'completed') {
        throw new Error(`${name} için analiz tamamlanamadı. ${result?.error ?? 'Analiz durumunu kontrol edin.'}`);
      }
      console.log(`${name} için rapor kaydedildi.`);
    }
  }
}
