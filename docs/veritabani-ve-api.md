# Veritabanı ve API

Bu dosya arayüz, API ve agent'ın ortak sözleşmesidir. Bir alan adı değişecekse önce burada değişir, sonra kodda. Durumların anlamı [mimari.md](mimari.md#3-kapsül-ve-öğrenci-durumları) dosyasındadır.

## Veritabanı

Dosya yeri `DB_PATH` ile verilir. Bağlantı açılınca `journal_mode = WAL`, `foreign_keys = ON` ve `busy_timeout = 5000` ayarlanır. Tablolar yoksa `src/db/schema.sql` bir kez çalıştırılır.

Hackathon boyunca migration yazmıyoruz. Şema değişirse demo veritabanı silinir ve seed yeniden çalıştırılır.

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE users (
  id           INTEGER PRIMARY KEY,
  firebase_uid TEXT UNIQUE,                       -- kurgusal öğrencilerde NULL
  name         TEXT NOT NULL DEFAULT '',
  email        TEXT,
  role         TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('teacher', 'student')),
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE classes (
  id         INTEGER PRIMARY KEY,
  teacher_id INTEGER NOT NULL REFERENCES users(id),
  name       TEXT NOT NULL,                       -- "9-A"
  subject    TEXT NOT NULL,                       -- "Coğrafya"
  level      TEXT NOT NULL,                       -- "9. sınıf", puanlamaya gider
  term       TEXT,
  join_code  TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE class_students (
  class_id   INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (class_id, student_id)
);

CREATE TABLE capsules (
  id           INTEGER PRIMARY KEY,
  class_id     INTEGER NOT NULL REFERENCES classes(id),
  title        TEXT NOT NULL,
  question     TEXT NOT NULL,
  outcome      TEXT NOT NULL,                     -- beklenen kazanım
  key_concepts TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(key_concepts)),
  opens_at     TEXT NOT NULL,                     -- UTC, ISO 8601
  status       TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TEXT,
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE responses (
  id           INTEGER PRIMARY KEY,
  capsule_id   INTEGER NOT NULL REFERENCES capsules(id),
  student_id   INTEGER NOT NULL REFERENCES users(id),
  round        INTEGER NOT NULL CHECK (round IN (1, 2)),
  text         TEXT NOT NULL CHECK (length(text) BETWEEN 1 AND 4000),
  confidence   INTEGER NOT NULL CHECK (confidence BETWEEN 0 AND 100),
  submitted_at TEXT NOT NULL,
  UNIQUE (capsule_id, student_id, round)          -- çift gönderim ikinci kayıt açamaz
);

-- Yalnızca demo modunda: bu öğrenci için açılış günü gelmiş sayılır.
CREATE TABLE demo_openings (
  capsule_id INTEGER NOT NULL REFERENCES capsules(id),
  student_id INTEGER NOT NULL REFERENCES users(id),
  PRIMARY KEY (capsule_id, student_id)
);

CREATE TABLE analyses (
  id          INTEGER PRIMARY KEY,
  capsule_id  INTEGER NOT NULL REFERENCES capsules(id),
  student_id  INTEGER NOT NULL REFERENCES users(id),
  status      TEXT NOT NULL DEFAULT 'queued'
              CHECK (status IN ('queued', 'running', 'completed', 'failed')),
  attempt     INTEGER NOT NULL DEFAULT 1,
  feedback    TEXT,                               -- öğrenciye yazılan geri bildirim
  relations   TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(relations)),  -- bilgi ağı için
  model       TEXT,
  error       TEXT,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  finished_at TEXT,
  UNIQUE (capsule_id, student_id)
);

