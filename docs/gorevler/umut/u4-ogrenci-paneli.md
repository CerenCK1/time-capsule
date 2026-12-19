# U4 - Öğrenci paneli

Öğrencinin kapsüllerini gördüğü ana sayfa.

**Önce bitmesi gereken:** [U2](u2-tasarim-sistemi.md)  
**Dal:** `feature/u4-ogrenci-paneli`

## Dosyalar

`web/src/pages/StudentHome.jsx`, `web/src/components/student/CapsuleCard.jsx`, `web/src/components/student/JoinClass.jsx`

## Adımlar

1. Kapsül kartı: başlık, ders, durum, açılış tarihi veya kalan süre, tek bir düğme.
2. Hazır (`ready`) kapsül en dikkat çeken kart olsun.
3. Sınıf koduyla katılma alanı. Yanlış kodda altında hata göster.
4. Kapsülü olmayan öğrenciye ne yapacağını anlat.
5. `me.demo` doğruysa onay isteyen "Baştan başla" düğmesi göster.
6. API hazır değilse [örnek yanıtlarla](../../veritabani-ve-api.md#örnek-yanıtlar) çalış, örnek veriyi commit etme.

## Bitti sayılır

- [ ] Gerçek API ile liste ve sınıfa katılma çalışıyor
- [ ] Boş, yükleniyor ve hata durumları var
