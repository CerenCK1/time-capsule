# E6 - Yanıt gönderme

Öğrenci yanıtını göndersin, ikinci yanıt analizi başlatsın.

**Önce bitmesi gereken:** [E5](e5-ogrenci-kapsulleri.md)  
**Dal:** `feature/e6-yanit-gonderme`

## Dosyalar

`src/routes/capsules.js`, `test/responses.test.js`

## Adımlar

1. `POST /api/capsules/:id/responses`: metin 1-4000 karakter, eminlik 0-100.
2. Yanıtın kaçıncı olduğunu sunucu belirler: `active` ise birinci, `ready` ise ikinci.
3. Diğer durumlarda `409`: kilitliyse `not_open`, kaçırıldıysa `missed`, zaten gönderildiyse `already_submitted`.
4. İkinci yanıtta yanıtı ve analiz kaydını tek transaction içinde yaz, **sonra** `queue.enqueue(analysisId)` çağır.
5. Kapsül demo düğmesiyle erken açıldıysa ikinci yanıtın tarihi kapsülün açılış günü olur.
6. Saatte en fazla 30 gönderim.

## Test et

- Aynı yanıt iki kez gönderilince ikincisi `409`
- Bir öğrenci bitirince diğerinin durumu değişmiyor

## Bitti sayılır

- [ ] `npm test` geçiyor
- [ ] Umut'a "öğrenci API'si hazır" yazıldı