-- Agent'ın her araç çağrısı. Canlı gösterim ve "Bu rapor nasıl hazırlandı?" buradan okunur.
CREATE TABLE analysis_steps (
  id          INTEGER PRIMARY KEY,
  analysis_id INTEGER NOT NULL REFERENCES analyses(id) ON DELETE CASCADE,
  attempt     INTEGER NOT NULL,
  seq         INTEGER NOT NULL,
  tool        TEXT NOT NULL,
  label       TEXT NOT NULL,                      -- öğrenci de görür: "İkinci yanıt puanlanıyor"
  status      TEXT NOT NULL CHECK (status IN ('running', 'ok', 'error')),
  detail      TEXT CHECK (detail IS NULL OR json_valid(detail)),  -- yalnızca öğretmen görür
  started_at  TEXT NOT NULL,
  finished_at TEXT,
  UNIQUE (analysis_id, attempt, seq)
);

CREATE TABLE scores (
  id            INTEGER PRIMARY KEY,
  analysis_id   INTEGER NOT NULL REFERENCES analyses(id) ON DELETE CASCADE,
  round         INTEGER NOT NULL CHECK (round IN (1, 2)),
  criterion     TEXT NOT NULL CHECK (criterion IN
                ('kavramsal_bilgi', 'neden_sonuc', 'terim_kullanimi', 'aciklama_yeterliligi')),
  ai_score      INTEGER CHECK (ai_score BETWEEN 0 AND 100),  -- NULL: değerlendirilemedi
  reliability   TEXT NOT NULL CHECK (reliability IN ('normal', 'dusuk')),
  quote         TEXT,
  rationale     TEXT,
  teacher_score INTEGER CHECK (teacher_score BETWEEN 0 AND 100),
  teacher_note  TEXT,
  reviewed_at   TEXT,
  UNIQUE (analysis_id, round, criterion)
);

