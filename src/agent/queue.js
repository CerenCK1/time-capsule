import { createLlm } from './gemini.js';
import { createTools } from './tools.js';
import { AnalysisLimitError, runAnalysis } from './run.js';

const MAX_ACTIVE = 2;
const MAX_ATTEMPTS = 3;

export function createQueue({ db, config, llm = createLlm({
  apiKey: config.geminiApiKey, backupKeys: config.geminiBackupKeys, model: config.geminiModel,
}) }) {
  const pending = [];
  const jobs = new Map();
  let active = 0;

  async function processAnalysis(analysisId) {
    const run = db.prepare(`
      UPDATE analyses SET status = 'running', error = NULL, finished_at = NULL
      WHERE id = ? AND status = 'queued' RETURNING id AS analysisId, attempt
    `).get(analysisId);
    if (!run) return;
    try {
      if (!llm) throw new Error('Gemini anahtarı eksik.');
      const tools = createTools({ db, run, llm, model: config.geminiModel });
      await runAnalysis({ db, run, llm, tools });
    } catch (error) {
      const message = !llm || error instanceof AnalysisLimitError
        ? error.message : 'Analiz tamamlanamadı. Yeniden deneyin.';
      db.prepare(`
        UPDATE analyses SET status = 'failed', error = ?, finished_at = ?
        WHERE id = ? AND attempt = ? AND status = 'running'
      `).run(message, new Date().toISOString(), analysisId, run.attempt);
    }
  }

  function drain() {
    while (active < MAX_ACTIVE && pending.length) {
      const id = pending.shift();
      active++;
      processAnalysis(id).catch(() => {
        console.error('Analiz durumu veritabanına yazılamadı.');
      }).finally(() => {
        active--;
        jobs.get(id).resolve();
        jobs.delete(id);
        drain();
      });
    }
  }

  function enqueue(id) {
    if (!jobs.has(id)) {
      jobs.set(id, Promise.withResolvers());
      pending.push(id);
      queueMicrotask(drain);
    }
    return jobs.get(id).promise;
  }

  function resume() {
    // A queued job has not started yet. Only interrupted runs consume an attempt.
    const ids = db.transaction(() => {
      const now = new Date().toISOString();
      db.prepare(`
        UPDATE analysis_steps SET status = 'error', finished_at = ?
        WHERE status = 'running' AND analysis_id IN (SELECT id FROM analyses WHERE status = 'running')
      `).run(now);
      db.prepare(`
        UPDATE analyses SET status = 'failed', finished_at = ?, error = 'Deneme sınırına ulaşıldı.'
        WHERE status = 'running' AND attempt >= ?
      `).run(now, MAX_ATTEMPTS);
      db.prepare("UPDATE analyses SET status = 'queued', attempt = attempt + 1 WHERE status = 'running'").run();
      return db.prepare("SELECT id FROM analyses WHERE status = 'queued' ORDER BY id").pluck().all();
    })();
    return Promise.all(ids.map(enqueue));
  }

  return { llmReady: Boolean(llm), enqueue, resume };
}
