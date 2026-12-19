# Time Capsule

React (Vite) arayüz + Node.js/Express backend. Giriş Firebase Authentication ile yapılır. Sunucuda nginx arkasında, systemd servisi olarak çalışır; Express derlenmiş arayüzü (`web/dist`) de sunar.

## Dokümanlar

**Proje**

- [Proje tanımı](docs/proje-tanimi.md): ürün ne yapar, kapsam, güvenlik, jüri soruları
- [Mimari](docs/mimari.md): genel yapı, klasörler, durumlar, demo, sunucu, iş bölümü
- [Veritabanı ve API](docs/veritabani-ve-api.md): tablolar, uçlar, örnek yanıtlar
- [Agent](docs/agent.md): araçlar, puanlama, Gemini kullanımı
- [graphify](docs/graphify.md): projenin bilgi grafı ve Claude Code ile kullanımı

**Hackathon**

- [Katılımcı Rehberi](docs/katilimci-rehberi.md): tema, kurallar, saat planı, değerlendirme
- [README Şablonu](docs/readme-sablonu.md): teslimden önce bu README'nin doldurulması gereken format

## Gereksinimler

- Node.js 22 veya üstü (bkz. `.nvmrc`)
- Git

## Yerelde çalıştırma

```bash
git clone https://github.com/tegemenozyurek/time-capsule.git
cd time-capsule
npm install
npm --prefix web install
cp .env.example .env            # FIREBASE_PROJECT_ID ve GEMINI_API_KEY değerlerini girin
cp web/.env.example web/.env    # Firebase web config değerlerini girin
```

İki terminal açın:

```bash
npm run dev       # backend: http://localhost:3000
npm run dev:web   # arayüz:  http://localhost:5173 (/api isteklerini backend'e yönlendirir)
```

Kontrol: `curl http://localhost:3000/health` → `{"status":"ok", ...}`

Testler: `npm test`

## Proje yapısı

```
src/
  app.js      # Express uygulaması ve route'lar
  auth.js     # Firebase ID token doğrulama middleware'i
  index.js    # Sunucuyu başlatan giriş noktası
web/          # React + Vite + Tailwind arayüz
  src/firebase.js  # Firebase Auth başlatma (Analytics kullanılmaz)
  src/api.js       # Token'ı otomatik ekleyen fetch yardımcısı
test/         # node:test ile yazılmış testler
deploy/       # Sunucu kurulum ve deploy betikleri
```

`/api` altındaki tüm uçlar giriş ister: istek `Authorization: Bearer <Firebase ID token>` başlığı taşımalıdır. Arayüzde `apiFetch()` bunu otomatik ekler. Route içinde giriş yapan kullanıcı `req.user` (`uid`, `email`, `name`, `provider`) ile okunur.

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
   cp deploy/.env.example deploy/.env   # SSH_TARGET, DOMAIN ve FIREBASE_PROJECT_ID değerlerini girin
   ```
4. `web/.env` dosyasının dolu olduğundan emin olun: arayüz deploy sırasında sizin makinenizde derlenir.

### Deploy

```bash
git checkout main && git pull
./deploy/deploy.sh
```

Betik arayüzü derler, kodu sunucuya gönderir, bağımlılıkları kurar, servisi yeniden başlatır ve `/health` kontrolü yapar.

`deploy/setup-server.sh` sunucuyu kurar (Node, nginx, systemd). Tekrar çalıştırmak güvenlidir. Servis ayarı değiştiğinde, örneğin veritabanı yolu eklendiğinde, bir kez daha çalıştırın.

Gizli değerler sunucudaki `$APP_DIR/.env` dosyasına elle yazılır:

```bash
GEMINI_API_KEY=...
DEMO_MODE=true
```

`.env.example` dosyasını sunucuya olduğu gibi kopyalamayın: içindeki `HOST=0.0.0.0` uygulamayı nginx'i atlayarak dışarı açar. Veritabanı `/var/lib/time-capsule/app.db` yolunda durur, deploy onu silmez.

> Okul Wi‑Fi'ı SSH bağlantılarını ve sunucu alan adını engelliyor. Deploy ve test için mobil veri / hotspot kullanın.

## Ortam değişkenleri

| Değişken | Varsayılan | Açıklama |
|---|---|---|
| `PORT` | `3000` | Sunucunun dinlediği port |
| `HOST` | `0.0.0.0` | Dinlenen adres |
| `NODE_ENV` | `development` | Ortam adı |
| `FIREBASE_PROJECT_ID` | yok | ID token doğrulaması için Firebase proje kimliği (servis hesabı anahtarı gerekmez) |

Veritabanı, agent ve demo modu yazıldıkça şu değişkenler de kullanılacak: `DB_PATH`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `DEMO_MODE`, `TEACHER_UIDS`, `DEMO_STUDENT_UIDS`. Açıklamaları [mimaride](docs/mimari.md#7-ortam-değişkenleri-ve-sunucu).

Arayüzün değişkenleri `web/.env` içindedir (`VITE_FIREBASE_*`, bkz. `web/.env.example`).

Yeni bir değişken eklediğinizde `.env.example` dosyasını da güncelleyin. Gerçek değerler içeren `.env` dosyaları commit'lenmez.
