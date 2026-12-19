# C2 - Puanlama kuralları

Puanları birleştiren ve sonucu hesaplayan fonksiyonlar. Yapay zekâ yok, sadece hesap.

**Önce bitmesi gereken:** Yok, hemen başlayabilirsin  
**Dal:** `feature/c2-puanlama`

## Dosyalar

`src/domain/scoring.js`, `test/scoring.test.js`

## Adımlar

1. `combineScores(a, b)`: fark 15 veya daha azsa ortalama, 5'in katına yuvarla. Fazlaysa uyuşmazlık.
2. `resolveScores(a, b, c)`: ortanca puan. Diğer ikisinden biri ortancaya 15 puan yakınsa güvenilir, değilse `dusuk`.
3. `conceptChange(first, second)`: [kavram değişimi tablosu](../../agent.md#kavram-değişimi).
4. `visibleScore(row)`: öğretmen puanı varsa o. Onaylanmamış düşük güvenli puan `in_review`. Onaylanmış ama puansızsa `unscored`.
5. `proficiency(rows)`: iki yanıtta da görünen ölçütlerin ortalaması.
6. `resultOf(rows)`: fark en az 10 ise `gelisti`, en fazla -10 ise `geriledi`, arası `degismedi`. Karşılaştırılacak puan yoksa `inceleniyor` veya `degerlendirilemedi`.

## Bitti sayılır

- [ ] Sınır değerleri (15, 16, 9, 10, -10) ve kavram tablosunun her satırı test edildi
- [ ] Egemen'e "`resultOf` hazır" yazıldı
