# TimeCapsule AI

> **See how your mind grows.** / Düşüncelerinin nasıl geliştiğini keşfet.

Öğrenci aynı soruyu üç ay arayla iki kez yanıtlar. İkinci yanıtını gönderdiğinde zaman kapsülü açılır. Öğrenci iki açıklamasını yan yana görür ve düşüncesinde neyin değiştiğini kendi cümlelerinden takip eder.

## 1. Proje özeti

### Öğretmen hangi sorulara yanıt bulur?

- Öğrenci yalnızca yeni bir terim mi kullanıyor, yoksa kavramlar arasındaki ilişkiyi de açıklayabiliyor mu?
- Hangi yanlışlar devam ediyor?
- Bir sonraki derste hangi konuyu tekrar ele almak gerekiyor?

**Her öğrencinin gelişimi kendi geçmiş yanıtıyla karşılaştırılır.** Öğretmen, yapay zekânın yorumunu dayandığı cümlelerle birlikte inceleyebilir.

### Bir kapsülün yolculuğu

| # | Aşama | Uygulamada ne olur? |
|---|---|---|
| 1 | Hazırlık | Öğretmen sınıfı, soruyu, değerlendirme ölçütlerini ve kapsülün açılacağı tarihi belirler. |
| 2 | İlk yanıt | Öğrenci cevabını yazar ve cevabından ne kadar emin olduğunu belirtir. Sistem yanıtı kilitler. |
| 3 | İkinci yanıt | Belirlenen gün geldiğinde öğrenci, ilk cevabını görmeden aynı soruyu yeniden yanıtlar. |
| 4 | Karşılaştırma | Yapay zekâ iki yanıttan alıntılar yaparak yeni kavramları, değişen açıklamaları ve açık kalan noktaları gösterir. |
| 5 | Geri bildirim | Öğrenci gelişimini görür. Öğretmen sınıfın ihtiyacına göre kısa bir tekrar etkinliği seçer. |

### Bir günlük prototipin hedefi

Ekip tüm akışı tek bir sınıf, bir açık uçlu soru ve iki yanıtla gösterebilmeli. Jüri demosunda tarih ilerletme özelliği bekleme süresini canlandırır.

## 2. Sınıf ve kapsül yönetimi

### Öğretmen paneli

Öğretmen ders, seviye ve dönem bilgileriyle sınıf oluşturur. Öğrenciler sınıfa sınıf kodu veya QR kodla katılır. Panelde yaklaşan açılışlar, bekleyen yanıtlar, katılım oranı ve sınıf raporları yer alır.

> Örnek panel: 4 sınıf, 120 öğrenci. 24 kapsülün 16'sı tamamlanmış, 8'i açılmayı bekliyor. Katılım oranı %92.

### Kapsül oluşturma formu

| Alan | Örnek kayıt |
|---|---|
| Başlık ve sınıf | İklim Değişikliği / Coğrafya / 9-A |
| Soru | Küresel ısınma neden oluşur? |
| İlk yanıt ve açılış tarihi | 19 Eylül 2026 ve 19 Aralık 2026 |
| Beklenen kazanım | Sera etkisini neden-sonuç ilişkisiyle açıklayabilme |
| Anahtar kavramlar | Karbon, atmosfer, sera gazı |
| Soru kaynağı | Öğretmenin yazdığı ya da yapay zekânın önerilerinden seçtiği soru |

### Öğrenci paneli ve kapsül durumları

Öğrenci kapsüllerini tarihe göre sıralı görür. İlk yanıtını verdikten sonra açılışa kalan süreyi takip eder. İkinci yanıtı gönderdiğinde karşılaştırma ekranı açılır.

| Durum | Kullanıcının yapabileceği işlem |
|---|---|
| `Draft` / Taslak | Öğretmen soruyu ve ölçütleri düzenler. |
| `Active` / Açık | Öğrenci ilk yanıtını gönderir. |
| `Locked` / Kilitli | Öğrenci açılış tarihini görür. İlk yanıt gizlidir. |
| `Ready` / Hazır | Öğrenci ikinci yanıtını verir. |
| `Completed` / Tamamlandı | İki yanıt ve gelişim raporu birlikte görüntülenir. |

