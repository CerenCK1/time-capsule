import { classStats } from '../db/classStats.js';
import { findQuote } from '../domain/quotes.js';
import { combineScores, resolveScores, conceptChange, visibleScore } from '../domain/scoring.js';
import { conceptPrompt, rubric, scoringPrompt } from './prompts.js';
import { conceptSchema, declarations, jsonSchema, parseArguments, scoringSchema } from './schemas.js';

const criteria = Object.keys(rubric);

function evidence(text, quote) {
  const match = findQuote(text, quote);
  if (!match) throw new Error('Alıntı yanıtta bulunamadı.');
  return match.text;
}

function loadContext(db, analysisId) {
  const analysis = db.prepare('SELECT capsule_id, student_id, attempt FROM analyses WHERE id = ?')
    .get(analysisId);
  if (!analysis) throw new Error('Analiz bulunamadı.');
  const { capsule_id: capsuleId, student_id: studentId, attempt } = analysis;
  const capsule = db.prepare(`
    SELECT c.question, c.outcome, c.key_concepts AS keyConcepts, cl.level
    FROM capsules c JOIN classes cl ON cl.id = c.class_id WHERE c.id = ?
  `).get(capsuleId);
  capsule.keyConcepts = JSON.parse(capsule.keyConcepts);
  const texts = db.prepare(`
    SELECT text FROM responses WHERE capsule_id = ? AND student_id = ? ORDER BY round
  `).pluck().all(capsuleId, studentId);
  if (texts.length !== 2) throw new Error('İki yanıt gerekli.');
  return { capsuleId, attempt, capsule, responses: { first: texts[0], second: texts[1] } };
}

function checkedConcepts(output, responses) {
  const names = new Set();
  const concepts = output.concepts.map(concept => {
    const { name, first, second } = concept;
    if (names.has(name) || (!first && !second)) throw new Error('Kavram tekrarlı veya kanıtsız.');
    names.add(name);
    for (const side of ['first', 'second']) {
      const item = concept[side];
      if (item) item.quote = evidence(responses[side], item.quote);
    }
    return { ...concept, change: conceptChange(first?.status, second?.status) };
  });
  for (const { from, to } of output.relations) {
    if (!names.has(from) || !names.has(to)) throw new Error('İlişkide bilinmeyen kavram var.');
  }
  return { concepts, relations: output.relations };
}

function save(db, { analysisId, attempt, scores, extraction, suggestion, feedback, model }) {
  db.transaction(() => {
    const update = db.prepare(`
      UPDATE analyses SET status = 'completed', feedback = ?, relations = ?, model = COALESCE(?, model),
        error = NULL, finished_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
      WHERE id = ? AND attempt = ? AND status = 'running'
    `).run(feedback, JSON.stringify(extraction.relations), model, analysisId, attempt);
    if (!update.changes) throw new Error('Analiz artık çalışmıyor.');

    const insertScore = db.prepare(`
      INSERT INTO scores (analysis_id, round, criterion, ai_score, reliability, quote, rationale)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const [round, rows] of scores) {
      for (const key of criteria) {
        const { score, reliability, quote, rationale } = rows[key];
        insertScore.run(analysisId, round, key, score, reliability, quote, rationale);
      }
    }
    const insertConcept = db.prepare(`
      INSERT INTO concepts (analysis_id, name, first_status, first_quote, second_status,
        second_quote, misconception, change) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const { name, first, second, misconception, change } of extraction.concepts) {
      insertConcept.run(analysisId, name, first?.status ?? null, first?.quote ?? null,
        second?.status ?? null, second?.quote ?? null, misconception, change);
    }
    db.prepare('INSERT INTO suggestions (analysis_id, kind, text, reason) VALUES (?, ?, ?, ?)')
      .run(analysisId, suggestion.kind, suggestion.text, suggestion.reason);
  })();
}

