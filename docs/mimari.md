# Mimari

TimeCapsule AI'ın nasıl kurulacağını anlatır. Ürünün ne yaptığı ve kuralların gerekçesi [proje tanımında](proje-tanimi.md).

| Dosya | İçerik | Kim için? |
|---|---|---|
| Bu dosya | Genel yapı, kararlar, klasörler, durumlar, ekranlar, demo, sunucu, iş bölümü | Herkes |
| [veritabani-ve-api.md](veritabani-ve-api.md) | Tablolar, API uçları, örnek yanıtlar | Herkes |
| [api-ornekleri.md](api-ornekleri.md) | Çalışan uçların örnek istek, yanıt ve hataları | Herkes |
| [agent.md](agent.md) | Araçlar, karar noktaları, puanlama, Gemini kullanımı | Ceren |
| [gorevler/](gorevler/README.md) | Kim, neyi, hangi sırayla yapacak | Herkes |
| [graphify.md](graphify.md) | Projenin bilgi grafı ve Claude Code ile kullanımı | Herkes |

> **Bugünkü durum (19 Aralık 2026):** Kodda Firebase girişi, `GET /api/me` ve `GET /health` çalışıyor. Geri kalan her şey bu belgelerdeki tasarıma göre yazılacak.

## 1. Genel yapı

```mermaid
flowchart LR
  UI["React arayüzü"]
  FB["Firebase Authentication"]
  GM["Gemini API"]
  subgraph VM["Takımın sunucusu: tek Node süreci"]
    API["Express API"]
    Q["Analiz kuyruğu"]
    AG["Agent döngüsü"]
    T["Araçlar"]
    DB[("SQLite")]
  end
  UI -->|"giriş"| FB
  UI -->|"token ile istek"| API
  UI -.->|"1,5 saniyede bir durum sorar"| API
  API --> DB
  API -->|"ikinci yanıt gelince"| Q --> AG
  AG <-->|"sıradaki adım ne?"| GM
  AG --> T
  T -->|"puanla, kavram çıkar"| GM
  T --> DB
```

Öğrenci ikinci yanıtını gönderince API yanıtı kaydeder, analizi kuyruğa koyar ve beklemeden cevap döner. Agent arka planda çalışır, her adımını veritabanına yazar. Arayüz bu kaydı düzenli aralıklarla okuyarak adımları canlı gösterir.

### Temel kararlar

| Karar | Neden |
|---|---|
| Tek Node süreci, tek SQLite dosyası | Bir sunucumuz ve kısa bir süremiz var. Ayrı kuyruk veya veritabanı servisi, kurulumu ve hata ihtimalini artırır. |
| SQLite sürücüsü `better-sqlite3` 13 | Hazır derlenmiş gelir, sunucuda derleme istemez. Node 22 gerektirir. |
| LLM: Gemini, model `gemini-helium` | Araç çağırmayı ve JSON şemasını destekler. Model adı `GEMINI_MODEL` ile değişir. |
| Gemini'ye giden tek dosya `src/agent/gemini.js` | Sağlayıcı değişirse yalnızca bu dosya değişir. Testler de yerine sahte model koyabilir. |
| Öğrencinin durumu saklanmaz, hesaplanır | Durum zaten yanıtlardan, tarihten ve analizden çıkar. Ayrıca saklanırsa bir noktada gerçeği yansıtmaz. |
| Canlı adımlar için düzenli sorgu (polling) | Tarayıcının `EventSource` nesnesi `Authorization` başlığı gönderemez. Polling nginx ayarı istemez, sayfa yenilenince de adımlar kaybolmaz. |
| Agent araçları öğrenci veya kapsül kimliği almaz | Kimliği sunucu bağlar. Yanıtın içine gizlenen bir talimat başka öğrencinin verisini isteyemez. |

## 2. Klasörler

