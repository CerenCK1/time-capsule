# Hackathon Backend

## Yerelde çalıştırma

```bash
npm install
cp .env.example .env
npm run dev
```

Kontrol: `curl http://localhost:3000/health`

Test: `npm test`

## Sunucuya kurulum

Sunucu bilgileri repoya **konmaz**. `deploy/.env.example` dosyasını `deploy/.env` olarak kopyalayıp doldurun (gitignored).

```bash
cp deploy/.env.example deploy/.env   # SSH_TARGET ve DOMAIN değerlerini girin
./deploy/setup-server.sh             # bir kez: Node 22, nginx, systemd
./deploy/deploy.sh                   # her güncellemede: kodu gönderir, yeniden başlatır, /health kontrol eder
```

Not: Okul Wi‑Fi'ı SSH'ı engelliyor, mobil veri / hotspot kullanın.
