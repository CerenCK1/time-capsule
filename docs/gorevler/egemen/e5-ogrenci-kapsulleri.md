# E5 - Öğrencinin kapsülleri

Öğrenci kapsüllerini ve her birinin durumunu görsün.

**Önce bitmesi gereken:** [E2](e2-backend-iskeleti.md)  
**Dal:** `feature/e5-ogrenci-kapsulleri`

## Dosyalar

`src/routes/capsules.js`, `src/domain/capsuleState.js`, `src/domain/dates.js`, `test/capsuleState.test.js`, `test/capsules.test.js`

## Adımlar

1. `studentState()` fonksiyonunu [mimariden](../../mimari.md#3-kapsül-ve-öğrenci-durumları) al.
2. `dates.js`: `2026-12-19` tarihini Türkiye saatiyle gece yarısına çevir (`2026-12-18T21:00:00.000Z`). Tersini de yaz.
3. `GET /api/capsules`: öğrencinin yayınlanmış kapsülleri, açılış tarihine göre sıralı.
4. `GET /api/capsules/:id`: tek kapsül. `responses`, ikinci yanıt gelene kadar boş dizi.

## Test et

- Yedi durumun hepsi
- Sınıfta olmayan öğrenci `403`, taslak kapsül `404`
- **İlk yanıtın metni ikinci yanıttan önce hiçbir yerde dönmüyor**

## Bitti sayılır

- [ ] `npm test` geçiyor