Her dosyanın tek sahibi vardır, ayrıntısı [görev planında](gorevler/README.md). Kişi 1 Egemen, Kişi 2 Umut, Kişi 3 Ceren'dir. Başkasının dosyasında değişiklik gerekiyorsa önce ona haber verin, böylece merge çakışmaları azalır.

| Yol | İçerik | Sahibi |
|---|---|---|
| `src/index.js` | Sunucuyu başlatır, veritabanını açar, yarım kalan analizleri yeniden kuyruğa koyar | Kişi 1 |
| `src/app.js` | `createApp({ db, queue, config, verifyIdToken, now, webDist })`: route'ları bağlar | Kişi 1 |
| `src/auth.js` | Firebase token doğrulama (hazır) | Kişi 1 |
| `src/config.js` | Ortam değişkenlerini okur ve denetler | Kişi 1 |
| `src/db/` | `schema.sql`, bağlantı ve ilk kurulum | Kişi 1 |
| `src/middleware/` | Rol kontrolü, istek sınırı, hata biçimi | Kişi 1 |
| `src/routes/` | `me`, `classes`, `capsules`, `demo` | Kişi 1 |
| `src/routes/` | `analyses`, `review`, `summary` | Kişi 3 |
| `src/domain/capsuleState.js` | Öğrencinin kapsüldeki durumu (bölüm 3) | Kişi 1 |
| `src/domain/scoring.js`, `quotes.js`, `reportView.js` | Puan birleştirme, sonuç, alıntı doğrulama, role göre rapor alanları | Kişi 3 |
| `src/agent/` | `gemini.js`, `run.js`, `tools.js`, `prompts.js`, `queue.js`, `analyzeSeed.js` | Kişi 3 |
| `src/db/seed.js` | Kurgusal sınıf ve yanıtlar | Kişi 1 |
| `web/src/` | `pages/`, `components/`, `api.js` (aşağıdaki iki satır hariç) | Kişi 2 |
| `web/src/pages/` | `TeacherHome`, `TeacherCapsule`, `CapsuleForm` | Kişi 1 |
| `web/src/components/teacher/` | `ReviewList`, `TeacherReportPanel`, `ClassSummary` | Kişi 3 |
| `test/` | Her klasörün testi aynı adla: `test/scoring.test.js` gibi | Kodu yazan |

`src/domain/` altındaki fonksiyonlar veritabanı veya ağ kullanmaz, yalnızca girdiden çıktı üretir. Ürünün kuralları burada durur, bu yüzden en kolay test edilen yer de burasıdır.

Kod, tablo ve alan adları İngilizce yazılır. Arayüz metinleri ile ölçüt, kavram değişimi gibi ürün değerleri Türkçedir.

## 3. Kapsül ve öğrenci durumları

Kapsülün kendisi yalnızca `draft` (taslak) veya `published` (yayında) olur. Aşağıdaki durumlar ise **her öğrenci için ayrı** hesaplanır. Böylece bir öğrencinin bitirmesi kapsülü başkaları için kapatmaz.

```mermaid
stateDiagram-v2
  [*] --> active: kapsül yayınlandı
  active --> locked: ilk yanıt gönderildi
  active --> missed: açılış günü geldi, ilk yanıt yok
  locked --> ready: açılış günü geldi
  ready --> analyzing: ikinci yanıt gönderildi
  analyzing --> completed: rapor hazır
  analyzing --> failed: analiz hata verdi
  failed --> analyzing: yeniden denendi
```

| Durum | Ekrandaki adı | Öğrenci ne görür ve ne yapar? |
|---|---|---|
| `active` | Açık | Soruyu görür, ilk yanıtını ve eminlik değerini gönderir. |
| `locked` | Kilitli | Açılışa kalan süreyi görür. İlk yanıtını göremez. |
| `ready` | Hazır | İlk yanıtını görmeden ikinci yanıtını yazar. |
| `analyzing` | Analiz ediliyor | İki yanıtını yan yana ve agent'ın adımlarını canlı görür. |
| `completed` | Tamamlandı | Gelişim raporunu görür. |
| `failed` | Analiz tamamlanamadı | İki yanıtını görür, "Yeniden dene" düğmesini kullanır. |
| `missed` | Kaçırıldı | İlk yanıt verilmediği için karşılaştırma yapılamayacağını görür. |