## 3. Örnek gelişim raporu: "Depremler neden meydana gelir?"

**Eylül / İlk yanıt**
> "Depremler yerin altında oluşan hareketlerden dolayı meydana gelir."

**Aralık / İkinci yanıt**
> "Tektonik levhaların hareketleri sonucunda fay hatlarında gerilim birikir. Biriken enerjinin aniden açığa çıkmasıyla sismik dalgalar oluşur ve deprem meydana gelir."

**Öğrenciye geri bildirim:** İlk yanıtında yer altındaki hareketlerden söz etmiştin. Şimdi gerilim birikimi ile sismik dalgalar arasındaki ilişkiyi de açıklıyorsun.

### İki yanıtta hangi ölçütler değişti?

| Ölçüt | Eylül | Aralık |
|---|---|---|
| Kavramsal bilgi | 30 | 85 |
| Neden-sonuç ilişkisi | 25 | 90 |
| Terim kullanımı | 15 | 85 |
| Açıklama yeterliliği | 35 | 90 |

Puanlar 100 üzerindendir ve kurgusal demo verileridir. Arayüzde her ölçüt için iki çubuk gösterilir: gri çubuk eylül, yeşil çubuk aralık yanıtıdır. Öğretmen her ölçütü ve puanın gerekçesini kontrol eder.

### Yanıttan kanıt ve takip sorusu

"Gerilim birikir" ve "enerjinin aniden açığa çıkması" ifadeleri, öğrencinin olayların sırasını açıklayabildiğini gösteriyor. Öğretmen bir sonraki adımda şu soruyu sorabilir: "Sismik dalgalar yer yüzeyinde nasıl hissedilir?"

### Sınıf raporu

Örnek bir sınıfta 30 öğrencinin 24'ü yeni kavramları doğru kullanırken 8'i neden-sonuç ilişkisini açıklamakta zorlanmış olabilir. Bu iki grup örtüşebilir. Öğretmen anonim örnekleri inceleyip ortak bir tekrar etkinliği planlar.

## 4. Kişisel öğrenme geçmişi

### Cevaptan emin olma düzeyi

Öğrenci her yanıt için 0 ile 100 arasında bir eminlik değeri seçer. Öğretmen bu beyanı, aynı cevabın ölçütlere göre aldığı yeterlilik puanıyla yan yana görür.

| Örnek öğrenci | Eminlik | Yeterlilik | Öğretmenin takip sorusu |
|---|---|---|---|
| A | %30 | %85 | Hangi kısımdan emin olamadın? |
| B | %90 | %40 | Bu sonuca nasıl ulaştın? |
| C | %80 | %85 | Başka bir örnek verebilir misin? |

Bu karşılaştırma yalnızca ilgili yanıtı kapsar. Öğrencinin kişiliği veya genel özgüveni hakkında sonuç çıkarılmaz.

### Bilgi ağı / Knowledge DNA

Her kapsülde kavramlar ve aralarındaki ilişkiler görünür hâle gelir. Örneğin "fosil yakıt kullanımı" ile "atmosferdeki karbondioksit artışı" arasındaki bağlantı öğrencinin kendi cümlesiyle gösterilir. Açıklamalar dört etiketten birini alır: yeni, doğru, kısmi ve hatalı.

### Kalıcılık ve dönem hikâyesi

Aynı kavram için bir hafta, bir ay ve dönem sonunda farklı sorular sorulabilir. Öğrenci kendi yanıtlarını bir zaman çizelgesinde izler. Dönem sonunda yapay zekâ bu yanıtlardan örnekler seçerek kısa bir gelişim hikâyesi hazırlar.

### Kapsül türleri

| Tür | Öğrencinin yapacağı çalışma |
|---|---|
| Bilgi ve problem çözme | Bir kavramı açıklar veya çözüm adımlarını karşılaştırır. |
| Düşünce ve yaratıcılık | Fikrini gerekçelendirir ve alternatif çözümler önerir. |
| Hedef ve gelecek | Hedeflerini yazar, dönem sonunda gerçekleşenleri inceler. |
| Mektup | Gelecekteki kendisine özel bir mesaj bırakır. |

