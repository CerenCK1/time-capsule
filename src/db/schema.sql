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
