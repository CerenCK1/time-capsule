# U5 - Kapsül ekranı

Öğrencinin yanıt yazdığı ve geri sayımı gördüğü sayfa.

**Önce bitmesi gereken:** [U4](u4-ogrenci-paneli.md)  
**Dal:** `feature/u5-kapsul-ekrani`

## Dosyalar

`web/src/pages/StudentCapsule.jsx`, `web/src/components/student/`

## Adımlar

1. Duruma göre ekran göster:

   | Durum | Ekran |
   |---|---|
   | `active` | Soru, yanıt alanı, eminlik kaydırıcısı |
   | `locked` | Kilit ve geri sayım. Demo modunda "Açılış gününe git" |
   | `ready` | Soru ve yanıt alanı. İlk yanıt gösterilmez |
   | `analyzing`, `completed`, `failed` | Rapor sayfasına gider |
   | `missed` | Neden karşılaştırma yapılamadığı |

2. Yanıt alanına `0 / 4000` sayacı ekle.
3. Öğrenci kaydırıcıya dokunmadan gönderemesin.
4. Göndermeden önce onay iste: "Gönderdikten sonra değiştiremezsin."
5. İkinci yanıttan sonra rapor sayfasını aç.

## Bitti sayılır

- [ ] Her durumun ekranı görüldü
- [ ] Gerçek API ile ilk ve ikinci yanıt gönderildi