CREATE TABLE concepts (
  id            INTEGER PRIMARY KEY,
  analysis_id   INTEGER NOT NULL REFERENCES analyses(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,                    -- "sera etkisi"
  first_status  TEXT CHECK (first_status IN ('dogru', 'kismi', 'hatali')),   -- NULL: ilk yanıtta yok
  first_quote   TEXT,
  second_status TEXT CHECK (second_status IN ('dogru', 'kismi', 'hatali')),  -- NULL: ikinci yanıtta yok
  second_quote  TEXT,
  misconception TEXT,                             -- hatalıysa yanlışın kısa ifadesi
  change        TEXT NOT NULL CHECK (change IN
                ('yeni', 'ilerledi', 'korundu', 'suruyor', 'geriledi', 'kayboldu')),
  CHECK (first_status IS NOT NULL OR second_status IS NOT NULL),
  UNIQUE (analysis_id, name)
);

-- Agent önerir, öğretmen karar verir.
CREATE TABLE suggestions (
  id          INTEGER PRIMARY KEY,
  analysis_id INTEGER NOT NULL REFERENCES analyses(id) ON DELETE CASCADE,
  kind        TEXT NOT NULL CHECK (kind IN ('takip_sorusu', 'tekrar_etkinligi')),
  text        TEXT NOT NULL,
  reason      TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'bekliyor' CHECK (status IN ('bekliyor', 'kabul', 'ret')),
  decided_at  TEXT,
  UNIQUE (analysis_id)
);

CREATE INDEX idx_class_students_student ON class_students(student_id);
CREATE INDEX idx_capsules_class         ON capsules(class_id);
CREATE INDEX idx_responses_student      ON responses(student_id);
CREATE INDEX idx_analyses_status        ON analyses(status);
```

Saklanmayan, her okumada hesaplanan değerler:

| Değer | Nasıl hesaplanır? |
|---|---|
| Öğrencinin durumu | `studentState()`: yanıtlar, açılış günü ve analiz |
| Görünen puan | Öğretmenin puanı varsa o, yoksa yapay zekânın puanı. Düşük güvenli puan onaylanana kadar öğrenciye gösterilmez. |
| Yeterlilik | İki yanıtta da görünen ölçütlerin ortalaması |
| Sonuç (`result`) | Yeterlilik farkı en az 10 ise `gelisti`, en fazla -10 ise `geriledi`, arası `degismedi`. İki yanıtta da görünen ölçüt yoksa: onay bekleyen puan varsa `inceleniyor`, yoksa `degerlendirilemedi`. |
| Katılım oranı | İlk yanıtı verenlerin sınıf mevcuduna oranı |

Sınıf özetindeki en yaygın süren yanlışlar, yani iki yanıtta da hatalı olan kavramlar:

```sql
SELECT c.name, c.misconception, COUNT(*) AS students
FROM concepts c
JOIN analyses a ON a.id = c.analysis_id
WHERE a.capsule_id = ? AND a.status = 'completed'
  AND c.first_status = 'hatali' AND c.second_status = 'hatali'
GROUP BY c.name
ORDER BY students DESC
LIMIT 3;
```

## API kuralları

- `/api` altındaki her istek `Authorization: Bearer <Firebase ID token>` ister. Arayüzde `apiFetch()` bunu kendisi ekler.
- İlk girişte `GET /api/me`, kullanıcıyı `student` rolüyle kaydeder. Öğretmen rolünü yalnızca seed verir.
- Alan adları `camelCase`, veritabanı sütunları `snake_case` yazılır.
- Hatalar hep aynı biçimdedir: `{ "error": "Kullanıcıya gösterilecek cümle", "code": "already_submitted" }`

| HTTP | `code` | Ne zaman? |
|---|---|---|
| 400 | `invalid_input` | Eksik alan, 0-100 dışında eminlik, 4000 karakterden uzun yanıt |
| 401 | `unauthenticated` | Token yok veya geçersiz |
| 403 | `forbidden` | Rol uygun değil ya da kaynak başkasına ait |
| 404 | `not_found` | Kayıt yok, öğrenci için taslak kapsül de buna girer |
| 409 | `already_submitted`, `not_open`, `missed`, `not_draft`, `not_locked`, `analysis_running` | İşlem bu durumda yapılamaz |
| 429 | `rate_limited` | Saatte 30 yanıt veya yeniden deneme, dakikada 10 sınıf kodu denemesi aşıldı |

## API uçları

### Hesap ve sınıf

| Metot ve yol | Kim | Ne yapar? |
|---|---|---|
| `GET /api/me` | Herkes | `{ id, name, email, role, demo }` döner |
| `PATCH /api/me` | Herkes | `{ name }` ile adı kaydeder. Kayıt formu hesabı açtıktan sonra bunu çağırır. |
| `GET /api/classes` | Herkes | Öğretmenin sınıfları veya öğrencinin katıldığı sınıflar |
| `POST /api/classes/join` | Öğrenci | `{ code }` ile sınıfa katılır |

### Kapsül ve yanıt

| Metot ve yol | Kim | Ne yapar? |
|---|---|---|
| `GET /api/capsules` | Herkes | Öğrenciye kendi durumuyla, öğretmene sayaçlarla liste |
| `POST /api/capsules` | Öğretmen | Taslak oluşturur: `{ classId, title, question, outcome, keyConcepts, opensOn }` |
| `PATCH /api/capsules/:id` | Öğretmen | Yalnızca taslağı değiştirir |
| `POST /api/capsules/:id/publish` | Öğretmen | Yayınlar. Bundan sonra soru, kazanım ve kavramlar değişmez. |
| `GET /api/capsules/:id` | Herkes | Ayrıntı. Öğrenciye `state` döner, ilk yanıtın metni ancak ikinci yanıttan sonra gelir. |
| `POST /api/capsules/:id/responses` | Öğrenci | `{ text, confidence }` gönderir. Sunucu yanıtın kaçıncı olduğunu kendisi belirler: `{ round, state, analysisId }` |
| `GET /api/capsules/:id/students` | Öğretmen | Öğrenciler, durumları ve rapor bağlantıları |
| `GET /api/capsules/:id/summary` | Öğretmen | Sınıf özeti |

### Analiz ve öğretmen kararı

| Metot ve yol | Kim | Ne yapar? |
|---|---|---|
| `GET /api/analyses/:id` | Herkes | Durum, adımlar ve rapor. Alanlar role göre değişir. |
| `POST /api/analyses/:id/retry` | Herkes | `failed` durumundaki analizi yeniden kuyruğa koyar |
| `GET /api/reviews` | Öğretmen | Onay bekleyen düşük güvenli puanlar |
| `PATCH /api/scores/:id` | Öğretmen | `{ score?, note? }`: puan verilirse düzeltir, verilmezse yapay zekânın puanını onaylar. Konu dışı yanıtta onaylanacak puan yoktur, puan verilmezse ölçüt değerlendirilmemiş kalır. |
| `PATCH /api/suggestions/:id` | Öğretmen | `{ status: "kabul" }` veya `{ status: "ret" }` |

### Demo

`DEMO_MODE` kapalıysa bu uçlar `404` döner.

| Metot ve yol | Kim | Ne yapar? |
|---|---|---|
| `POST /api/demo/open` | Herkes | `{ capsuleId, studentId? }`: o öğrenci için açılış gününü gelmiş sayar. Öğrenci yalnızca kendisi için kullanabilir. Durum `locked` değilse `409` döner. |
| `GET /api/demo/sample/:capsuleId` | Öğrenci | Formu dolduracak hazır cevap. Turu sunucu belirler. Yanıt verilemeyen durumda `409`, hazır cevap yoksa `404` döner. |
| `POST /api/demo/reset` | Herkes | Öğrenci kendi demo kaydını, öğretmen sınıfındaki onay ve öneri kararlarını ilk hâline döndürür. Analiz sürerken `409` döner. |

**Süre kalırsa:** `POST /api/classes` (sınıf oluşturma), `GET /api/students/:id/knowledge-map` (bilgi ağı).
**Sonraki sürüm:** `GET /api/students/:id/progress` (dönem boyunca gelişim).

## Örnek yanıtlar

Arayüz, API hazır olmadan bu örneklerle geliştirilebilir.

`GET /api/me` ve `PATCH /api/me`. `demo`, sunucuda demo modunun açık olup olmadığıdır:

```json
{ "id": 7, "name": "Deniz Ak", "email": "deniz@example.com", "role": "student", "demo": true }
```

`GET /api/classes`, öğretmen. Öğrenciye `joinCode` ve `studentCount` dönmez. `POST /api/classes/join` aynı biçimde tek sınıf döner:

```json
[
  { "id": 1, "name": "9-A", "subject": "Coğrafya", "level": "9. sınıf", "term": "2026-2027 Güz", "joinCode": "IKLIM9", "studentCount": 8 }
]
```

`GET /api/capsules/1`, öğrenci. `responses`, ikinci yanıt kaydedilene kadar boştur:

```json
{
  "id": 1,
  "title": "İklim Değişikliği",
  "className": "9-A",
  "subject": "Coğrafya",
  "question": "Küresel ısınma neden oluşur?",
  "state": "ready",
  "opensAt": "2026-12-18T21:00:00.000Z",
  "firstSubmittedAt": "2026-09-19T08:10:00.000Z",
  "responses": [],
  "analysisId": null
}
```

`GET /api/capsules/1`, öğretmen. `POST /api/capsules`, `PATCH /api/capsules/:id` ve `publish` de bunu döner:

```json
{
  "id": 1,
  "classId": 1,
  "title": "İklim Değişikliği",
  "className": "9-A",
  "subject": "Coğrafya",
  "question": "Küresel ısınma neden oluşur?",
  "outcome": "Sera etkisini neden-sonuç ilişkisiyle açıklayabilme",
  "keyConcepts": ["karbondioksit", "atmosfer", "sera gazı"],
  "status": "published",
  "opensOn": "2026-12-19",
  "opensAt": "2026-12-18T21:00:00.000Z",
  "counts": { "students": 8, "first": 7, "second": 6, "completed": 6, "needsReview": 2 }
}
```

`POST /api/capsules/1/responses`, `201`. İlk yanıtta `state` `locked`, `analysisId` `null` olur:

```json
{ "round": 2, "state": "analyzing", "analysisId": 12 }
```

`GET /api/capsules/1/students`, öğretmen. Analiz bitmediyse `result` `null` olur:

```json
[
  {
    "student": { "id": 9, "name": "Elif Aydın" },
    "state": "completed",
    "responses": [
      { "round": 1, "text": "Hava çok kirlendiği için dünya ısınıyor.", "confidence": 60, "submittedAt": "2026-09-19T08:10:00.000Z" }
    ],
    "analysisId": 12,
    "result": "gelisti",
    "needsReview": 0
  }
]
```

`GET /api/reviews`, öğretmen. Konu dışı yanıtta `aiValue` ve `quote` `null` olur:

```json
[
  {
    "scoreId": 41,
    "analysisId": 12,
    "capsule": { "id": 1, "title": "İklim Değişikliği" },
    "student": { "id": 9, "name": "Elif Aydın" },
    "round": 2,
    "criterion": "terim_kullanimi",
    "aiValue": 60,
    "rationale": "Sera gazı terimi geçiyor ama ne yaptığı açık değil.",
    "quote": "Karbondioksit bir sera gazı olduğu için"
  }
]
```

Diğer uçların kısa yanıtları:

| Uç | Yanıt |
|---|---|
| `PATCH /api/scores/:id` | `{ "scoreId": 41, "teacherValue": 75, "note": "Açıklaması yeterli.", "reviewedAt": "2026-12-19T15:20:00.000Z" }` |
| `PATCH /api/suggestions/:id` | `{ "id": 4, "status": "kabul" }` |
| `POST /api/analyses/:id/retry` | `202`, `{ "analysisId": 12, "status": "queued" }` |
| `POST /api/demo/open` | `{ "state": "ready" }` |
| `GET /api/demo/sample/:capsuleId` | `{ "text": "...", "confidence": 85 }` |
| `POST /api/demo/reset` | `{ "ok": true }` |

`GET /api/capsules`, öğrenci:

```json
[
  {
    "id": 1,
    "title": "İklim Değişikliği",
    "className": "9-A",
    "subject": "Coğrafya",
    "state": "ready",
    "opensAt": "2026-12-18T21:00:00.000Z",
    "firstSubmittedAt": "2026-09-19T08:10:00.000Z",
    "analysisId": null
  }
]
```

`GET /api/capsules`, öğretmen:

```json
[
  {
    "id": 1,
    "title": "İklim Değişikliği",
    "className": "9-A",
    "subject": "Coğrafya",
    "status": "published",
    "opensAt": "2026-12-18T21:00:00.000Z",
    "counts": { "students": 8, "first": 7, "second": 6, "completed": 6, "needsReview": 2 }
  }
]
```

`GET /api/analyses/12`, öğrenci. İkinci yanıtın bir puanı öğretmen onayı beklediği için gizli:

```json
{
  "id": 12,
  "status": "completed",
  "capsule": { "id": 1, "title": "İklim Değişikliği", "question": "Küresel ısınma neden oluşur?" },
  "steps": [
    { "seq": 1, "label": "Soru ve yanıtlar okunuyor", "status": "ok" },
    { "seq": 2, "label": "İlk yanıt puanlanıyor", "status": "ok" }
  ],
  "responses": [
    { "round": 1, "text": "Ozon tabakası delindiği için dünya ısınıyor.", "confidence": 70, "submittedAt": "2026-09-19T08:10:00.000Z" },
    { "round": 2, "text": "Fosil yakıtlar atmosferdeki karbondioksiti artırır. Bu gaz ısıyı tuttuğu için dünya ısınır.", "confidence": 80, "submittedAt": "2026-12-19T13:05:00.000Z" }
  ],
  "result": "gelisti",
  "proficiency": { "first": 20, "second": 80 },
  "scores": [
    {
      "criterion": "neden_sonuc",
      "first": { "state": "visible", "value": 20, "quote": { "text": "Ozon tabakası delindiği için", "start": 0, "end": 28 } },
      "second": { "state": "visible", "value": 80, "quote": { "text": "Bu gaz ısıyı tuttuğu için", "start": 52, "end": 77 } }
    },
    {
      "criterion": "terim_kullanimi",
      "first": { "state": "visible", "value": 15, "quote": { "text": "Ozon tabakası", "start": 0, "end": 13 } },
      "second": { "state": "in_review", "value": null, "quote": null }
    }
  ],
  "concepts": [
    {
      "name": "ozon tabakası",
      "first": { "status": "hatali", "quote": { "text": "Ozon tabakası delindiği için", "start": 0, "end": 28 } },
      "second": null,
      "change": "kayboldu"
    }
  ],
  "feedback": "Isınmayı artık atmosferde tutulan ısıyla açıklıyorsun. Bir sonraki adımda karbondioksit dışındaki sera gazlarını da düşünebilirsin."
}
```

Puanın `state` değeri `visible` (görünür), `in_review` (öğretmen inceliyor) veya `unscored` (öğretmen baktı, puan verilmedi) olur. `status` bitmemişken `result`, `proficiency` ve `feedback` `null`, `scores` ve `concepts` boş dizi döner.

Öğretmen aynı uçtan şu alanları da alır:

- `student`: `{ id, name }`
- Her puanda `scoreId`, `aiValue`, `teacherValue`, `reliability`, `rationale` ve `note`. Öğretmen için `state` yine `in_review` olur, ama `value` ve `quote` dolu gelir.
- Her adımda `tool` ve `detail`
- `suggestion`: `{ id, kind, text, reason, status }`

`GET /api/capsules/1/summary`, öğretmen:

```json
{
  "studentCount": 8,
  "completedCount": 6,
  "participation": 88,
  "criteria": [
    { "criterion": "neden_sonuc", "first": 30, "second": 60, "struggling": 2 }
  ],
  "misconceptions": [
    {
      "name": "ozon tabakası",
      "text": "Ozon tabakasındaki delik dünyayı ısıtır.",
      "students": 2,
      "quotes": ["Ozon deliğinden giren ışınlar dünyayı ısıtıyor"]
    }
  ],
  "suggestions": [
    {
      "id": 4,
      "kind": "tekrar_etkinligi",
      "text": "Ozon tabakası ile sera etkisini iki sütunda karşılaştıran on dakikalık grup çalışması.",
      "reason": "İki öğrenci ikinci yanıtında da ozon deliğini ısınmanın nedeni olarak gösteriyor.",
      "status": "bekliyor"
    }
  ]
}
```

`struggling`, ikinci yanıtta o ölçütten 50'nin altında kalan öğrenci sayısıdır. Alıntılar öğrenci adı olmadan döner.

## Değerlerin ekrandaki adları

| Alan | Değerler |
|---|---|
| `criterion` | `kavramsal_bilgi` Kavramsal bilgi, `neden_sonuc` Neden-sonuç ilişkisi, `terim_kullanimi` Terim kullanımı, `aciklama_yeterliligi` Açıklama yeterliliği |
| Kavram `status` | `dogru` Doğru, `kismi` Kısmi, `hatali` Hatalı |
| `change` | `yeni` Yeni, `ilerledi` İlerledi, `korundu` Korundu, `suruyor` Sürüyor, `geriledi` Geriledi, `kayboldu` Artık geçmiyor |
| `result` | `gelisti` Gelişti, `degismedi` Değişmedi, `geriledi` Geriledi, `inceleniyor` Öğretmen inceliyor, `degerlendirilemedi` Değerlendirilemedi |
| `kind` | `takip_sorusu` Takip sorusu, `tekrar_etkinligi` Tekrar etkinliği |
