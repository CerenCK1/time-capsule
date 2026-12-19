# E3 - İlk deploy

Boş iskeleti canlıya al. Sorunlar son dakikaya kalmasın.

**Önce bitmesi gereken:** [E2](e2-backend-iskeleti.md)

## Adımlar

1. Mobil hotspot'a bağlan, okul Wi-Fi'ı sunucuyu engelliyor.
2. `deploy/.env` dosyasını doldur ve `./deploy/setup-server.sh` çalıştır.
3. Sunucuda `$APP_DIR/.env` dosyasını elle oluştur: `GEMINI_API_KEY`, `DEMO_MODE=true`, `TEACHER_UIDS`, `DEMO_STUDENT_UIDS`. Sonra `chmod 600` ile koru.
4. `main` dalındayken `./deploy/deploy.sh` çalıştır.

## Bitti sayılır

- [ ] `http://group6.gdgoncampusyu.com` giriş ekranını açıyor
- [ ] Canlı `/health` çalışıyor
