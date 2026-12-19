# U1 - Arayüz iskeleti

Sayfa yollarını ve boş sayfaları hazırla. Diğerleri kendi sayfalarını bunun üzerine yazar.

**Önce bitmesi gereken:** Yok, hemen başlayabilirsin  
**Dal:** `feature/u1-arayuz-iskeleti`

## Dosyalar

`web/package.json`, `web/src/App.jsx`, `web/src/api.js`, `web/src/auth.jsx`, `web/src/useApi.js`, `web/src/labels.js`, `web/src/components/Layout.jsx`, boş `web/src/pages/` ve `web/src/components/teacher/` dosyaları

## Adımlar

1. Paketleri kur: `npm --prefix web install react-router@8 recharts@3`
2. `auth.jsx`: giriş yapan kullanıcıyı ve `/api/me` bilgisini veren `useAuth()`. Eski `useAuth.js` dosyasını sil.
3. `useApi.js`: veri çeken `useApi(path, { intervalMs })`. `api.js` hatalarına `status` ve `code` ekle.
4. Yolları bağla:

   | Yol | Öğrenci | Öğretmen |
   |---|---|---|
   | `/giris` | `Login` | `Login` |
   | `/` | `StudentHome` | `TeacherHome` |
   | `/kapsul/yeni` | Ana sayfaya döner | `CapsuleForm` |
   | `/kapsul/:id` | `StudentCapsule` | `TeacherCapsule` |
   | `/rapor/:analysisId` | `Report` | `Report` |

5. Boş `ReviewList`, `ClassSummary` ve `TeacherReportPanel` dosyalarını oluştur (`return null`). İçlerini Ceren dolduracak.
6. `labels.js`: [Türkçe adlar tablosu](../../veritabani-ve-api.md#değerlerin-ekrandaki-adları).
7. Giriş yapmayan kullanıcıyı `/giris` sayfasına gönder.

## Bitti sayılır

- [ ] Bütün yollar açılıyor
- [ ] Sayfa yenilenince oturum kapanmıyor
- [ ] Lint ve build geçiyor
