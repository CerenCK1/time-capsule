# API örnekleri

Çalışan her uç için örnek istek, yanıt ve hatalar. Örnekler uygulamanın gerçek yanıtlarından alındı. Alanların anlamı [sözleşmede](veritabani-ve-api.md), ikisi uyuşmazsa sözleşme geçerlidir.

**Yeni uç eklerken:** Ucu yazan kişi aynı PR'da buraya da ekler: kim kullanır, örnek istek, örnek yanıt, hatalar.

## Genel kurallar

- Adres: yerelde `http://localhost:3000`, canlıda `http://group6.gdgoncampusyu.com`
- `/api` altındaki her istek `Authorization: Bearer <token>` ister. Token, Firebase girişinden gelir. Arayüzde `apiFetch()` bunu kendisi ekler.
- İstek gövdesi JSON'dur ve `Content-Type: application/json` ister. Tarihler UTC ve ISO 8601 biçimindedir.
- Hatalar hep aynı biçimdedir: `{ "error": "Kullanıcıya gösterilecek cümle", "code": "not_found" }`

| Her uçta olabilecek hata | HTTP | `code` |
|---|---|---|
| Token yok, geçersiz veya süresi dolmuş | `401` | `unauthenticated` |
| Rol uygun değil veya kayıt başkasına ait | `403` | `forbidden` |
| Kayıt veya uç yok | `404` | `not_found` |
| Bozuk JSON | `400` | `invalid_input` |
| İstek sınırı aşıldı | `429` | `rate_limited` |
| Sunucuda beklenmeyen hata | `500` | `internal_error` |

Terminalden denemek için:

```bash
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/me
```

## Sunucu durumu

### `GET /health`

Giriş istemez. `db` veritabanının, `llm` Gemini anahtarının hazır olduğunu gösterir.

**İstek**

```http
GET /health
```

**Yanıt** `200`

```json
{
  "status": "ok",
  "service": "time-capsule",
  "uptime": 120,
  "timestamp": "2026-12-19T13:00:00.000Z",
  "env": "development",
  "db": true,
  "llm": true
}
```

## Hesap ve sınıf

### `GET /api/me`

**Kim:** Herkes. İlk istekte kullanıcıyı öğrenci olarak kaydeder.

**İstek**