İsteğe bağlı rozetler ilk yanıtı, beş kapsülü tamamlamayı, yeni kavramlar kullanmayı ve düzenli katılımı ödüllendirir. Öğrenciler arasında sıralama yapılmaz.

## 5. Uygulama planı: bir günlük hackathon

### Kapsam

| Öncelik | Özellikler |
|---|---|
| İlk sürüm | İki rolün (öğretmen ve öğrenci) paneli, kapsül formu, yanıtların kilitlenmesi, ikinci yanıt, yapay zekâ karşılaştırması ve gelişim grafiği |
| Süre kalırsa | Eminlik karşılaştırması, bilgi ağı ve sınıf özeti |
| Sonraki sürüm | Rozetler, veli raporları, bildirimler, kişisel mektuplar ve QR kodla katılım |

### Görev dağılımı (3 kişi)

| Kişi | Sorumluluk |
|---|---|
| 1 | Veritabanı ve API |
| 2 | Ekranlar ve grafikler |
| 3 | Yapay zekâ entegrasyonu, örnek veriler ve demo testi |

### Önerilen teknik yapı

- **Arayüz:** React, Vite ve Tailwind CSS
- **Grafikler:** Recharts
- **Kavram ağı:** React Flow
- **Backend:** Node.js, Express
- **Veritabanı:** SQLite (takımın sunucusunda)
- **Kimlik doğrulama:** Firebase Authentication (e-posta/şifre ve Google ile giriş)
- **Yapay zekâ:** Sunucu, analiz için hackathon sponsorunun sağladığı API anahtarıyla tool-calling destekleyen bir dil modelini çağırır.

### Firebase kullanımı

Firebase'i **yalnızca kimlik doğrulama** için kullanıyoruz. Katılımcı rehberi iki şey istiyor: uygulama **veritabanı dahil** takıma verilen sunucuda çalışmalı ve canlı link `http://group6.gdgoncampusyu.com` olmalı. Buna göre:

| Firebase servisi | Kullanım | Neden? |
|---|---|---|
| Authentication | ✅ Kullanılıyor | Kullanıcı girişi ve kimlik doğrulama. Veritabanı sayılmaz, kurala uyar. |
| Firestore | ❌ Kullanılmıyor | Veritabanının takımın sunucusunda çalışması gerekiyor. Veri sunucudaki SQLite'ta tutulur. |
| Hosting | ❌ Kullanılmıyor | Canlı link takımın alan adında olmalı. Arayüz aynı sunucudan yayınlanır. |
| Storage | ❌ Kullanılmıyor | Kapsamda dosya yükleme yok. |
| Analytics | ❌ Kullanılmıyor | Öğrenci verisi gizliliği. Kullanım verisi Google'a gönderilmez, çerez izni de gerekmez. |

### Giriş ve katılım

- Öğretmen ve öğrenci Firebase Authentication ile e-posta/şifre veya Google hesabıyla giriş yapar.
- Kayıt ekranından açılan her hesap öğrenci olur. Öğretmen rolü yalnızca sunucu tarafında, seed verisiyle verilir. Böylece kimse kendini öğretmen olarak kaydedemez.
- Öğretmen sınıf oluşturduğunda sistem bir sınıf kodu üretir. Öğrenci bu kodu girerek sınıfa katılır.
- Kullanıcının rolü (öğretmen veya öğrenci) Firebase'de değil, backend'deki `Users` tablosunda tutulur. Kullanıcı bu tabloya Firebase UID'siyle bağlanır.
- Jüri için hazır bir öğretmen ve bir öğrenci test hesabı README'de ve teslim formunda paylaşılır.

### Veri modeli

| Veri grubu | Tablolar |
|---|---|
| Kullanıcı ve sınıf | `Users` (Firebase UID, ad, rol), `Classes`, `ClassStudents` |
| Kapsül ve yanıt | `Capsules`, `Questions`, `Responses` |
| Analiz ve gelişim | `AIAnalyses`, `Concepts`, `Achievements` |

### API uçları

