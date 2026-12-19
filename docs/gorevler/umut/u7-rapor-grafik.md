# U7 - Rapor: grafik ve kavramlar

Raporun alt bölümü.

**Önce bitmesi gereken:** [U6](u6-rapor-yanitlar.md)  
**Dal:** `feature/u7-rapor-grafik`

## Dosyalar

`web/src/pages/Report.jsx`, `web/src/components/report/CriteriaChart.jsx`, `ConceptList.jsx`, `HowPrepared.jsx`

## Adımlar

1. Her ölçüt için iki çubuk: ilk yanıt gri, ikinci yanıt yeşil. Üstünde adları da yazsın.
2. `in_review` puanın yerine "Öğretmen inceliyor", `unscored` yerine "Değerlendirilmedi" yaz. Sıfır gösterme.
3. Kavramları değişim etiketiyle listele. İki yanıtta da hatalı olanları ayrı kartta öne çıkar.
4. "Bu rapor nasıl hazırlandı?" adlı açılır bölümde agent adımlarını göster.
5. Öğretmene öğrencinin adını ve `<TeacherReportPanel report={data} onChange={reload} />` bileşenini göster.

## Bitti sayılır

- [ ] Gelişen, gerileyen ve puanı incelemede olan üç rapor doğru görünüyor
