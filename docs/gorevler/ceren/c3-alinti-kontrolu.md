# C3 - Alıntı kontrolü

Agent'ın öğrencinin yazmadığı bir cümleyi alıntı göstermesini engelle.

**Önce bitmesi gereken:** Yok, hemen başlayabilirsin  
**Dal:** `feature/c3-alinti-kontrolu`

## Dosyalar

`src/domain/quotes.js`, `test/quotes.test.js`

## Adımlar

1. `findQuote(text, quote)`: alıntıyı yanıtta bulursa `{ text, start, end }`, bulamazsa `null` döner.
2. Büyük harf, boşluk ve noktalama farkını önemseme. Türkçe `İ` ve `ı` harflerine dikkat et.
3. Kelimeler tam ve aynı sırayla geçmeli. "sera", "seramik" içinde bulunmamalı.
4. `start` ve `end` özgün metindeki yerler olmalı, Umut vurgulamayı bununla yapacak.

## Bitti sayılır

- [ ] Uydurma alıntı `null` dönüyor
- [ ] Türkçe harfli alıntıda yerler doğru
