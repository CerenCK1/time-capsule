import { agentPrompt } from './prompts.js';

const MAX_TURNS = 14;
const MAX_RUN_MS = 120_000;

const startMessage = `Analizi başlat. Aynı turdaki araçlar verdiğin sırayla çalışır.
İlk turda get_capsule ve get_responses çağır. Yanıtları okuduktan sonra aynı turda
mark_unscorable gerekenleri işaretle, extract_concepts çağır ve puanlanabilir her yanıt
için önce score_response, ardından verify_score çağır. Doğrulama sonuçlarını incele.
Önerin hazır olduğunda suggest_follow_up ve save_analysis araçlarını aynı turda sırayla çağır.`;

const labels = {
  get_capsule: 'Soru ve kazanım okunuyor',
  get_responses: 'Yanıtlar okunuyor',
  extract_concepts: 'Kavramlar inceleniyor',
  compare_responses: 'Yanıtlar karşılaştırılıyor',
  get_class_stats: 'Sınıf sonuçları inceleniyor',
  suggest_follow_up: 'Öğretmene öneri hazırlanıyor',
  save_analysis: 'Rapor kaydediliyor',
};

function labelFor({ name, arguments: args }) {
  const answer = args?.round === 1 ? 'İlk yanıt' : args?.round === 2 ? 'İkinci yanıt' : 'Yanıt';
  switch (name) {
    case 'mark_unscorable': return answer + ' için değerlendirme durumu belirleniyor';
    case 'score_response': return answer + ' puanlanıyor';
    case 'verify_score': return answer + ' için puanlar doğrulanıyor';
    case 'resolve_dispute': return answer + ' için puan farkları inceleniyor';
    default: return Object.hasOwn(labels, name) ? labels[name] : 'İşlem kontrol ediliyor';
  }
}

export class AnalysisLimitError extends Error {}

function toolError(error) {
  if (error.name === 'ZodError') return 'Alanlar geçersiz. Araç şemasını kontrol et.';
  // Only application errors are intended for the agent, never SDK or database diagnostics.
  if (error.constructor === Error) return error.message;
  return 'Araç çalıştırılamadı. Girdiyi kontrol edip yeniden dene.';
}

export async function runAnalysis({ db, run, llm, tools, system = agentPrompt, now = Date.now }) {
  const history = [{ type: 'user_input', content: [{ type: 'text', text: startMessage }] }];
  const deadline = now() + MAX_RUN_MS;
  const limit = new AnalysisLimitError('Analiz süre sınırına ulaştı.');
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(limit), MAX_RUN_MS);
  });
  function checkTime() {
    if (now() >= deadline) throw limit;
  }

  let seq = 0;
  async function execute(call) {
    const { lastInsertRowid } = db.prepare(`
      INSERT INTO analysis_steps (analysis_id, attempt, seq, tool, label, status, started_at)
      VALUES (?, ?, ?, ?, ?, 'running', ?)
    `).run(run.analysisId, run.attempt, ++seq, call.name, labelFor(call), new Date(now()).toISOString());
    let data;
    let status = 'ok';
    try {
      const handler = tools.handlers[call.name];
      if (!Object.hasOwn(tools.handlers, call.name)) throw new Error('Bilinmeyen araç.');
      data = await Promise.race([handler(call.arguments), timeout]);
    } catch (error) {
      status = 'error';
      data = { error: error === limit ? limit.message : toolError(error) };
      if (error === limit) throw error;
    } finally {
      db.prepare('UPDATE analysis_steps SET status = ?, detail = ?, finished_at = ? WHERE id = ?')
        .run(status, JSON.stringify(data), new Date(now()).toISOString(), lastInsertRowid);
    }
    return {
      type: 'function_result', name: call.name, call_id: call.id, is_error: status === 'error',
      result: [{ type: 'text', text: JSON.stringify(data) }],
    };
  }

  try {
    for (let turn = 0; turn < MAX_TURNS; turn++) {
      checkTime();
      const steps = await Promise.race([
        llm.agentTurn({ system, history, tools: tools.declarations }), timeout,
      ]);
      history.push(...steps);
      for (const call of steps) {
        if (call.type !== 'function_call') continue;
        checkTime();
        history.push(await execute(call));
        if (run.saved) return;
      }
    }
    throw new AnalysisLimitError('Analiz tur sınırına ulaştı.');
  } finally {
    clearTimeout(timer);
  }
}
