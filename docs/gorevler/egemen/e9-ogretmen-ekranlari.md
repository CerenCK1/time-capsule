# E9 - Öğretmen ekranları

Öğretmen panelini, kapsül formunu ve kapsül sayfasını yap. Umut'un hazır bileşenlerini kullan.

**Önce bitmesi gereken:** [E8](e8-ogretmen-api.md), [U2](../umut/u2-tasarim-sistemi.md)  
**Dal:** `feature/e9-ogretmen-ekranlari`

## Dosyalar

`web/src/pages/TeacherHome.jsx`, `web/src/pages/CapsuleForm.jsx`, `web/src/pages/TeacherCapsule.jsx`

## Adımlar

1. **Panel:** "Yeni kapsül" düğmesi, sınıfın katılım kodu, kapsül kartları ve Ceren'in `<ReviewList />` bileşeni.
2. **Form:** başlık, sınıf, soru, kazanım, kavramlar, açılış tarihi. "Taslak kaydet" ve "Yayınla" düğmeleri. Yayınlamadan önce onay iste.
3. **Kapsül sayfası:** taslaksa formu göster. Yayındaysa `<ClassSummary capsuleId />` ve öğrenci listesi. Raporu olan öğrenciden `/rapor/:analysisId` sayfasına bağlantı ver.
4. Her ekranda yükleniyor, boş ve hata durumunu göster.

## Bitti sayılır

- [ ] Formdan yayınlanan kapsül öğrenci hesabında göründü
- [ ] Lint ve build geçiyor
