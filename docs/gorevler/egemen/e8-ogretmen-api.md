# E8 - Öğretmen API'si

Öğretmen kapsül oluştursun, yayınlasın ve öğrencilerini görsün.

**Önce bitmesi gereken:** [E6](e6-yanit-gonderme.md), [C2](../ceren/c2-puanlama.md)  
**Dal:** `feature/e8-ogretmen-api`

## Dosyalar

`src/routes/capsules.js`, `test/teacherCapsules.test.js`

## Adımlar

1. `GET /api/capsules` ve `GET /api/capsules/:id`: öğretmen için sayaçlarla birlikte.
2. `POST /api/capsules`: taslak oluşturur.
3. `PATCH /api/capsules/:id`: yalnızca taslak değişir, yayınlanmışsa `409`.
4. `POST /api/capsules/:id/publish`: yayınlar. Açılış tarihi geçmişse `400`.
5. `GET /api/capsules/:id/students`: öğrenciler, durumları ve sonuçları. Sonuç için Ceren'in `resultOf()` fonksiyonunu kullan.

## Test et

- Başka öğretmenin kapsülü `403`
- Öğrenci kapsül oluşturamıyor ve taslağı görmüyor

## Bitti sayılır

- [ ] `npm test` geçiyor
