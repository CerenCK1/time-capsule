# Hackathon Backend

Node.js + Express backend. Sunucuda nginx arkasında, systemd servisi olarak çalışır.

## Hackathon dokümanları

- [Katılımcı Rehberi](docs/katilimci-rehberi.md): tema, kurallar, saat planı, değerlendirme
- [README Şablonu](docs/readme-sablonu.md): teslimden önce bu README'nin doldurulması gereken format

## Gereksinimler

- Node.js 20 veya üstü (önerilen: 22, bkz. `.nvmrc`)
- Git

## Yerelde çalıştırma

```bash
git clone https://github.com/tegemenozyurek/hackathon19.12.git
cd hackathon19.12
npm install
cp .env.example .env
npm run dev
```

Kontrol: `curl http://localhost:3000/health` → `{"status":"ok", ...}`

Testler: `npm test`

## Proje yapısı

```
src/
  app.js      # Express uygulaması ve route'lar
  index.js    # Sunucuyu başlatan giriş noktası
test/         # node:test ile yazılmış testler
deploy/       # Sunucu kurulum ve deploy betikleri
```

Yeni bir endpoint eklerken route'u `src/app.js` içine (ya da `src/routes/` altında ayrı bir dosyaya) yazın ve `test/` altına testini ekleyin.

## Çalışma düzeni

1. `main` her zaman çalışır durumda tutulur, doğrudan `main`'e push yapılmaz.
2. Her iş için `main`'den yeni bir branch açın:
   ```bash
   git checkout main && git pull
   git checkout -b feature/kisa-aciklama
   ```
3. Değişikliklerinizi commit'leyip branch'i push edin, GitHub'da `main`'e Pull Request açın.
4. CI (`npm test`) geçtikten ve bir takım arkadaşı baktıktan sonra merge edin.

Branch isimleri: `feature/...`, `fix/...`, `chore/...`

## Sunucuya deploy

Sunucu bilgileri (adres, şifre) **repoya konmaz**. Takım içinde özel olarak paylaşılır.

### İlk kez deploy yapacak kişi için

1. SSH anahtarı oluşturun (yoksa):
   ```bash
   mkdir -p ~/.ssh && ssh-keygen -t ed25519 -N "" -f ~/.ssh/id_ed25519
   ```
2. `~/.ssh/id_ed25519.pub` dosyasının içeriğini sunucu erişimi olan takım arkadaşına gönderin. O kişi anahtarı sunucuya ekler:
   ```bash
   ssh root@SUNUCU 'cat >> ~/.ssh/authorized_keys' < arkadas_key.pub
   ```
3. Deploy ayarlarını oluşturun:
   ```bash
   cp deploy/.env.example deploy/.env   # SSH_TARGET ve DOMAIN değerlerini girin
   ```

### Deploy

```bash
git checkout main && git pull
./deploy/deploy.sh
```

Betik kodu sunucuya gönderir, bağımlılıkları kurar, servisi yeniden başlatır ve `/health` kontrolü yapar.

`deploy/setup-server.sh` yalnızca sunucu ilk kurulurken bir kez çalıştırılır (Node, nginx, systemd); tekrar çalıştırmaya gerek yoktur.

> Okul Wi‑Fi'ı SSH bağlantılarını ve sunucu alan adını engelliyor. Deploy ve test için mobil veri / hotspot kullanın.

## Ortam değişkenleri

| Değişken | Varsayılan | Açıklama |
|---|---|---|
| `PORT` | `3000` | Sunucunun dinlediği port |
| `HOST` | `0.0.0.0` | Dinlenen adres |
| `NODE_ENV` | `development` | Ortam adı |

Yeni bir değişken eklediğinizde `.env.example` dosyasını da güncelleyin. Gerçek değerler içeren `.env` dosyaları commit'lenmez.