```http
GET /api/me
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
{
  "id": 2,
  "name": "Deniz Ak",
  "email": "deniz@example.com",
  "role": "student",
  "demo": true
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Token yok | `401` | `unauthenticated` | Giriş yapmanız gerekiyor. |

### `PATCH /api/me`

**Kim:** Herkes. Yalnızca ad değişir (1-80 karakter). Gönderilen diğer alanlar, örneğin `role`, yok sayılır.

**İstek**

```http
PATCH /api/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Deniz Ak"
}
```

**Yanıt** `200`

```json
{
  "id": 2,
  "name": "Deniz Ak",
  "email": "deniz@example.com",
  "role": "student",
  "demo": true
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Ad boş veya çok uzun | `400` | `invalid_input` | Ad 1 ile 80 karakter arasında olmalı. |

### `GET /api/classes` (öğretmen)

**Kim:** Öğretmen kendi sınıflarını, katılım kodunu ve öğrenci sayısını görür.

**İstek**

```http
GET /api/classes
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
[
  {
    "id": 1,
    "name": "9-A",
    "subject": "Coğrafya",
    "level": "9. sınıf",
    "term": "2026-2027 Güz",
    "joinCode": "IKLIM9",
    "studentCount": 7
  }
]
```

### `GET /api/classes` (öğrenci)

**Kim:** Öğrenci katıldığı sınıfları görür. `joinCode` ve `studentCount` dönmez.

**İstek**

```http
GET /api/classes
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
[
  {
    "id": 1,
    "name": "9-A",
    "subject": "Coğrafya",
    "level": "9. sınıf",
    "term": "2026-2027 Güz"
  }
]
```

### `POST /api/classes/join`

**Kim:** Öğrenci. Kodda büyük-küçük harf ve Türkçe `İ` fark etmez. Zaten üyeyse hata dönmez. Dakikada en fazla 10 deneme.

**İstek**

```http
POST /api/classes/join
Authorization: Bearer <token>
Content-Type: application/json

{
  "code": "IKLIM9"
}
```

**Yanıt** `200`

```json
{
  "id": 1,
  "name": "9-A",
  "subject": "Coğrafya",
  "level": "9. sınıf",
  "term": "2026-2027 Güz"
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Yanlış kod | `404` | `not_found` | Bu kodla bir sınıf bulunamadı. |
| Kod boş | `400` | `invalid_input` | Sınıf kodunu girin. |
| Öğretmen katılmaya çalıştı | `403` | `forbidden` | Bu işlem için yetkiniz yok. |

## Kapsüller: öğrenci

`state` değerleri: `active` (ilk yanıt bekleniyor), `locked` (açılış günü bekleniyor), `ready` (ikinci yanıt bekleniyor), `analyzing`, `completed`, `failed`, `missed` (ilk yanıt verilmeden açılış günü geldi).

### `GET /api/capsules` (öğrenci)

**Kim:** Öğrenci. Katıldığı sınıfların yayınlanmış kapsülleri, açılış tarihine göre sıralı.

**İstek**

```http
GET /api/capsules
Authorization: Bearer <token>
```

**Yanıt** `200`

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
  },
  {
    "id": 2,
    "title": "Depremler",
    "className": "9-A",
    "subject": "Coğrafya",
    "state": "locked",
    "opensAt": "2027-01-14T21:00:00.000Z",
    "firstSubmittedAt": "2026-09-19T08:10:00.000Z",
    "analysisId": null
  },
  {
    "id": 3,
    "title": "Fotosentez",
    "className": "9-A",
    "subject": "Coğrafya",
    "state": "active",
    "opensAt": "2027-03-18T21:00:00.000Z",
    "firstSubmittedAt": null,
    "analysisId": null
  }
]
```

### `GET /api/capsules/:id` (öğrenci)

**Kim:** Öğrenci. `responses`, ikinci yanıt kaydedilene kadar boş dizidir: ilk yanıtın metni o zamana kadar öğrenciye hiçbir uçtan dönmez.

**İstek**

```http
GET /api/capsules/1
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
{
  "id": 1,
  "title": "İklim Değişikliği",
  "className": "9-A",
  "subject": "Coğrafya",
  "state": "ready",
  "opensAt": "2026-12-18T21:00:00.000Z",
  "firstSubmittedAt": "2026-09-19T08:10:00.000Z",
  "analysisId": null,
  "question": "Küresel ısınma neden oluşur?",
  "responses": []
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Kapsül yok veya taslak | `404` | `not_found` | Kapsül bulunamadı. |
| Öğrenci bu sınıfta değil | `403` | `forbidden` | Bu kapsüle erişiminiz yok. |

### `POST /api/capsules/:id/responses` (ilk yanıt)

**Kim:** Öğrenci. Metin 1-4000 karakter, `confidence` 0-100 arası tam sayı. Yanıtın kaçıncı olduğunu sunucu belirler, istekte gönderilmez. Saatte en fazla 30 gönderim.

**İstek**

```http
POST /api/capsules/3/responses
Authorization: Bearer <token>
Content-Type: application/json

{
  "text": "Bitkiler besinini topraktan alır.",
  "confidence": 60
}
```

**Yanıt** `201`

```json
{
  "round": 1,
  "state": "locked",
  "analysisId": null
}
```

### `POST /api/capsules/:id/responses` (ikinci yanıt)

**Kim:** Öğrenci. Kapsül `ready` durumundayken gönderilir ve analizi başlatır. Rapor `analysisId` ile izlenir.

**İstek**

```http
POST /api/capsules/1/responses
Authorization: Bearer <token>
Content-Type: application/json

{
  "text": "Fosil yakıtlar atmosferdeki karbondioksiti artırır. Bu gaz ısıyı tuttuğu için dünya ısınır.",
  "confidence": 80
}
```

**Yanıt** `201`

```json
{
  "round": 2,
  "state": "analyzing",
  "analysisId": 1
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Metin boş veya 4000 karakterden uzun | `400` | `invalid_input` | Yanıt 1 ile 4000 karakter arasında olmalı. |
| Eminlik 0-100 arası tam sayı değil | `400` | `invalid_input` | Eminlik 0 ile 100 arasında bir tam sayı olmalı. |
| Kapsül kilitli | `409` | `not_open` | Kapsül henüz açılmadı. İkinci yanıtını açılış gününde verebilirsin. |
| İki yanıt da verilmiş | `409` | `already_submitted` | Bu kapsüle iki yanıtını da verdin. |
| İlk yanıt verilmeden açılış günü gelmiş | `409` | `missed` | İlk yanıt verilmediği için bu kapsül kaçırıldı. |

### `GET /api/capsules/:id` (ikinci yanıttan sonra)

Artık iki yanıt da döner.

**İstek**

```http
GET /api/capsules/1
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
{
  "id": 1,
  "title": "İklim Değişikliği",
  "className": "9-A",
  "subject": "Coğrafya",
  "state": "analyzing",
  "opensAt": "2026-12-18T21:00:00.000Z",
  "firstSubmittedAt": "2026-09-19T08:10:00.000Z",
  "analysisId": 1,
  "question": "Küresel ısınma neden oluşur?",
  "responses": [
    {
      "round": 1,
      "text": "Ozon tabakası delindiği için dünya ısınıyor.",
      "confidence": 70,
      "submittedAt": "2026-09-19T08:10:00.000Z"
    },
    {
      "round": 2,
      "text": "Fosil yakıtlar atmosferdeki karbondioksiti artırır. Bu gaz ısıyı tuttuğu için dünya ısınır.",
      "confidence": 80,
      "submittedAt": "2026-12-19T13:00:00.000Z"
    }
  ]
}
```

## Kapsüller: öğretmen

`counts`: sınıftaki öğrenci, ilk yanıt, ikinci yanıt, biten rapor ve onay bekleyen puan sayısı.

### `GET /api/capsules` (öğretmen)

**Kim:** Öğretmen. Taslaklar dahil kendi kapsülleri, açılış tarihine göre sıralı.

**İstek**

```http
GET /api/capsules
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
[
  {
    "id": 1,
    "title": "İklim Değişikliği",
    "className": "9-A",
    "subject": "Coğrafya",
    "status": "published",
    "opensAt": "2026-12-18T21:00:00.000Z",
    "counts": {
      "students": 7,
      "first": 7,
      "second": 7,
      "completed": 1,
      "needsReview": 1
    }
  },
  {
    "id": 2,
    "title": "Depremler",
    "className": "9-A",
    "subject": "Coğrafya",
    "status": "published",
    "opensAt": "2027-01-14T21:00:00.000Z",
    "counts": {
      "students": 7,
      "first": 1,
      "second": 0,
      "completed": 0,
      "needsReview": 0
    }
  },
  {
    "id": 3,
    "title": "Fotosentez",
    "className": "9-A",
    "subject": "Coğrafya",
    "status": "published",
    "opensAt": "2027-03-18T21:00:00.000Z",
    "counts": {
      "students": 7,
      "first": 1,
      "second": 0,
      "completed": 0,
      "needsReview": 0
    }
  }
]
```

### `GET /api/capsules/:id` (öğretmen)

**Kim:** Kapsülün öğretmeni.

**İstek**

```http
GET /api/capsules/1
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
{
  "id": 1,
  "title": "İklim Değişikliği",
  "className": "9-A",
  "subject": "Coğrafya",
  "status": "published",
  "opensAt": "2026-12-18T21:00:00.000Z",
  "counts": {
    "students": 7,
    "first": 7,
    "second": 7,
    "completed": 1,
    "needsReview": 1
  },
  "classId": 1,
  "question": "Küresel ısınma neden oluşur?",
  "outcome": "Sera etkisini neden-sonuç ilişkisiyle açıklayabilme",
  "keyConcepts": [
    "karbondioksit",
    "atmosfer",
    "sera gazı"
  ],
  "opensOn": "2026-12-19"
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Kapsül yok | `404` | `not_found` | Kapsül bulunamadı. |

### `POST /api/capsules`

**Kim:** Öğretmen. Taslak oluşturur. `title` en fazla 120, `question` 1000, `outcome` 500 karakter. `keyConcepts` en fazla 10 kavram, her biri en fazla 60 karakter. `opensOn` Türkiye saatiyle açılış günüdür.

**İstek**

```http
POST /api/capsules
Authorization: Bearer <token>
Content-Type: application/json

{
  "classId": 1,
  "title": "Su Döngüsü",
  "question": "Yağmur nasıl oluşur?",
  "outcome": "Su döngüsünün aşamalarını açıklayabilme",
  "keyConcepts": [
    "buharlaşma",
    "yoğuşma"
  ],
  "opensOn": "2027-02-10"
}
```

**Yanıt** `201`

```json
{
  "id": 4,
  "title": "Su Döngüsü",
  "className": "9-A",
  "subject": "Coğrafya",
  "status": "draft",
  "opensAt": "2027-02-09T21:00:00.000Z",
  "counts": {
    "students": 7,
    "first": 0,
    "second": 0,
    "completed": 0,
    "needsReview": 0
  },
  "classId": 1,
  "question": "Yağmur nasıl oluşur?",
  "outcome": "Su döngüsünün aşamalarını açıklayabilme",
  "keyConcepts": [
    "buharlaşma",
    "yoğuşma"
  ],
  "opensOn": "2027-02-10"
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Eksik veya hatalı alan | `400` | `invalid_input` | Başlık 1 ile 120 karakter arasında olmalı. |
| Geçersiz tarih | `400` | `invalid_input` | Geçerli bir açılış tarihi girin. |
| Sınıf yok | `404` | `not_found` | Sınıf bulunamadı. |
| Öğrenci denedi | `403` | `forbidden` | Bu işlem için yetkiniz yok. |

### `PATCH /api/capsules/:id`

**Kim:** Kapsülün öğretmeni. Yalnızca taslak değişir. Gönderilmeyen alanlar olduğu gibi kalır.

**İstek**

```http
PATCH /api/capsules/4
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Su Döngüsü ve Yağış",
  "opensOn": "2027-02-12"
}
```

**Yanıt** `200`

```json
{
  "id": 4,
  "title": "Su Döngüsü ve Yağış",
  "className": "9-A",
  "subject": "Coğrafya",
  "status": "draft",
  "opensAt": "2027-02-11T21:00:00.000Z",
  "counts": {
    "students": 7,
    "first": 0,
    "second": 0,
    "completed": 0,
    "needsReview": 0
  },
  "classId": 1,
  "question": "Yağmur nasıl oluşur?",
  "outcome": "Su döngüsünün aşamalarını açıklayabilme",
  "keyConcepts": [
    "buharlaşma",
    "yoğuşma"
  ],
  "opensOn": "2027-02-12"
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Kapsül yayınlanmış | `409` | `not_draft` | Yayınlanmış kapsül değiştirilemez. |

### `POST /api/capsules/:id/publish`

**Kim:** Kapsülün öğretmeni. İstek gövdesi yoktur. Yayınlandıktan sonra kapsül değiştirilemez ve öğrenciler görür.

**İstek**

```http
POST /api/capsules/4/publish
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
{
  "id": 4,
  "title": "Su Döngüsü ve Yağış",
  "className": "9-A",
  "subject": "Coğrafya",
  "status": "published",
  "opensAt": "2027-02-11T21:00:00.000Z",
  "counts": {
    "students": 7,
    "first": 0,
    "second": 0,
    "completed": 0,
    "needsReview": 0
  },
  "classId": 1,
  "question": "Yağmur nasıl oluşur?",
  "outcome": "Su döngüsünün aşamalarını açıklayabilme",
  "keyConcepts": [
    "buharlaşma",
    "yoğuşma"
  ],
  "opensOn": "2027-02-12"
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Açılış günü geçmiş | `400` | `invalid_input` | Açılış tarihi bugünden sonra olmalı. |
| Zaten yayınlanmış | `409` | `not_draft` | Yayınlanmış kapsül değiştirilemez. |

### `GET /api/capsules/:id/students`

**Kim:** Kapsülün öğretmeni. Öğrenciler ada göre sıralıdır, örnekte üçü gösteriliyor. Analiz bitmediyse `result` `null` olur. `needsReview`, o öğrencinin onay bekleyen puan sayısıdır.

**İstek**

```http
GET /api/capsules/1/students
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
[
  {
    "student": {
      "id": 6,
      "name": "Can Demir"
    },
    "state": "analyzing",
    "responses": [
      {
        "round": 1,
        "text": "Bilmiyorum.",
        "confidence": 0,
        "submittedAt": "2026-09-19T08:10:00.000Z"
      },
      {
        "round": 2,
        "text": "Arabalardan ve fabrikalardan çıkan karbondioksit atmosferde birikiyor ve ısının uzaya kaçmasını engelliyor.",
        "confidence": 70,
        "submittedAt": "2026-12-19T07:30:00.000Z"
      }
    ],
    "analysisId": null,
    "result": null,
    "needsReview": 0
  },
  {
    "student": {
      "id": 2,
      "name": "Deniz Ak"
    },
    "state": "analyzing",
    "responses": [
      {
        "round": 1,
        "text": "Ozon tabakası delindiği için dünya ısınıyor.",
        "confidence": 70,
        "submittedAt": "2026-09-19T08:10:00.000Z"
      },
      {
        "round": 2,
        "text": "Fosil yakıtlar atmosferdeki karbondioksiti artırır. Bu gaz ısıyı tuttuğu için dünya ısınır.",
        "confidence": 80,
        "submittedAt": "2026-12-19T13:00:00.000Z"
      }
    ],
    "analysisId": 1,
    "result": null,
    "needsReview": 0
  },
  {
    "student": {
      "id": 3,
      "name": "Elif Aydın"
    },
    "state": "completed",
    "responses": [
      {
        "round": 1,
        "text": "Hava çok kirlendiği için dünya ısınıyor.",
        "confidence": 60,
        "submittedAt": "2026-09-19T08:10:00.000Z"
      },
      {
        "round": 2,
        "text": "Fosil yakıtlar yanınca atmosfere karbondioksit salınır. Karbondioksit bir sera gazı olduğu için yerden yayılan ısıyı tutar ve dünya ısınır.",
        "confidence": 85,
        "submittedAt": "2026-12-19T07:30:00.000Z"
      }
    ],
    "analysisId": 2,
    "result": "gelisti",
    "needsReview": 1
  }
]
```

## Rapor

### `GET /api/analyses/:id` (öğrenci)

**Kim:** Raporun öğrencisi. Analiz sürerken `status` `queued` veya `running` olur ve arayüz bu ucu tekrar tekrar çağırır. Analiz bitmeden `result`, `proficiency` ve `feedback` `null`, `scores` ve `concepts` boş dizidir. Öğretmen onayı bekleyen puanda `state` `in_review`, `value` `null` olur.

**İstek**

```http
GET /api/analyses/1
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
{
  "id": 1,
  "status": "completed",
  "capsule": {
    "id": 1,
    "title": "İklim Değişikliği",
    "question": "Küresel ısınma neden oluşur?"
  },
  "steps": [
    {
      "seq": 1,
      "label": "Soru ve kazanım okunuyor",
      "status": "ok"
    },
    {
      "seq": 2,
      "label": "Yanıtlar okunuyor",
      "status": "ok"
    }
  ],
  "responses": [
    {
      "round": 1,
      "text": "Ozon tabakası delindiği için dünya ısınıyor.",
      "confidence": 70,
      "submittedAt": "2026-09-19T08:10:00.000Z"
    },
    {
      "round": 2,
      "text": "Fosil yakıtlar atmosferdeki karbondioksiti artırır. Bu gaz ısıyı tuttuğu için dünya ısınır.",
      "confidence": 80,
      "submittedAt": "2026-12-19T13:00:00.000Z"
    }
  ],
  "result": "gelisti",
  "proficiency": {
    "first": 20,
    "second": 80
  },
  "scores": [
    {
      "criterion": "neden_sonuc",
      "first": {
        "state": "visible",
        "value": 20,
        "quote": {
          "text": "Ozon tabakası",
          "start": 0,
          "end": 13
        }
      },
      "second": {
        "state": "visible",
        "value": 80,
        "quote": {
          "text": "Bu gaz ısıyı tuttuğu için",
          "start": 52,
          "end": 77
        }
      }
    },
    {
      "criterion": "terim_kullanimi",
      "first": {
        "state": "visible",
        "value": 20,
        "quote": {
          "text": "Ozon tabakası",
          "start": 0,
          "end": 13
        }
      },
      "second": {
        "state": "in_review",
        "value": null,
        "quote": null
      }
    }
  ],
  "concepts": [
    {
      "name": "ozon tabakası",
      "first": {
        "status": "hatali",
        "quote": {
          "text": "Ozon tabakası",
          "start": 0,
          "end": 13
        }
      },
      "second": null,
      "change": "kayboldu"
    }
  ],
  "feedback": "Isınmayı artık atmosferde tutulan ısıyla açıklıyorsun."
}
```

Örnekte adımların ilk ikisi ve dört ölçütün ikisi gösteriliyor.

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Rapor başka öğrencinin | `403` | `forbidden` | Bu rapora erişiminiz yok. |
| Rapor yok | `404` | `not_found` | Analiz bulunamadı. |

### `GET /api/analyses/:id` (öğretmen)

**Kim:** Kapsülün öğretmeni. Öğrencinin gördüklerine `student`, `suggestion`, adımlarda `tool` ve `detail`, puanlarda da aşağıdaki alanlar eklenir.

**İstek**

```http
GET /api/analyses/1
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
{
  "student": {
    "id": 8,
    "name": "Deniz Ak"
  },
  "scores": [
    {
      "criterion": "terim_kullanimi",
      "first": {
        "state": "visible",
        "value": 20,
        "quote": {
          "text": "Ozon tabakası",
          "start": 0,
          "end": 13
        },
        "scoreId": 3,
        "aiValue": 20,
        "teacherValue": null,
        "reliability": "normal",
        "rationale": "Sera gazı terimi geçiyor ama ne yaptığı açık değil.",
        "note": null
      },
      "second": {
        "state": "in_review",
        "value": 60,
        "quote": {
          "text": "Bu gaz ısıyı tuttuğu için",
          "start": 52,
          "end": 77
        },
        "scoreId": 7,
        "aiValue": 60,
        "teacherValue": null,
        "reliability": "dusuk",
        "rationale": "Sera gazı terimi geçiyor ama ne yaptığı açık değil.",
        "note": null
      }
    }
  ],
  "suggestion": {
    "id": 1,
    "kind": "takip_sorusu",
    "text": "Karbondioksit dışında hangi gazlar ısıyı tutar?",
    "reason": "Tek bir sera gazından söz ediyor.",
    "status": "bekliyor"
  }
}
```

Örnekte yalnızca öğretmene özel kısımlar gösteriliyor.

### `POST /api/analyses/:id/retry`

**Kim:** Raporun öğrencisi veya öğretmeni. Yalnızca `failed` durumundaki analizi yeniden başlatır. İstek gövdesi yoktur. Yanıt gönderimiyle aynı sınırı paylaşır: saatte en fazla 30.

**İstek**

```http
POST /api/analyses/1/retry
Authorization: Bearer <token>
```

**Yanıt** `202`

```json
{
  "analysisId": 1,
  "status": "queued"
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Analiz başarısız durumda değil | `409` | `analysis_running` | Yalnızca başarısız analizler yeniden başlatılabilir. |

## Öğretmen onayı ve sınıf özeti

### `GET /api/reviews`

**Kim:** Öğretmen. Kendi sınıflarında onay bekleyen puanlar. Konu dışı yanıtta `aiValue` ve `quote` `null` olur.

**İstek**

```http
GET /api/reviews
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
[
  {
    "scoreId": 7,
    "analysisId": 1,
    "round": 2,
    "criterion": "terim_kullanimi",
    "aiValue": 60,
    "rationale": "Sera gazı terimi geçiyor ama ne yaptığı açık değil.",
    "quote": "Bu gaz ısıyı tuttuğu için",
    "capsule": {
      "id": 1,
      "title": "İklim Değişikliği"
    },
    "student": {
      "id": 8,
      "name": "Deniz Ak"
    }
  }
]
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Öğrenci denedi | `403` | `forbidden` | Bu işlem için yetkiniz yok. |

### `PATCH /api/scores/:id`

**Kim:** Kapsülün öğretmeni. `score` (0-100) gönderilirse puan düzeltilir. Gönderilmezse yapay zekânın puanı onaylanır ve `teacherValue` `null` kalır. `note` isteğe bağlıdır, öğrenciye gösterilmez.

**İstek**

```http
PATCH /api/scores/7
Authorization: Bearer <token>
Content-Type: application/json

{
  "score": 75,
  "note": "Açıklaması yeterli."
}
```

**Yanıt** `200`

```json
{
  "scoreId": 7,
  "teacherValue": 75,
  "note": "Açıklaması yeterli.",
  "reviewedAt": "2026-12-19T15:20:00.000Z"
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Puan 0-100 arasında değil | `400` | `invalid_input` | Geçersiz değerlendirme. |
| Puan yok | `404` | `not_found` | Değerlendirme bulunamadı. |

### `PATCH /api/suggestions/:id`

**Kim:** Kapsülün öğretmeni. `status` `kabul` veya `ret` olur.

**İstek**

```http
PATCH /api/suggestions/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "kabul"
}
```

**Yanıt** `200`

```json
{
  "id": 1,
  "status": "kabul"
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Geçersiz durum | `400` | `invalid_input` | Geçersiz değerlendirme. |

### `GET /api/capsules/:id/summary`

**Kim:** Kapsülün öğretmeni. `participation` ilk yanıtını verenlerin yüzdesi, `struggling` ikinci yanıtta o ölçütten 50'nin altında kalan öğrenci sayısıdır. Alıntılar öğrenci adı olmadan döner.

**İstek**

```http
GET /api/capsules/1/summary
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
{
  "studentCount": 9,
  "completedCount": 1,
  "participation": 89,
  "criteria": [
    {
      "criterion": "aciklama_yeterliligi",
      "first": 20,
      "second": 80,
      "struggling": 0
    },
    {
      "criterion": "kavramsal_bilgi",
      "first": 20,
      "second": 80,
      "struggling": 0
    },
    {
      "criterion": "neden_sonuc",
      "first": 20,
      "second": 80,
      "struggling": 0
    },
    {
      "criterion": "terim_kullanimi",
      "first": 20,
      "second": 75,
      "struggling": 0
    }
  ],
  "misconceptions": [],
  "suggestions": [
    {
      "id": 1,
      "kind": "takip_sorusu",
      "text": "Karbondioksit dışında hangi gazlar ısıyı tutar?",
      "reason": "Tek bir sera gazından söz ediyor.",
      "status": "kabul"
    }
  ]
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Öğrenci denedi | `403` | `forbidden` | Bu işlem için yetkiniz yok. |

## Demo

Yalnızca `DEMO_MODE=true` iken vardır, kapalıysa üç uç da `404` döner.

### `POST /api/demo/open`

**Kim:** Öğrenci kendi kilitli kapsülünü, öğretmen kendi sınıfındaki bir öğrencininkini açar. Yalnızca o öğrenci için açılış günü gelmiş sayılır. Öğrenci `studentId` göndermez, öğretmen göndermek zorundadır.

**İstek**

```http
POST /api/demo/open
Authorization: Bearer <token>
Content-Type: application/json

{
  "capsuleId": 2,
  "studentId": 8
}
```

**Yanıt** `200`

```json
{
  "state": "ready"
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Kapsül o öğrencide kilitli değil | `409` | `not_locked` | Yalnızca ilk yanıtı verilmiş, kilitli kapsül açılabilir. |
| Öğrenci başkasını seçti | `403` | `forbidden` | Yalnızca kendi kapsülünü açabilirsin. |
| Öğretmen öğrenci seçmedi | `400` | `invalid_input` | Bir öğrenci seçin. |
| Seçilen öğrenci sınıfta değil | `404` | `not_found` | Öğrenci bu sınıfta bulunamadı. |

### `GET /api/demo/sample/:capsuleId`

**Kim:** Öğrenci. "Hazır cevapla doldur" düğmesi bununla formu doldurur. Yanıtı öğrenci gönderir, analizi yine gerçek agent yapar. `active` durumunda ilk, `ready` durumunda ikinci yanıt için hazırlanmış metin döner. Öğrencinin kendi ilk yanıtı dönmez.

**İstek**

```http
GET /api/demo/sample/2
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
{
  "text": "Yer kabuğu levhalardan oluşur. ...",
  "confidence": 85
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Kapsül kilitli, kaçırılmış veya iki yanıtı da verilmiş | `409` | `not_answerable` | Bu kapsüle şu an yanıt verilemez. |
| Kapsülün hazır cevabı yok | `404` | `not_found` | Bu kapsül için hazır cevap yok. |

### `POST /api/demo/reset`

**Kim:** Demo öğrencisinin yanıtlarını ve raporlarını siler, hazır ilk yanıtlarını geri getirir. Öğretmende puan onaylarını, düzeltmeleri ve öneri kararlarını geri alır.

**İstek**

```http
POST /api/demo/reset
Authorization: Bearer <token>
```

**Yanıt** `200`

```json
{
  "ok": true
}
```

| Hata | HTTP | `code` | `error` |
|---|---|---|---|
| Analiz sürüyor: öğrencide kendi analizi, öğretmende sınıfındaki herhangi biri | `409` | `analysis_running` | Analiz sürerken baştan başlanamaz. Bitince tekrar deneyin. |
| Öğrenci demo hesabı değil | `403` | `forbidden` | Yalnızca demo hesapları baştan başlayabilir. |