`src/domain/capsuleState.js`:

```js
// Öğrencinin bir kapsüldeki durumu. Veritabanına yazılmaz, her istekte hesaplanır.
export function studentState({ capsule, first, second, analysis, demoOpen = false, now = new Date() }) {
  if (capsule.status !== 'published') return null; // taslak: öğrenciye 404
  const open = demoOpen || now >= new Date(capsule.opens_at);
  if (second) {
    if (analysis?.status === 'completed') return 'completed';
    return analysis?.status === 'failed' ? 'failed' : 'analyzing';
  }
  if (first) return open ? 'ready' : 'locked';
  return open ? 'missed' : 'active';
}
```

**Üç kural her yerde geçerlidir:**

1. İlk yanıtın metni, ikinci yanıt kaydedilene kadar öğrenciye hiçbir uçtan dönmez. Öğretmen kendi sınıfının yanıtlarını gönderildiği anda görebilir.
2. Yanıtın kaçıncı olduğunu istemci değil sunucu belirler: `active` durumunda birinci, `ready` durumunda ikinci yanıttır. Diğer durumlarda sunucu `409` döner.
3. Kapsül yayınlandıktan sonra soru, kazanım ve kavramlar değişmez. Değişirse iki yanıt farklı sorulara verilmiş olur.

## 4. Bir analizin yaşam döngüsü

```mermaid
sequenceDiagram
  actor S as Öğrenci
  participant UI as Arayüz
  participant API as Express API
  participant DB as SQLite
  participant AG as Agent
  participant G as Gemini
  S->>UI: İkinci yanıtı gönderir
  UI->>API: POST /api/capsules/1/responses
  API->>DB: Yanıt ve analiz kaydı (tek işlemde)
  API-->>UI: 201, analysisId
  API->>AG: Kuyruğa ekler
  par Agent çalışır
    loop save_analysis kabul edilene kadar
      AG->>G: Geçmiş ve araç listesi
      G-->>AG: Çağrılacak araçlar
      AG->>DB: Adımı ve sonucu yazar
    end
  and Arayüz izler
    loop 1,5 saniyede bir
      UI->>API: GET /api/analyses/12
      API-->>UI: Durum ve adımlar
    end
  end
  UI->>S: Karşılaştırma ekranı
```

Bir şey ters giderse:

| Sorun | Ne olur? |
|---|---|
| Gemini geçici hata döner (`429`, `5xx`) | SDK isteği bekleyerek iki kez daha dener. |
| Agent 14 tur veya 120 saniye içinde bitiremez | Analiz `failed` olur, öğrenci veya öğretmen yeniden başlatabilir. |
| Sunucu analiz sırasında yeniden başlar | Açılışta yarım kalan analizler yeniden kuyruğa girer. Üçüncü denemeden sonra `failed` olur. |
| Öğrenci düğmeye iki kez basar | Veritabanı aynı tur için ikinci yanıtı reddeder, API `409` döner. |

Bu durumların hiçbirinde öğrencinin yanıtı kaybolmaz. İki yanıt yan yana her zaman gösterilir, çünkü bunun için LLM gerekmez.

## 5. Ekranlar

| Yol | Öğrenci | Öğretmen |
|---|---|---|
| `/giris` | Giriş, kayıt (ad alanıyla) ve demo düğmeleri | Aynı ekran |
| `/` | Kapsül kartları, sınıf koduyla katılma | Kapsüller ve sayaçlar, inceleme bekleyen puanlar |
| `/kapsul/yeni` | - | Kapsül formu, taslak kaydetme ve yayınlama |
| `/kapsul/:id` | Duruma göre yanıt formu, geri sayım veya bilgi ekranı | Öğrenci listesi ve sınıf özeti |
| `/rapor/:analysisId` | Canlı adımlar, ardından karşılaştırma | Aynı rapor, ek olarak gerekçeler, puan düzeltme ve öneri |

