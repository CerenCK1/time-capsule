import { z } from 'zod';

const text = z.string().trim().min(1);
const round = z.int().min(1).max(2);
const empty = z.strictObject({});
const byRound = z.strictObject({ round });

const definitions = {
  get_capsule: ['Soruyu, kazanımı, anahtar kavramları ve sınıf seviyesini getir.', empty],
  get_responses: ['İki yanıtın metnini getir.', empty],
  mark_unscorable: ['Puanlanamayan yanıtın nedenini bildir.', z.strictObject({
    round, reason: z.enum(['bilmiyorum', 'konu_disi']),
  })],
  extract_concepts: ['İki yanıttaki kavramları ve ilişkilerini çıkar.', empty],
  score_response: ['Yanıtı dört ölçütle puanla.', byRound],
  verify_score: ['Bağımsız puanla ve uyuşmazlıkları getir.', byRound],
  resolve_dispute: ['Uyuşmayan ölçütleri üçüncü kez puanla.', byRound],
  compare_responses: ['Doğrulanmış puanları ve kavram değişimlerini karşılaştır.', empty],
  get_class_stats: ['Diğer tamamlanmış analizlerin sınıf istatistiklerini getir.', empty],
  suggest_follow_up: ['Öğretmene tek bir öneri bırak.', z.strictObject({
    kind: z.enum(['takip_sorusu', 'tekrar_etkinligi']), text, reason: text,
  })],
  save_analysis: ['Analizi öğrenciye geri bildirimle tamamla.', z.strictObject({ feedback: text })],
};

export function jsonSchema(schema) {
  const { $schema, ...parameters } = z.toJSONSchema(schema);
  return parameters;
}

export const declarations = Object.entries(definitions).map(([name, [description, schema]]) => ({
  type: 'function', name, description, parameters: jsonSchema(schema),
}));

export function parseArguments(name, args) {
  return definitions[name][1].parse(args);
}

const assessment = z.strictObject({
  score: z.int().min(0).max(100),
  quote: z.string(),
  rationale: text,
});

export function scoringSchema(criteria) {
  return z.strictObject(Object.fromEntries(criteria.map(key => [key, assessment])));
}

const occurrence = z.strictObject({
  status: z.enum(['dogru', 'kismi', 'hatali']),
  quote: text,
}).nullable();

export const conceptSchema = z.strictObject({
  concepts: z.array(z.strictObject({
    name: text, first: occurrence, second: occurrence, misconception: text.nullable(),
  })),
  relations: z.array(z.strictObject({ from: text, to: text, label: text })),
});
