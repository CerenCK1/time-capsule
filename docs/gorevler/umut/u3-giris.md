# U3 - Giriş ekranı

Giriş, kayıt ve tek tıkla demo girişi.

**Önce bitmesi gereken:** [U2](u2-tasarim-sistemi.md)  
**Dal:** `feature/u3-giris`

## Dosyalar

`web/src/pages/Login.jsx` (eski `web/src/Login.jsx` buraya taşınır), `web/src/App.jsx` (yalnızca bu import), `web/.env.example`

## Adımlar

1. Ekranı yeni tasarıma geçir.
2. Kayıt formuna ad alanı ekle. Hesap açılınca adı `PATCH /api/me` ile kaydet.
3. "Öğretmen olarak dene" ve "Öğrenci olarak dene" düğmelerini ekle. Hesaplar `web/.env` dosyasından gelir:

   ```text
   VITE_DEMO_TEACHER=eposta:sifre
   VITE_DEMO_STUDENTS=eposta1:sifre1,eposta2:sifre2
   ```

4. Öğrenci hesabını rastgele seç ve o tarayıcıda hep aynısını kullan.
5. `web/.env` yoksa demo düğmelerini gizle. Bu şifreleri herkes görebilir, sunum öğrencisini yazma.

## Bitti sayılır

- [ ] Giriş, kayıt, Google ve demo düğmeleri çalışıyor
- [ ] Hatalı şifrede Türkçe mesaj çıkıyor