Yönlendirme için `react-router`, grafik için `recharts` kullanılır. `GET /api/me` yanıtındaki `role` hangi panelin açılacağını belirler.

- Her ekranın yükleniyor, boş ve hata durumu vardır. Yeni kayıt olan öğrenci boş liste değil, sınıfa katılma alanını görür.
- Öğrenci ekranları 360 piksel genişlikte tek sütun çalışır.
- İlk yanıt gri, ikinci yanıt yeşildir. Renge ek olarak çubukların üstünde "İlk yanıt" ve "İkinci yanıt" yazar.
- Yanıt göndermeden önce onay istenir, çünkü gönderilen yanıt değiştirilemez.

## 6. Demo modu ve örnek veri

Jüri 19:00 ile 19:45 arasında uygulamayı takım yanında olmadan dener. `DEMO_MODE=true` iken şunlar açılır:

| Özellik | Nasıl çalışır? |
|---|---|
| "Öğretmen olarak dene", "Öğrenci olarak dene" | Hazır Firebase hesabıyla tek tıkla giriş yapar. Jüri üyeleri birbirinin kaydını değiştirmesin diye en az beş öğrenci hesabı açılır. Düğme bunlardan birini rastgele seçer ve o tarayıcıda hep aynısını kullanır. Hesapların şifreleri README'de de yazar, gizli bilgi değildir. |
| "Açılış gününe git" | Yalnızca seçilen öğrenci ve kapsül için açılış gününü gelmiş sayar. Öğrenci kendi kaydında, öğretmen kendi sınıfında kullanır. Düğme yalnızca `locked` durumunda çıkar: ilk yanıtını vermemiş öğrencide gün ilerlerse kapsül "Kaçırıldı" olur. İkinci yanıtın tarihi kapsülün açılış günü olarak kaydedilir. |
| "Baştan başla" | Öğrencinin kendi demo kaydını, öğretmenin de sınıfındaki puan onaylarını ve öneri kararlarını ilk hâline döndürür. Sonraki jüri üyesi akışı yeniden deneyebilir. Analiz sürerken çalışmaz. |

`npm run seed` şu kapsülleri oluşturur ve tekrar çalıştırıldığında veriyi çoğaltmaz. UID listelerini okuyabilmesi için `package.json` içinde `node --env-file-if-exists=.env src/db/seed.js` olarak tanımlanır:

| Kapsül | Açılış | Jüri öğrencisinin durumu |
|---|---|---|
| İklim Değişikliği: "Küresel ısınma neden oluşur?" | 19 Aralık 2026 | `ready`: ilk yanıtı hazır, ikinci yanıtını hemen yazabilir |
| Depremler: "Depremler neden meydana gelir?" | 15 Ocak 2027 | `locked`: geri sayımı görür, "Açılış gününe git" ile açar |
| Fotosentez: "Bitkiler besinini nasıl üretir?" | 19 Mart 2027 | `active`: ilk yanıtını kendisi yazar |

İlk kapsülde altı kurgusal öğrencinin iki yanıtı da bulunur: gelişen, yanlışı süren (iki öğrenci), "bilmiyorum" ile başlayan, gerileyen ve konu dışı yazan. Böylece sınıf özeti dolu görünür ve agent'ın farklı yollar izlediği gösterilebilir. Fizikteki Serbest Düşme kapsülünde de üç kurgusal öğrenci vardır. Demo öğrencisi her durumdan bir kapsül görür: hazır, kilitli, açık ve kaçırılmış.

Seed yalnızca yanıtları yazar. Raporları `npm run seed -- --analyze` ile **gerçek agent** üretir, elle yazılmış puan kullanılmaz. Öğrenciler sırayla analiz edilir, çünkü agent bir yanlışın sınıfta yaygın olduğunu daha önce biten raporlardan anlar.

