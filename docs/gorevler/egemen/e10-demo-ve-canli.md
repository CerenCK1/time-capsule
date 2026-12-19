# E10 - Demo modu ve canlı yayın

Jüri akışı kendi başına deneyip başa dönebilsin.

**Önce bitmesi gereken:** [E7](e7-ornek-veri.md), [E9](e9-ogretmen-ekranlari.md), [C8](../ceren/c8-onay-arayuzu.md), [C9](../ceren/c9-ornek-analizler.md)  
**Dal:** `feature/e10-demo-ve-canli`

## Dosyalar

`src/routes/demo.js`, `test/demo.test.js`, `web/src/pages/TeacherHome.jsx`, `web/src/pages/TeacherCapsule.jsx`

## Adımlar

1. `POST /api/demo/open`: kilitli kapsülün açılış gününü o öğrenci için gelmiş sayar. Öğrenci yalnızca kendisi için kullanır.
2. `POST /api/demo/reset`: öğrencinin kaydını veya öğretmenin onay ve öneri kararlarını ilk hâline döndürür. Analiz sürüyorsa `409`.
3. `DEMO_MODE` kapalıysa iki uç da `404`.
4. Öğretmen paneline "Baştan başla", kilitli öğrencinin satırına "Açılış gününe git" düğmesi ekle.
5. Merge'den sonra `web/.env` içine demo hesaplarını yaz ([U3](../umut/u3-giris.md)) ve `main` dalından deploy et.
6. Sunucuda `$APP_DIR` içinde bir kez çalıştır: `DB_PATH=/var/lib/time-capsule/app.db npm run seed -- --analyze`

## Bitti sayılır

- [ ] Canlı adreste ikinci yanıt, rapor ve "Baştan başla" denendi
- [ ] Canlı `/health` yanıtında `db` ve `llm` değeri `true`