| Metot | Yol |
|---|---|
| `POST` | `/api/classes` |
| `POST` | `/api/classes/join` |
| `POST` | `/api/capsules` |
| `GET` | `/api/capsules` |
| `GET` | `/api/capsules/{id}` |
| `POST` | `/api/capsules/{id}/responses` |
| `POST` | `/api/capsules/{id}/analyze` |
| `GET` | `/api/classes/{id}/analytics` |
| `GET` | `/api/students/{id}/progress` |
| `GET` | `/api/students/{id}/knowledge-map` |

### Jüri demosu

1. Şu soruyla başlayın: "Üç ay önce yanlış düşündüğünüz hangi konuda bugün fikriniz değişti?"
2. Kurgusal bir ilk yanıtı kilitleyin.
3. Demo saatini üç ay ileri alın ve jüriden ikinci yanıtı isteyin.
4. Kapsülü açıp değişen ifadeleri ve öğretmenin takip sorusunu gösterin.

## 6. Agentic mimari

### Neden agent?

Normal bir web uygulaması iki yanıtı saklayıp yan yana gösterebilir. Ancak hangi kavramın yeni olduğuna, hangi açıklamanın derinleştiğine ve hangi yanlışın sürdüğüne karar veremez. Tek bir prompt ise yirmi öğrencinin yanıtlarını tutarlı bir ölçütle puanlayamaz, kendi puanını kontrol edemez ve veritabanındaki sınıf verisinden rapor çıkaramaz. TimeCapsule AI'da agent bu işi adım adım ve araç kullanarak yürütür.

**Akış:** `Arayüz -> Express API -> Agent -> Araçlar -> SQLite -> Rapor`

### Agent araçları

| Araç | Ne yapar? |
|---|---|
| `get_capsule` | Kapsülün sorusunu, beklenen kazanımını, anahtar kavramlarını ve ölçütlerini getirir |
| `get_responses` | Öğrencinin ilk ve ikinci yanıtını, eminlik değerleriyle birlikte getirir |
| `extract_concepts` | Her yanıttaki kavramları ve kavramlar arası ilişkileri çıkarır, bunları yeni, doğru, kısmi veya hatalı olarak etiketler |
| `score_response` | Yanıtı dört ölçüte göre 0–100 arası puanlar. Her puan için yanıttan alıntı ve gerekçe yazar |
| `verify_score` | Aynı yanıtı ikinci kez bağımsız puanlar. Fark büyükse puanı "düşük güven" olarak işaretler |
| `compare_responses` | İki yanıtın puan farklarını kodda hesaplar, değişen ve açık kalan noktaları çıkarır |
| `suggest_follow_up` | Öğretmen için bir takip sorusu, öğrenci için kısa bir geri bildirim önerir |
| `get_class_stats` | Sınıf genelinde güçlü ve zayıf kalan ölçütleri hesaplar |
| `save_analysis` | Sonucu `AIAnalyses` ve `Concepts` tablolarına kaydeder |

### Karşılaştırma akışı (`POST /api/capsules/{id}/analyze`)

1. Öğrenci ikinci yanıtı gönderir. Agent `get_capsule` ve `get_responses` ile veriyi çeker.
2. `extract_concepts` ile her iki yanıttaki kavramları ve ilişkileri çıkarır.
3. Her yanıt için `score_response` çağırır, ardından `verify_score` ile puanı kontrol eder.
4. `compare_responses` ile farkları hesaplar.
5. `suggest_follow_up` ile geri bildirim ve takip sorusu üretir.
6. `save_analysis` ile sonucu kaydeder ve kapsülü `Completed` durumuna getirir.

Puan farkları ve sınıf istatistikleri kodda hesaplanır. LLM yalnızca yorumlama, puanlama ve yazma işini yapar. Bu sayede sayılar tekrar edilebilir, yorumlar da öğrencinin gerçek cümlelerine dayanır. Agent'ın adımları arayüzde canlı olarak gösterilir.

> Bu dokümandaki puanlar örnek verilerdir. Uygulamada tüm analizler gerçek LLM çağrılarıyla üretilir. Rehbere göre sabitlenmiş (hardcoded) veya sahte AI yanıtları puan kaybettirir.

## 7. Güvenlik

### Kimlik ve rol kontrolü