// C5 creates one tool set per running attempt and awaits handlers sequentially.
export function createTools({ db, llm, run = {}, analysisId = run.analysisId, model = null }) {
  const { capsuleId, attempt, capsule, responses } = loadContext(db, analysisId);
  const drafts = new Map();
  const scores = new Map();
  const disputes = new Map();
  let extraction;
  let suggestion;

  async function generate(system, input, schema) {
    const output = await llm.structured({ system, input: JSON.stringify(input), schema: jsonSchema(schema) });
    return schema.parse(output);
  }

  async function assess(round, keys) {
    const response = round === 1 ? responses.first : responses.second;
    const selected = Object.fromEntries(keys.map(key => [key, rubric[key]]));
    const result = await generate(scoringPrompt, { ...capsule, rubric: selected, response }, scoringSchema(keys));
    for (const item of Object.values(result)) {
      if (item.score === 0 && item.quote.trim()) throw new Error('Sıfır puan için alıntıyı boş bırak.');
      item.quote = item.score === 0 ? null : evidence(response, item.quote);
    }
    return result;
  }

  function requireComplete() {
    if (scores.size !== 2 || !extraction) throw new Error('İki yanıtı doğrula ve kavramları çıkar.');
  }

  const actions = {
    get_capsule: () => capsule,
    get_responses: () => responses,
    get_class_stats: () => classStats(db, capsuleId, analysisId),

    mark_unscorable({ round, reason }) {
      if (scores.has(round) || drafts.has(round)) throw new Error('Yanıt zaten puanlandı.');
      const unknown = reason === 'bilmiyorum';
      const rows = Object.fromEntries(criteria.map(key => [key, {
        score: unknown ? 0 : null, reliability: unknown ? 'normal' : 'dusuk',
        quote: null, rationale: unknown ? 'Yanıt bilinmiyor.' : 'Yanıt konu dışı.',
      }]));
      scores.set(round, rows);
      return rows;
    },

    async extract_concepts() {
      if (extraction) return extraction;
      const previousNames = db.prepare(`
        SELECT DISTINCT c.name FROM concepts c JOIN analyses a ON c.analysis_id = a.id
        WHERE a.capsule_id = ? AND a.status = 'completed' ORDER BY c.name
      `).pluck().all(capsuleId);
      const output = await generate(conceptPrompt, { ...capsule, ...responses, previousNames }, conceptSchema);
      extraction = checkedConcepts(output, responses);
      return extraction;
    },

    async score_response({ round }) {
      if (scores.has(round) || drafts.has(round)) throw new Error('Yanıt zaten puanlandı.');
      const draft = await assess(round, criteria);
      drafts.set(round, draft);
      return draft;
    },

    async verify_score({ round }) {
      const first = drafts.get(round);
      if (!first || scores.has(round)) throw new Error('Doğrulanacak puan yok.');
      const second = await assess(round, criteria);
      const conflicts = [];
      const rows = {};
      for (const key of criteria) {
        const a = first[key];
        const b = second[key];
        const combined = combineScores(a.score, b.score);
        if (combined.reliability === 'dusuk') {
          conflicts.push({ criterion: key, first: a, second: b });
        }
        const proof = a.quote ? a : b;
        rows[key] = {
          ...combined,
          quote: combined.score === 0 ? null : proof.quote,
          rationale: combined.score === null ? [a.rationale, b.rationale].join(' / ') : proof.rationale,
        };
      }
      scores.set(round, rows);
      if (conflicts.length) disputes.set(round, conflicts);
      return { scores: rows, disputes: conflicts };
    },

    async resolve_dispute({ round }) {
      const conflicts = disputes.get(round);
      if (!conflicts) throw new Error('Çözülecek uyuşmazlık yok.');
      const third = await assess(round, conflicts.map(item => item.criterion));
      const rows = scores.get(round);
      for (const { criterion, first, second } of conflicts) {
        const last = third[criterion];
        const result = resolveScores(first.score, second.score, last.score);
        const proof = [last, first, second].find(item => item.score === result.score);
        rows[criterion] = { ...proof, ...result };
      }
      disputes.delete(round);
      return rows;
    },

    compare_responses() {
      requireComplete();
      const changes = criteria.map(criterion => {
        const [first, second] = [1, 2].map(round => {
          const { score, reliability } = scores.get(round)[criterion];
          return visibleScore({ ai_score: score, reliability }).value;
        });
        const difference = first === null || second === null ? null : second - first;
        return { criterion, first, second, difference };
      });
      const { concepts } = extraction;
      const persistent = concepts.filter(c => c.first?.status === 'hatali' && c.second?.status === 'hatali');
      return { changes, concepts, persistent };
    },

    suggest_follow_up(args) {
      if (suggestion) throw new Error('Öneri zaten hazır.');
      suggestion = args;
      return { ok: true };
    },

    save_analysis({ feedback }) {
      requireComplete();
      if (!suggestion) throw new Error('Öğretmen için öneri gerekli.');
      save(db, { analysisId, attempt, scores, extraction, suggestion, feedback, model });
      run.saved = true;
      return { saved: true };
    },
  };

  const handlers = Object.create(null);
  for (const [name, action] of Object.entries(actions)) {
    handlers[name] = async (args = {}) => {
      if (run.saved) throw new Error('Analiz zaten kaydedildi.');
      return action(parseArguments(name, args));
    };
  }
  return { declarations, handlers, run };
}
