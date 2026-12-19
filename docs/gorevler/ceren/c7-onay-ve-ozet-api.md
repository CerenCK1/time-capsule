# C7 - Öğretmen onayı ve sınıf özeti API'si

Son sözü öğretmen söylesin.

**Önce bitmesi gereken:** [C6](c6-rapor-api.md)  
**Dal:** `feature/c7-onay-ve-ozet-api`

## Dosyalar

`src/routes/review.js`, `src/routes/summary.js`, `test/review.test.js`, `test/summary.test.js`

## Adımlar

1. `GET /api/reviews`: onay bekleyen puanlar.
2. `PATCH /api/scores/:id`: puanı düzeltir. Puan gönderilmezse yapay zekânın puanını onaylar.
3. `PATCH /api/suggestions/:id`: öneriyi `kabul` veya `ret` yapar.
4. `GET /api/capsules/:id/summary`: ölçüt ortalamaları, en yaygın 3 yanlış ve öneriler. Öğrenci adı dönmez.

## Test et

- Başka öğretmenin puanı değiştirilemiyor
- Onaydan sonra öğrenci puanı görüyor
- Özette öğrenci adı geçmiyor

## Bitti sayılır

- [ ] `npm test` geçiyor
