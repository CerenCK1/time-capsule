# E2 - Backend iskeleti

Veritabanını ve bütün boş route dosyalarını hazırla. Ceren C4'e bununla başlar, bu yüzden önce bunu bitir.

**Önce bitmesi gereken:** Yok, hemen başlayabilirsin  
**Dal:** `feature/e2-backend-iskeleti`

## Dosyalar

`package.json`, `src/app.js`, `src/index.js`, `src/auth.js`, `src/config.js`, `src/db/`, `src/middleware/`, `src/routes/`, `src/agent/queue.js`, `test/`

## Adımlar

1. Paketleri kur: `npm install better-sqlite3@13 @google/genai@3 zod@4`
2. `package.json` komutlarına ekle: `"seed": "node --env-file-if-exists=.env src/db/seed.js"`
3. `src/config.js`: `.env` değerlerini okuyan `loadConfig()`.
4. `src/db/schema.sql`: [sözleşmedeki SQL](../../veritabani-ve-api.md#veritabanı) aynen. `src/db/index.js`: dosyayı açan ve tablolar yoksa kuran `openDb(path)`.
5. `src/middleware/` ve `src/db/access.js`: [ortak kurallardaki](../ortak-kurallar.md#backend) yardımcılar.
6. `src/routes/` içinde boş router'lar: `me`, `classes`, `capsules`, `summary`, `analyses`, `review`, `demo`. Hepsini `app.js` içinde bağla. `summary` de `/capsules` yoluna, `review` ise doğrudan `/api` altına bağlanır.
7. Giriş yapan kullanıcı `users` tablosunda yoksa `student` olarak ekle.
8. `src/agent/queue.js`: şimdilik boş `enqueue` ve `resume`.
9. `/health` yanıtına `db` ve `llm` alanlarını ekle.
10. `test/helpers.js`: bellekte veritabanı ve sahte girişle uygulamayı açan `makeApp()`. Mevcut testleri buna uyarla.

## Test et

- İlk istek kullanıcıyı öğrenci olarak ekliyor, ikinci istek çoğaltmıyor
- Bilinmeyen yol `404`, bozuk JSON `400` dönüyor

## Bitti sayılır

- [ ] `npm test` geçiyor
- [ ] `http://localhost:3000/health` yanıtında `"db":true` var
- [ ] Ekibe "E2 merge edildi" yazıldı
