# E1 - Hesaplar ve sunucu bilgileri

Firebase girişini açıp demo hesaplarını oluştur. Kod yazılmaz.

**Önce bitmesi gereken:** Yok, hemen başlayabilirsin

## Adımlar

1. Firebase konsolunda Authentication → Sign-in method: **Email/Password** ve **Google** girişini aç.
2. Settings → Authorized domains listesine `group6.gdgoncampusyu.com` ekle.
3. Users bölümünde 7 hesap aç: 1 öğretmen, 5 jüri öğrencisi, 1 sunum öğrencisi. Şifrelerde `:` ve `,` olmasın, başka yerde kullandığın bir şifreyi yazma.
4. Öğretmenin UID'sini `.env` içindeki `TEACHER_UIDS`, altı öğrencininkini `DEMO_STUDENT_UIDS` satırına virgülle yaz.
5. `web/.env` değerlerini Umut ve Ceren'e, jüri hesaplarını Umut'a özelden gönder.

## Bitti sayılır

- [ ] E-posta ile giriş yerelde çalışıyor
- [ ] Umut ve Ceren `web/.env` değerlerini aldı
