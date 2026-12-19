# C8 - Öğretmen onayı arayüzü

U1'de boş açılan üç bileşeni doldur. Umut'un hazır bileşenlerini kullan.

**Önce bitmesi gereken:** [C7](c7-onay-ve-ozet-api.md), [U2](../umut/u2-tasarim-sistemi.md)  
**Dal:** `feature/c8-onay-arayuzu`

## Dosyalar

`web/src/components/teacher/ReviewList.jsx`, `TeacherReportPanel.jsx`, `ClassSummary.jsx`

## Adımlar

1. `ReviewList`: onay bekleyen puanlar. Tıklayınca rapor açılır.
2. `TeacherReportPanel`: puanlar, gerekçeler, "Onayla" ve "Düzelt" düğmeleri, agent'ın önerisi için "Kullan" ve "Geç".
3. `ClassSummary`: katılım, ölçüt ortalamaları, yaygın yanlışlar ve adsız alıntılar.
4. Boş durumları yaz: "İnceleme bekleyen puan yok."

## Bitti sayılır

- [ ] Öğretmen puanı düzeltti, öğrencinin raporunda yeni puan göründü
- [ ] Lint ve build geçiyor