- API her istekte `Authorization: Bearer <token>` başlığındaki Firebase ID token'ını Firebase Admin SDK ile doğrular. Token'ı olmayan istek `401` alır.
- Yetki rol bazında kontrol edilir. Sınıf ve kapsül oluşturma, sınıf raporları ve analizi görüntüleme yalnızca öğretmene açıktır. Öğrenci yalnızca kendi yanıtlarını ve raporunu görebilir.
- Öğretmen yalnızca kendi sınıflarının verisine, öğrenci yalnızca üyesi olduğu sınıfların kapsüllerine erişebilir. Başkasına ait bir kaynağa erişim isteği `403` alır.
- Kilitli kapsülde ilk yanıt açılış tarihinden önce **sunucudan da** dönmez. Gizleme sadece arayüzde yapılmaz.
- Demo için tarih ilerletme özelliği yalnızca demo modunda ve öğretmen rolüyle çalışır.

### Gizli anahtar yönetimi

- LLM API anahtarı yalnızca sunucudaki `.env` dosyasında tutulur. `.env` dosyaları `.gitignore` içindedir ve repoda yalnızca `.env.example` dosyaları bulunur.
- Token doğrulaması yalnızca Firebase proje kimliğiyle (`FIREBASE_PROJECT_ID`) yapılır. Firebase servis hesabı anahtarı kullanılmaz, bu yüzden sızabilecek bir yönetici anahtarı da yoktur.
- LLM çağrıları sadece backend'den yapılır. Tarayıcıya hiçbir gizli anahtar gönderilmez. Firebase web yapılandırması tasarım gereği gizli değildir, yine de repoya yazılmaz ve `web/.env` dosyasından okunur.
- Sunucu şifresi ve erişim bilgileri hiçbir dosyaya yazılmaz.

### Girdi ve AI güvenliği

- Tüm istek gövdeleri backend'de doğrulanır: zorunlu alanlar, tarih aralıkları, eminlik değerinin 0–100 arasında olması ve yanıtlar için uzunluk sınırı.
- Yapay zekâ kullanan uçlarda (`/analyze`, soru önerisi) kullanıcı başına istek sınırı (rate limit) uygulanır.
- Prompt injection önlemi: öğrenci yanıtı prompt'a talimat olarak değil, ayrılmış bir veri alanı olarak verilir. Model çıktısı şemaya uygun JSON olarak istenir ve kaydedilmeden önce kodda doğrulanır. Şemaya uymayan çıktı reddedilir ve yeniden denenir.
- Veritabanı sorguları parametreli çalışır. Kullanıcı girdisi SQL metnine eklenmez.
- Ekranda gösterilen tüm kullanıcı metinleri React'in varsayılan kaçışıyla (escape) basılır.

### Öğrenci verisi gizliliği

- LLM'e öğrencinin adı veya e-postası gönderilmez. Yalnızca soru, ölçütler ve yanıt metni gönderilir.
- Sınıf raporlarında öğrenci örnekleri anonim gösterilir.
- Eminlik karşılaştırması yalnızca ilgili yanıtı kapsar. Öğrencinin kişiliği hakkında sonuç çıkarılmaz.
- Demo için kurgusal öğrenci verisi kullanılır. Gerçek öğrenci verisi kişisel veri sayılır ve KVKK kapsamında değerlendirilir.

## 8. Yayın ve teslim

- **Sunucu:** Organizasyonun takıma verdiği sunucu (VM). Uygulama ve SQLite veritabanı bu sunucuda çalışır.
- **Alan adı:** `http://group6.gdgoncampusyu.com`. Rehbere göre HTTP yeterlidir.
- **Yayın:** nginx tüm istekleri Express'e yönlendirir. Express hem `/api` uçlarını hem de derlenmiş React arayüzünü (`web/dist`) sunar ve systemd servisi olarak çalışır.
- **Teslim:** Repo 19:00'da public olmalıdır. README, rehberdeki şablona göre doldurulur; mimari akış, kullanılan hazır şablonlar ve jüri test hesapları README'de yer alır.
- **Code freeze:** 19:00'dan sonra yeni özellik commit'i yapılmaz. 18:30'da yeni özellik eklemeyi bırakıp canlı yayını ve README'yi kontrol ediyoruz.
