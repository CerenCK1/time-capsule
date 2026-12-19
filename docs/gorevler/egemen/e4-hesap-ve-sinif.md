# E4 - Hesap ve sınıf API'si

Kullanıcı adını kaydetsin, öğrenci sınıfa kodla katılsın.

**Önce bitmesi gereken:** [E2](e2-backend-iskeleti.md)  
**Dal:** `feature/e4-hesap-ve-sinif`

## Dosyalar

`src/routes/me.js`, `src/routes/classes.js`, `test/me.test.js`, `test/classes.test.js`

## Adımlar

1. `GET /api/me`: kullanıcı bilgisi ve demo modunun açık olup olmadığı.
2. `PATCH /api/me`: yalnızca ad değişir (1-80 karakter). Rol değiştirilemez.
3. `GET /api/classes`: öğretmenin kendi sınıfları veya öğrencinin katıldıkları. Katılım kodunu yalnızca öğretmen görür.
4. `POST /api/classes/join`: kodla katılma. Yanlış kod `404`, zaten üyeyse hata yok. Dakikada en fazla 10 deneme.

## Bitti sayılır

- [ ] Dört uç [sözleşmedeki biçimde](../../veritabani-ve-api.md#örnek-yanıtlar) yanıt veriyor
- [ ] Öğretmenin sınıfa katılamadığını ve rolün değişmediğini gösteren testler geçiyor
