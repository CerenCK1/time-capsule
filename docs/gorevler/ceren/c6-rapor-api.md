# C6 - Rapor API'si

Rapor verisini öğrenciye ve öğretmene ver. Umut bunu bekliyor, önce bunu merge et.

**Önce bitmesi gereken:** [C5](c5-agent-dongusu.md)  
**Dal:** `feature/c6-rapor-api`

## Dosyalar

`src/routes/analyses.js`, `src/domain/reportView.js`, `test/analyses.test.js`

## Adımlar

1. `GET /api/analyses/:id`: [sözleşmedeki biçimde](../../veritabani-ve-api.md#örnek-yanıtlar) rapor.
2. Öğrenci yalnızca kendi raporunu, öğretmen kendi sınıfınınkini görür. Diğerleri `403`.
3. Öğrenciye gerekçe, yapay zekâ puanı, araç adı ve öneri gitmesin.
4. `POST /api/analyses/:id/retry`: yalnızca `failed` analizi yeniden başlatır.

## Test et

- **Düşük güvenli puan onaylanana kadar öğrenciye dönmüyor**
- Başkasının raporu `403`

## Bitti sayılır

- [ ] `npm test` geçiyor
- [ ] Umut'a "rapor API'si hazır" yazıldı