Sunumda README'de olmayan ayrı bir öğrenci hesabı kullanın ve onu da `DEMO_STUDENT_UIDS` listesine ekleyin. Öğretmen hesabı ortaktır, çünkü seed bütün demo sınıflarını (9-A Coğrafya, 10-B Fizik, 11-A Biyoloji) ona bağlar: sunumdan önce "Baştan başla" ile onayları geri alın. Firebase oturumu aynı tarayıcının sekmelerinde ortaktır, bu yüzden öğretmeni normal pencerede, öğrenciyi gizli pencerede açın.

## 7. Ortam değişkenleri ve sunucu

| Değişken | Yerelde | Sunucuda |
|---|---|---|
| `GEMINI_API_KEY` | `.env` | `$APP_DIR/.env` |
| `GEMINI_BACKUP_KEYS` | İsteğe bağlı yedek anahtarlar, virgülle. İlki yanıt vermezse sırayla denenir. | `$APP_DIR/.env` |
| `GEMINI_MODEL` | Boş bırakılırsa `gemini-helium` | Aynı |
| `DB_PATH` | Boş bırakılırsa `data/app.db` | systemd verir: `/var/lib/time-capsule/app.db` |
| `DEMO_MODE` | `true` | `true` |
| `TEACHER_UIDS` | Öğretmen yapılacak Firebase UID'leri, virgülle | `$APP_DIR/.env` |
| `DEMO_STUDENT_UIDS` | Jüri ve sunum öğrencilerinin UID'leri, virgülle | `$APP_DIR/.env` |
| `VITE_DEMO_*` | `web/.env`: demo düğmelerinin hesapları | Arayüz yerelde derlendiği için gerekmez |

Veritabanı bilerek uygulama klasörünün dışında durur. `deploy.sh` sunucudaki klasörü `rsync --delete` ile eşitler, içeride kalan bir veritabanı her deploy'da silinirdi.

**Sunucuda bir kez yapılacaklar:**

1. `./deploy/setup-server.sh` betiğini yeniden çalıştırın. Servise veritabanı klasörünü ve `.env` dosyasını tanıtır, gerekiyorsa Node'u 22'ye yükseltir.
2. Sunucuda `$APP_DIR/.env` dosyasını oluşturun, yalnızca yukarıdaki değerleri yazın ve `chmod 600` ile koruyun. `.env.example` dosyasını olduğu gibi kopyalamayın: içindeki `HOST=0.0.0.0`, uygulamayı nginx'i atlayarak dışarı açar.
3. Firebase konsolunda `group6.gdgoncampusyu.com` adresini yetkili alan adlarına ekleyin, yoksa Google ile giriş çalışmaz.
4. `main` dalından deploy edin, ardından sunucuda `$APP_DIR` içinde `DB_PATH=/var/lib/time-capsule/app.db npm run seed -- --analyze` komutunu bir kez çalıştırın. `DB_PATH` yazılmazsa seed, uygulamanın okumadığı başka bir dosyayı doldurur.

`GET /health` yanıtına `db` ve `llm` alanları eklenmeli. Böylece `deploy.sh` eksik anahtarı veya açılamayan veritabanını hemen gösterir.

## 8. Testler

`createApp` ve agent dış dünyayı parametre olarak alır. Testler bellekte çalışan bir veritabanı (`:memory:`), sahte token doğrulayıcı ve sahte model kullanır, yani internet veya anahtar gerektirmez. Sahte model yalnızca testlerde bulunur: canlıda anahtar yoksa analiz hata verir, uydurma sonuç dönmez.

Önce yazılması gereken testler:

- İkinci yanıt gelmeden ilk yanıtın metni hiçbir öğrenci ucundan dönmüyor.
- Öğrenci başka öğrencinin raporuna, öğretmen başka öğretmenin kapsülüne erişince `403` alıyor.
- Bir öğrenci bitirdiğinde diğer öğrencinin durumu değişmiyor.
- Yanıtta geçmeyen alıntı reddediliyor.
- İki yanıt doğrulanmadan `save_analysis` kabul edilmiyor.
- Düşük güvenli puan, öğretmen onaylayana kadar öğrenciye dönmüyor.

## 9. İş bölümü ve yapım sırası

| Kişi | Sorumluluk |
|---|---|
| 1 - Egemen | Veritabanı, API, yetki kuralları, örnek veri, öğretmen ekranları, deploy |
| 2 - Umut | Tasarım sistemi, öğrenci ekranları, rapor, grafikler, telefon görünümü |
| 3 - Ceren | Agent, puanlama, analiz ve onay API'si ile arayüzü, README |

Görev kodları, saatler ve dosya sahipliği [görev planında](gorevler/README.md).

Her adım canlı sunucuda çalışır hâle gelmeden sonrakine geçmeyin:

1. **Ortak sözleşme:** `schema.sql` eklenir. Kişi 2, [örnek yanıtlarla](veritabani-ve-api.md#örnek-yanıtlar) ekranlara başlar. Kişi 3, Gemini anahtarını ve [örnek kodu](agent.md#gemini-kullanımı) tek bir gerçek istekle dener: agent'ın tamamı buna dayanır ve henüz gerçek anahtarla denenmedi.
2. **Uçtan uca ince yol:** Seed'deki hazır kapsüle ikinci yanıt gönderilir, agent çalışır, rapor ekranı açılır.
3. **Agent'ın karar noktaları:** Uyuşmazlık, "bilmiyorum", süren yanlış ve canlı adımlar.
4. **Öğretmen tarafı:** İnceleme listesi, puan düzeltme, öneri, sınıf özeti, kapsül formu.
5. **Demo modu:** Tek tıkla giriş, "Baştan başla", kurgusal öğrencilerin gerçek analizleri, telefonda deneme.
6. **18:30:** Yeni özellik durur. README doldurulur, canlı adres sunum bilgisayarında denenir.

Süre yetmezse özellikler şu sırayla çıkarılır: sınıfa kodla katılma, taslak düzenleme (form doğrudan yayınlar), öneriyi kabul veya reddetme, sınıf özetindeki ortalamalar ve en son kapsül formu. Seed'deki veri bunlar olmadan da demoyu taşır. Form sona kalır, çünkü öğretmen hesabıyla giren jüri üyesi önce onu arar. İkinci yanıt, agent, rapor, puan onayı ve "Baştan başla" çıkarılmaz.

## 10. Sık yapılabilecek hatalar

- **Ayrı dallardan deploy:** `deploy.sh` o an açık olan klasörü gönderir. İki kişi farklı dallardan deploy ederse birbirinin işini ezer, bu yüzden yalnızca `main` yayınlanır.
- **Yakalanmayan hata:** Express 4, `async` route içindeki hatayı yakalamaz ve Node süreci herkes için kapanır. `async` route'ları, hatayı `next(err)` ile ileten bir sarmalayıcıya alın. Kuyruktaki analizin hatası da yakalanıp `failed` olarak yazılmalı.
- **`foreign_keys`:** SQLite bu ayarı her bağlantıda kapalı başlatır. Bağlantı açılınca `PRAGMA foreign_keys = ON` çalıştırılmalı.
- **Tarihler:** Hepsi UTC ve ISO 8601 olarak saklanır. "19 Aralık 2026" açılışı Türkiye saatiyle 00.00'dır, yani `2026-12-18T21:00:00.000Z`.
- **Öğretmen rolü:** Seed öğretmeni Firebase UID'siyle eşler. E-postayla eşlenirse o adresle önce kayıt olan biri öğretmen yetkisi alabilir.
- **Yerel veritabanı:** `data/` klasörü repoya ve sunucuya gönderilmez.
