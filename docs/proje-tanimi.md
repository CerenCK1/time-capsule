# TimeCapsule AI

> **See how your mind grows.** / Düşüncelerinin nasıl geliştiğini keşfet.

Öğrenci aynı soruyu üç ay arayla iki kez yanıtlar. İkinci yanıtını gönderdiğinde zaman kapsülü açılır. Öğrenci iki açıklamasını yan yana görür ve düşüncesinde neyin değiştiğini kendi cümlelerinden takip eder.

Bu belge ürünün ne yaptığını ve nedenini anlatır. Teknik tasarım ayrı dosyalarda: [mimari](mimari.md), [veritabanı ve API](veritabani-ve-api.md), [agent](agent.md). Kimin ne yapacağı [görev planında](#10-görev-planı).

## 1. Proje özeti

### Problem

Not, öğrencinin sınav günü ne bildiğini gösterir. Düşüncesinin nasıl değiştiğini ve hangi yanlışın aylar sonra hâlâ sürdüğünü göstermez. Bir öğretmenin otuz öğrencinin eylül ve aralık yanıtlarını aynı ölçütle okuyup karşılaştırması da pratikte mümkün değildir.

### Öğretmen hangi sorulara yanıt bulur?

- Öğrenci yalnızca yeni bir terim mi kullanıyor, yoksa kavramlar arasındaki ilişkiyi de açıklayabiliyor mu?
- Hangi yanlışlar devam ediyor?
- Bir sonraki derste hangi konuyu tekrar ele almak gerekiyor?

**Her öğrencinin gelişimi kendi geçmiş yanıtıyla karşılaştırılır.** Öğretmen, yapay zekânın yorumunu dayandığı cümlelerle birlikte inceleyebilir.

### Bir kapsülün yolculuğu

| # | Aşama | Uygulamada ne olur? |
|---|---|---|
| 1 | Hazırlık | Öğretmen sınıfı, soruyu, beklenen kazanımı, anahtar kavramları ve kapsülün açılacağı tarihi belirler. |
| 2 | İlk yanıt | Öğrenci cevabını yazar ve cevabından ne kadar emin olduğunu belirtir. Sistem yanıtı kilitler. |
| 3 | İkinci yanıt | Belirlenen gün geldiğinde öğrenci, ilk cevabını görmeden aynı soruyu yeniden yanıtlar. |
| 4 | Karşılaştırma | Agent iki yanıttan alıntılar yaparak yeni kavramları, değişen açıklamaları ve süren yanlışları gösterir. |
| 5 | Geri bildirim | Öğrenci gelişimini hemen görür. Öğretmen, agent'ın emin olamadığı puanları onaylar ve önerdiği takip sorusunu ya da tekrar etkinliğini değerlendirir. |

### Bir günlük prototipin hedefi

Ekip tüm akışı tek bir sınıf, bir açık uçlu soru ve iki yanıtla gösterebilmeli. Jüri demosunda tarih ilerletme özelliği bekleme süresini canlandırır.

## 2. Sınıf ve kapsül yönetimi

### Öğretmen paneli

Öğretmen ders, seviye ve dönem bilgileriyle sınıf oluşturur. Öğrenciler sınıfa sınıf koduyla katılır. Panelde yaklaşan açılışlar, bekleyen yanıtlar, onay bekleyen puanlar, katılım oranı ve sınıf raporları yer alır. Katılım oranı, ilk yanıtı veren öğrencilerin sınıf mevcuduna oranıdır.

> Örnek panel: 4 sınıf, 120 öğrenci. 24 kapsülün 16'sı açılmış, 8'i açılmayı bekliyor. Katılım oranı %92.

### Kapsül oluşturma formu

| Alan | Örnek kayıt |
|---|---|
| Başlık ve sınıf | İklim Değişikliği / Coğrafya / 9-A |
| Soru | Küresel ısınma neden oluşur? |
| Açılış tarihi | 19 Aralık 2026. Kapsül 19 Eylül'de yayınlandı, ilk yanıtlar açılış gününe kadar kabul edildi. |
| Beklenen kazanım | Sera etkisini neden-sonuç ilişkisiyle açıklayabilme |
| Anahtar kavramlar | Karbon, atmosfer, sera gazı |

Kapsül, öğretmen yayınlayana kadar taslaktır. Yayınlandıktan sonra soru, kazanım ve kavramlar değişmez, çünkü iki yanıtın aynı soruya verilmiş olması gerekir.

### Öğrenci paneli ve kapsül durumları

Öğrenci kapsüllerini tarihe göre sıralı görür. İlk yanıtını verdikten sonra açılışa kalan süreyi takip eder. İkinci yanıtı gönderdiğinde karşılaştırma ekranı açılır.

Taslak, kapsülün durumudur. Diğer durumlar her öğrenci için ayrı tutulur: bir öğrencinin bitirmesi kapsülü sınıfın geri kalanı için kapatmaz.

| Durum | Ne olur? |
|---|---|
| Taslak | Öğretmen soruyu, kazanımı ve kavramları düzenler. Öğrenci kapsülü görmez. |
| Açık | Öğrenci ilk yanıtını gönderir. |
| Kilitli | Öğrenci açılış tarihini görür. İlk yanıtı gizlidir. |
| Hazır | Öğrenci, ilk yanıtını görmeden ikinci yanıtını verir. |
| Analiz ediliyor | Öğrenci iki yanıtını yan yana ve agent'ın adımlarını canlı görür. |
| Tamamlandı | İki yanıt ve gelişim raporu birlikte görüntülenir. |
| Kaçırıldı | Öğrenci açılış gününe kadar ilk yanıtını vermemiştir, karşılaştırma yapılamaz. |

Analiz hata verirse yanıtlar kaybolmaz. İki yanıt yine yan yana görünür ve analiz yeniden başlatılabilir.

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

Puanlar 100 üzerindendir. Bu tablodaki sayılar yalnızca belgedeki örnektir, uygulamadaki bütün puanları agent üretir. Arayüzde her ölçüt için iki çubuk gösterilir: gri çubuk ilk yanıt, yeşil çubuk ikinci yanıttır.

Dört ölçüt her kapsülde aynıdır. Öğretmenin yazdığı kazanım ve anahtar kavramlar, bu ölçütlerin neye göre puanlanacağını belirler. Yeterlilik puanı, iki yanıtta da görünen ölçütlerin ortalamasıdır: onay bekleyen puan hesaba katılmaz. Ölçütlerin tanımı [rubrikte](agent.md#rubrik).

### Raporda kim ne görür?

| Bilgi | Öğrenci | Öğretmen |
|---|---|---|
| İki yanıt, alıntılar, kavramlar ve geri bildirim | Hemen | Hemen |
| Puanlar | Hemen. Agent'ın emin olamadığı puanın yerinde "Öğretmen inceliyor" yazar. | Hemen, gerekçeleriyle |
| Puanı onaylama veya düzeltme | - | Var. Raporlar öğretmenin puanını kullanır. |
| Takip sorusu veya tekrar etkinliği önerisi | - | Var. Öğretmen kabul eder veya reddeder. |

### Yanıt gelişmemişse

Rapor yalnızca gelişimi değil, değişmeyen ve gerileyen yanıtı da gösterir. Gerileyen öğrenciye suçlayıcı bir dil kullanılmaz, yeniden bakması gereken nokta gösterilir.

"Bilmiyorum" geçerli bir ilk yanıttır ve 0 puanla başlangıç noktası sayılır. Konu dışı yanıt puanlanmaz, öğretmene bırakılır.

### Yanıttan kanıt ve takip sorusu

"Gerilim birikir" ve "enerjinin aniden açığa çıkması" ifadeleri, öğrencinin olayların sırasını açıklayabildiğini gösteriyor. Öğretmen bir sonraki adımda şu soruyu sorabilir: "Sismik dalgalar yer yüzeyinde nasıl hissedilir?"

Rapordaki her alıntının öğrencinin yanıtında birebir geçtiği kodda kontrol edilir. Alıntılar yanıtın üzerinde vurgulanır.

### Sınıf raporu

Örnek bir sınıfta 30 öğrencinin 24'ü yeni kavramları doğru kullanırken 8'i neden-sonuç ilişkisini açıklamakta zorlanmış olabilir. Bu iki grup örtüşebilir. Rapor en yaygın süren yanlışı ve kaç öğrencide görüldüğünü de listeler. Öğretmen anonim örnekleri inceler, agent'ın önerdiği ortak tekrar etkinliğini kullanıp kullanmayacağına karar verir.

## 4. Kişisel öğrenme geçmişi

### Cevaptan emin olma düzeyi

Öğrenci her yanıt için 0 ile 100 arasında bir eminlik değeri seçer. Öğretmen bu beyanı, aynı cevabın ölçütlere göre aldığı yeterlilik puanıyla yan yana görür.

| Örnek öğrenci | Eminlik | Yeterlilik | Öğretmenin takip sorusu |
|---|---|---|---|
| A | %30 | %85 | Hangi kısımdan emin olamadın? |
| B | %90 | %40 | Bu sonuca nasıl ulaştın? |
| C | %80 | %85 | Başka bir örnek verebilir misin? |

Bu karşılaştırma yalnızca ilgili yanıtı kapsar. Öğrencinin kişiliği veya genel özgüveni hakkında sonuç çıkarılmaz. Eminlik değeri ilk sürümden itibaren kaydedilir, karşılaştırma ekranı süre kalırsa eklenir.

### Bilgi ağı / Knowledge DNA

Her kapsülde kavramlar ve aralarındaki ilişkiler görünür hâle gelir. Örneğin "fosil yakıt kullanımı" ile "atmosferdeki karbondioksit artışı" arasındaki bağlantı öğrencinin kendi cümlesiyle gösterilir.

Her kavram iki ayrı bilgi taşır: doğruluğu (doğru, kısmi, hatalı) ve iki yanıt arasındaki değişimi (yeni, ilerledi, korundu, sürüyor, geriledi, artık geçmiyor). Böylece hem yeni hem hatalı olan bir kavram da doğru gösterilir ve süren yanlışlar ayırt edilir.

### Kalıcılık ve dönem hikâyesi

Aynı kavram için bir hafta, bir ay ve dönem sonunda farklı sorular sorulabilir. Öğrenci kendi yanıtlarını bir zaman çizelgesinde izler. Dönem sonunda yapay zekâ bu yanıtlardan örnekler seçerek kısa bir gelişim hikâyesi hazırlar.

### Kapsül türleri

| Tür | Öğrencinin yapacağı çalışma |
|---|---|
| Bilgi ve problem çözme | Bir kavramı açıklar veya çözüm adımlarını karşılaştırır. |
| Düşünce ve yaratıcılık | Fikrini gerekçelendirir ve alternatif çözümler önerir. |
| Hedef ve gelecek | Hedeflerini yazar, dönem sonunda gerçekleşenleri inceler. |
| Mektup | Gelecekteki kendisine özel bir mesaj bırakır. |

İlk sürümde yalnızca bilgi ve problem çözme türü var. Diğer türler farklı ölçütler gerektirir.

İsteğe bağlı rozetler ilk yanıtı, beş kapsülü tamamlamayı, yeni kavramlar kullanmayı ve düzenli katılımı ödüllendirir. Öğrenciler arasında sıralama yapılmaz.

## 5. Uygulama planı: bir günlük hackathon

### Kapsam

| Öncelik | Özellikler |
|---|---|
| İlk sürüm | İki rolün (öğretmen ve öğrenci) paneli, sınıf koduyla katılım, kapsül formu, yanıtların kilitlenmesi, ikinci yanıt, agent analizi ve canlı adımları, gelişim raporu ve grafiği, öğretmenin puan onayı, takip önerisi, küçük sınıf özeti, demo modu |
| Süre kalırsa | Eminlik karşılaştırması, bilgi ağı, sınıf oluşturma ekranı, öğrencinin yansıtma cümlesi |
| Sonraki sürüm | Rozetler, veli raporları, bildirimler, QR kodla katılım, yapay zekânın soru önermesi, diğer kapsül türleri, dönem hikâyesi |

Süre yetmezse nelerin hangi sırayla çıkarılacağı [mimaride](mimari.md#9-iş-bölümü-ve-yapım-sırası).

### Plana eklenen özellikler

| Özellik | Ne kazandırır? | Öncelik |
|---|---|---|
| Alıntı doğrulama | Yapay zekânın uydurduğu bir cümle rapora giremez. | İlk sürüm |
| Kör ve çift puanlama | Puanlayan model yanıtın ilk mi ikinci mi olduğunu bilmez ve her yanıtı iki kez puanlar. Artış, modelin beklentisinden kaynaklanmaz. | İlk sürüm |
| Süren yanlış takibi | Öğretmenin "Hangi yanlışlar devam ediyor?" sorusunu hem öğrenci hem sınıf düzeyinde yanıtlar. | İlk sürüm |
| Öğretmen onayı | Agent emin olamadığı puanı öğretmene bırakır. Son sözü öğretmen söyler. | İlk sürüm |
| Agent önerisi | Süren yanlış tek öğrencideyse takip sorusu, sınıfta yaygınsa tekrar etkinliği önerir. | İlk sürüm |
| "Bu rapor nasıl hazırlandı?" | Agent'ın adımları canlı izlenir ve raporda kalıcı olarak saklanır. | İlk sürüm |
| Demo modu | Tek tıkla giriş, "Açılış gününe git" ve "Baştan başla". Her jüri üyesi akışı kendi başına dener, diğerini etkilemez. | İlk sürüm |
| Telefon uyumu | Öğrenci ekranları telefonda çalışır. Rehber responsive tasarıma bonus puan veriyor. | İlk sürüm |
| Yansıtma cümlesi | Rapordan sonra öğrenciye tek soru sorulur: "Düşünceni ne değiştirdi?" Yanıt puanlanmaz. | Süre kalırsa |

### Görev dağılımı (3 kişi)

| Kişi | Sorumluluk |
|---|---|
| Egemen | Full stack: veritabanı, API, öğretmen ekranları, demo modu ve deploy |
| Umut | Tasarım odaklı frontend: tasarım sistemi, öğrenci ekranları, rapor |
| Ceren | Full stack: agent, analiz API'si, öğretmen onayı arayüzü |

Görevlerin tamamı, sırası ve kimin hangi dosyada çalıştığı [görev planında](#10-görev-planı).

### Önerilen teknik yapı

- **Arayüz:** React, Vite ve Tailwind CSS
- **Grafikler:** Recharts
- **Kavram ağı:** React Flow (süre kalırsa)
- **Backend:** Node.js 22, Express
- **Veritabanı:** SQLite (takımın sunucusunda)
- **Kimlik doğrulama:** Firebase Authentication (e-posta/şifre ve Google ile giriş)
- **Yapay zekâ:** Google Gemini (`gemini-helium`). Sunucu, modeli araç çağırma özelliğiyle kullanır.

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

- Öğretmen ve öğrenci Firebase Authentication ile e-posta/şifre veya Google hesabıyla giriş yapar. Kayıt formu ad da sorar, öğretmen öğrenciyi listede adıyla görür.
- Kayıt ekranından açılan her hesap öğrenci olur. Öğretmen rolü yalnızca sunucu tarafında, seed verisiyle verilir. Böylece kimse kendini öğretmen olarak kaydedemez.
- Öğretmen sınıf oluşturduğunda sistem bir sınıf kodu üretir. Öğrenci bu kodu girerek sınıfa katılır.
- Kullanıcının rolü (öğretmen veya öğrenci) Firebase'de değil, backend'deki `users` tablosunda tutulur. Kullanıcı bu tabloya Firebase UID'siyle bağlanır.
- Jüri için hazır test hesapları README'de ve teslim formunda paylaşılır. Giriş ekranındaki "Öğretmen olarak dene" ve "Öğrenci olarak dene" düğmeleri bu hesapları kullanır. Sunum için README'de olmayan ayrı bir öğrenci hesabı ayrılır.

### Jüri demosu

1. Şu soruyla başlayın: "Üç ay önce yanlış düşündüğünüz hangi konuda bugün fikriniz değişti?"
2. "Depremler" kapsülünü gösterin. İlk yanıt kilitli, öğrenci onu göremiyor.
3. "Açılış gününe git" düğmesiyle tarihi ilerletin ve jüriden ikinci yanıtı isteyin.
4. Agent'ın adımlarını canlı izletin.
5. Değişen ifadeleri ve agent'ın öğretmene bıraktığı öneriyi gösterin.
6. Sınıf özetinden farklı bir yoldan geçmiş ikinci bir raporu açın ve agent'ın orada neden farklı davrandığını anlatın.

## 6. Agentic mimari

### Neden agent?

Normal bir web uygulaması iki yanıtı saklayıp yan yana gösterebilir. Ancak hangi kavramın yeni olduğuna, hangi açıklamanın derinleştiğine ve hangi yanlışın sürdüğüne karar veremez. Tek bir prompt ise kendi puanını kontrol edemez, alıntısının gerçek olup olmadığını bilemez ve sınıf verisine bakıp öğretmene ne önereceğini seçemez. TimeCapsule AI'da agent bu işi adım adım ve araç kullanarak yürütür.

**Akış:** `Arayüz -> Express API -> Agent -> Araçlar -> SQLite -> Rapor`

### Agent nerede karar verir?

1. **Yanıt değerlendirilebilir mi?** Puanlar, "bilmiyorum" olarak işaretler veya konu dışı diye öğretmene bırakır.
2. **İki puanlama uyuşmadıysa ne yapmalı?** Yanıtı yeniden puanlar veya kararı öğretmene bırakır.
3. **Öğretmene ne önermeli?** Sınıf verisine bakar, takip sorusu ile tekrar etkinliği arasında seçim yapar.

Bu yüzden iki öğrencinin raporu farklı adımlardan geçebilir. Jüri bu farkı raporun altındaki adım listesinde görebilir.

### Karşılaştırma akışı

1. Öğrenci ikinci yanıtı gönderir. Sunucu yanıtı kaydeder ve analizi arka planda kendisi başlatır.
2. Agent kapsülü ve iki yanıtı okur, kavramları ve aralarındaki ilişkileri çıkarır.
3. Yanıtları puanlar, ardından aynı yanıtları bağımsız olarak ikinci kez puanlayıp kendini kontrol eder.
4. Puan farklarını ve kavramlardaki değişimi koda hesaplatır.
5. Süren bir yanlış varsa sınıf verisine bakar, öğretmene bir öneri bırakır.
6. Öğrenciye geri bildirim yazar ve sonucu kaydeder. O öğrencinin durumu "Tamamlandı" olur.

Puan farkları ve sınıf istatistikleri kodda hesaplanır. LLM yalnızca yorumlama, puanlama ve yazma işini yapar. Farklar bu sayede tekrar edilebilir, yorumlar da öğrencinin gerçek cümlelerine dayanır. Agent'ın adımları arayüzde canlı olarak gösterilir. Araçların tam listesi ve puanlama kuralları [agent.md](agent.md) dosyasında.

> Bu dokümandaki puanlar örnek verilerdir. Uygulamada tüm analizler gerçek LLM çağrılarıyla üretilir. Rehbere göre sabitlenmiş (hardcoded) veya sahte AI yanıtları puan kaybettirir.

## 7. Güvenlik

### Kimlik ve rol kontrolü

- API her istekte `Authorization: Bearer <token>` başlığındaki Firebase ID token'ını Firebase Admin SDK ile doğrular. Token'ı olmayan istek `401` alır.
- Yetki rol bazında kontrol edilir. Sınıf ve kapsül oluşturma, sınıf raporları, puan gerekçeleri ve öneriler yalnızca öğretmene açıktır. Öğrenci yalnızca kendi yanıtlarını ve kendi raporunu görebilir.
- Öğretmen yalnızca kendi sınıflarının verisine, öğrenci yalnızca üyesi olduğu sınıfların kapsüllerine erişebilir. Başkasına ait bir kaynağa erişim isteği `403` alır.
- İlk yanıt, öğrenci ikinci yanıtını gönderene kadar **sunucudan da** dönmez. Gizleme sadece arayüzde yapılmaz. Öğretmen kendi sınıfının yanıtlarını görebilir.
- Öğretmen rolü e-postayla değil Firebase UID'siyle verilir. Aksi hâlde o e-postayla önce kayıt olan biri öğretmen yetkisi alabilir.
- Tarih ilerletme yalnızca demo modunda çalışır. Öğrenci kendi kaydını, öğretmen kendi sınıfındaki bir öğrencinin kaydını ilerletebilir. Başka kimse etkilenmez.

### Gizli anahtar yönetimi

- Gemini API anahtarı yalnızca sunucudaki `.env` dosyasında tutulur. `.env` dosyaları `.gitignore` içindedir ve repoda yalnızca `.env.example` dosyaları bulunur.
- Token doğrulaması yalnızca Firebase proje kimliğiyle (`FIREBASE_PROJECT_ID`) yapılır. Firebase servis hesabı anahtarı kullanılmaz, bu yüzden sızabilecek bir yönetici anahtarı da yoktur.
- LLM çağrıları sadece backend'den yapılır. Tarayıcıya hiçbir gizli anahtar gönderilmez. Firebase web yapılandırması tasarım gereği gizli değildir, yine de repoya yazılmaz ve `web/.env` dosyasından okunur.
- Sunucu şifresi ve erişim bilgileri hiçbir dosyaya yazılmaz.

### Girdi ve AI güvenliği

- Tüm istek gövdeleri backend'de doğrulanır: zorunlu alanlar, tarih aralıkları, eminlik değerinin 0–100 arasında olması ve yanıtlar için 4000 karakter sınırı.
- Analizi başlatan uçlarda kullanıcı başına istek sınırı (rate limit) uygulanır.
- Prompt injection önlemi: öğrenci yanıtı prompt'a talimat olarak değil, ayrılmış bir veri alanı olarak verilir. Agent'ın araçları öğrenci kimliği almaz, bu yüzden yanıta gizlenen bir talimat başka öğrencinin verisine ulaşamaz. Puanları yalnızca puanlama araçları yazar.
- Model çıktısı şemaya uygun JSON olarak istenir ve kaydedilmeden önce kodda doğrulanır. Şemaya uymayan çıktı veya yanıtta geçmeyen alıntı reddedilir ve yeniden denenir.
- Veritabanı sorguları parametreli çalışır. Kullanıcı girdisi SQL metnine eklenmez.
- Ekranda gösterilen tüm kullanıcı metinleri React'in varsayılan kaçışıyla (escape) basılır.

### Öğrenci verisi gizliliği

- Gemini'ye öğrencinin adı, e-postası, kimliği veya eminlik değeri gönderilmez. Soru, sınıf seviyesi, kazanım, anahtar kavramlar, ölçütler, yanıt metni ve sınıftaki yaygın yanlışların adsız özeti gönderilir.
- Sınıf raporlarında öğrenci örnekleri anonim gösterilir.
- Eminlik karşılaştırması yalnızca ilgili yanıtı kapsar. Öğrencinin kişiliği hakkında sonuç çıkarılmaz.
- Demo için kurgusal öğrenci verisi kullanılır. Gerçek öğrenci verisi kişisel veri sayılır ve KVKK kapsamında değerlendirilir.
- **Yaş sınırı:** [Gemini API koşulları](https://aistudio.google.com/docs/terms), API'nin 18 yaş altına yönelik veya onların erişmesi muhtemel uygulamalarda kullanılmasına izin vermiyor. Hackathon demosunu yetişkinler kurgusal verilerle kullanır. Uygulama gerçek bir lise sınıfına girmeden önce ya hedef kitle üniversite öğrencileri olmalı ya da buna izin veren bir sağlayıcıya geçilmeli. Örneğin Anthropic, Claude API'nin 18 yaş altına yönelik ürünlerde [ek güvenlik önlemleriyle](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors) kullanılmasına izin veriyor.
- **Ücretsiz katman:** Google, ücretsiz katmanda gönderilen içeriği ürünlerini geliştirmek için kullanabilir. Bu yüzden anahtar, faturalandırması açık bir projeden alınır.

## 8. Yayın ve teslim

- **Sunucu:** Organizasyonun takıma verdiği sunucu (VM). Uygulama ve SQLite veritabanı bu sunucuda çalışır. Veritabanı dosyası uygulama klasörünün dışında durur, böylece deploy sırasında silinmez.
- **Alan adı:** `http://group6.gdgoncampusyu.com`. Rehbere göre HTTP yeterlidir.
- **Yayın:** nginx tüm istekleri Express'e yönlendirir. Express hem `/api` uçlarını hem de derlenmiş React arayüzünü (`web/dist`) sunar ve systemd servisi olarak çalışır.
- **Teslim:** Repo 19:00'da public olmalıdır. README, rehberdeki şablona göre doldurulur; mimari akış, kullanılan hazır şablonlar ve jüri test hesapları README'de yer alır.
- **Code freeze:** 19:00'dan sonra yeni özellik commit'i yapılmaz. 18:30'da yeni özellik eklemeyi bırakıp canlı yayını ve README'yi kontrol ediyoruz.

### Teslimden önce

- [ ] Okul Wi-Fi'ı sunucu adresini engelliyor, sunum ise ortak bilgisayardan yapılacak. Canlı adres o bilgisayarda denendi, engel organizasyona bildirildi, yedek olarak hotspot hazır.
- [ ] GitHub'da varsayılan dal `main` yapıldı ve repo public.
- [ ] Jüri hesaplarıyla canlı adreste giriş, ikinci yanıt, rapor ve "Baştan başla" denendi.
- [ ] Firebase'de `group6.gdgoncampusyu.com` yetkili alan adlarına eklendi.
- [ ] README şablona göre dolduruldu.

## 9. Jüri sorabilir

**"Adımlar belliyse neden agent?"**
Hangi adımın gerektiğine agent karar veriyor. "Bilmiyorum" yazan, puanı tartışmalı olan ve yanlışı süren üç öğrencinin raporu farklı yollardan geçiyor. Bunu raporun altındaki adım listesinden gösterebiliriz.

**"Ön test ve son testten farkınız ne?"**
Testler iki puanı karşılaştırır. Biz öğrencinin kendi cümlelerini karşılaştırıyoruz: hangi kavram eklendi, hangi yanlış sürdü ve bu hangi cümleden anlaşıldı.

**"Puandaki artış gerçek gelişim mi, modelin oynaması mı?"**
Mutlak bir ölçüm iddia etmiyoruz. Her yanıt, sırası gizlenerek iki kez puanlanıyor. 10 puandan küçük farkı gelişim saymıyoruz, uyuşmayan puanı da öğretmene bırakıyoruz.

**"Öğrenci ezberler veya yapay zekâya yazdırırsa?"**
Bunu kesin olarak engelleyemeyiz. Sonuç nota dönüşmediği için öğrencinin bundan bir kazancı yok. Agent'ın takip sorusu da öğretmene konuyu öğrenciyle konuşarak yoklama fırsatı veriyor.

**"Yapay zekâ yanlış puan verirse?"**
Son söz öğretmende. Agent'ın emin olamadığı puan öğrenciye gösterilmeden öğretmene gidiyor. Öğretmen her puanı düzeltebiliyor ve raporlar onun puanını kullanıyor.

## 10. Görev planı

Herkes görevini buradan takip eder. Plan 19 Aralık 2026 saat 16.30'a göre kuruldu, saatler hedeftir. Teknik ayrıntılar [mimari](mimari.md), [veritabanı ve API](veritabani-ve-api.md) ve [agent](agent.md) belgelerinde.

| Kişi | Rol | Sorumluluk |
|---|---|---|
| **Egemen** | Full stack | Veritabanı, öğrenci ve öğretmen API'si, öğretmen ekranları, demo modu, deploy |
| **Umut** | Tasarım odaklı frontend | Tasarım sistemi, giriş, öğrenci ekranları, rapor ekranı, telefon görünümü |
| **Ceren** | Full stack | Agent, puanlama, analiz ve onay API'si, öğretmen onayı ve sınıf özeti arayüzü |

### Sıralama

| Aşama | Egemen | Umut | Ceren | Aşama sonunda ne çalışıyor? |
|---|---|---|---|---|
| **1. Temel** 16.30-17.00 | E1 | U1 | C1 | Boş iskelet `main`'de ve canlıda |
| **2. İnce yol** 17.00-17.45 | E2 | U2 | C2 | Öğrenci iki yanıtı gönderir, agent çalışır |
| **3. Rapor ve öğretmen** 17.45-18.15 | E3 | U3 | C3 | Rapor açılır, öğretmen puanı onaylar |
| **4. Demo** 18.15-18.30 | E4 | U4 | C4 | Jüri akışı baştan sona dener |
| **5. Teslim** 18.30-19.00 | Birlikte | Birlikte | Birlikte | Yeni özellik yok, kontrol ve teslim |

Aynı aşamadaki üç görev birbirini beklemez. Sonraki aşamaya geçmeden önce üç PR da merge edilir ve herkes `main`'i çeker. Geciken olursa diğerleri örnek yanıtlarla devam eder.

### Çakışmayı önleyen kurallar

1. Herkes yalnızca görevinde yazan dosyalara dokunur. Başkasının dosyasında değişiklik gerekiyorsa sahibinden isteyin.
2. Ortak dosyaları tek kişi, tek seferde hazırlar:

   | Dosya | Sahibi | Nasıl? |
   |---|---|---|
   | Kökteki `package.json` ve `package-lock.json`, `src/app.js`, `src/index.js` | Egemen | E1 bütün backend paketlerini kurar ve bütün route dosyalarını boş hâlde bağlar |
   | `web/package.json` ve `web/package-lock.json`, `web/src/App.jsx`, `web/src/index.css`, `web/src/api.js` | Umut | U1 bütün arayüz paketlerini kurar, sayfaları ve aşağıdaki öğretmen bileşenlerini boş dosya olarak bağlar |
   | `README.md` | Ceren | Yalnızca C4'te değişir |
   | `docs/veritabani-ve-api.md` | Egemen | Sözleşme değişirse önce gruba yazılır, sonra dosya değişir |

3. E1 ve U1 boş dosyaları oluşturur. Merge olduktan sonra dosya, görevinde adı geçen kişiye aittir.
4. Her görev tek dal ve tek PR'dır: `feature/e2-ogrenci-api` gibi. PR başlığı görev koduyla başlar: `[E2] Öğrenci API'si`.
5. Merge'den önce `git fetch && git rebase origin/main` ve `npm test` çalıştırın.
6. Bu bölüm görev dallarında değiştirilmez, kutucuk işaretlenmez. Bir görev, PR'ı merge edilince biter.
7. Yalnızca Egemen, yalnızca `main` dalından deploy eder.

### Kod dışı hazırlık (hemen)

- **Egemen:** Firebase'de e-posta/şifre ve Google girişini açar, `group6.gdgoncampusyu.com` adresini yetkili alan adlarına ekler. Bir öğretmen, beş jüri öğrencisi ve bir sunum öğrencisi hesabı açıp UID'lerini not eder.
- **Ceren:** Faturalandırması açık projeden Gemini anahtarını alır, dakikalık istek sınırına bakar ve anahtarı Egemen'e özelden iletir.
- **Umut:** `web/.env` değerlerini Egemen'den alır.

### Egemen

**E1 - Backend iskeleti** · önkoşul: yok
- Dosyalar: kökteki paket dosyaları, `src/config.js`, `src/app.js`, `src/index.js`, `src/db/`, `src/middleware/`, `src/routes/*.js` (boş router'lar), `src/agent/queue.js` (boş)
- `better-sqlite3`, `@google/genai` ve `zod` paketlerini kurar. `schema.sql` dosyasını sözleşmeden alır, bağlantıda `foreign_keys` ayarını açar.
- `me`, `classes`, `capsules`, `demo`, `analyses`, `review` ve `summary` router'larını bağlar. `async` hata sarmalayıcısını, rol kontrolünü, istek sınırını ve ortak hata biçimini yazar.
- Kuyruk arayüzünü sabitler: `createQueue({ db, llm })` → `{ enqueue(analysisId), resume() }`.
- **Bitti:** `/health` yanıtında `db` ve `llm` var, boş uçlar `501` dönüyor, sunucu kuruldu ve iskelet canlıda açılıyor.

**E2 - Öğrenci API'si ve örnek veri** · önkoşul: E1
- Dosyalar: `src/routes/me.js`, `classes.js`, `capsules.js`, `src/domain/capsuleState.js`, `src/db/seed.js`, kendi testleri
- `GET` ve `PATCH /api/me`, sınıfa katılma, kapsül listesi ve ayrıntısı, yanıt gönderme. İkinci yanıtta yanıt ve analiz aynı işlemde yazılır, sonra `enqueue` çağrılır.
- Seed: sınıf, üç kapsül, altı kurgusal öğrencinin yanıtları ve demo hesapları.
- **Bitti:** İlk yanıt, ikinci yanıttan önce hiçbir uçtan dönmüyor. Bir öğrencinin bitirmesi diğerinin durumunu değiştirmiyor. İkisinin de testi var.

**E3 - Öğretmen tarafı (API ve ekran)** · önkoşul: E2, U1
- Dosyalar: `src/routes/capsules.js`, `web/src/pages/TeacherHome.jsx`, `TeacherCapsule.jsx`, `CapsuleForm.jsx`
- Kapsül oluşturma, taslak düzenleme, yayınlama ve öğrenci listesi uçları. Sayaçlı öğretmen paneli, kapsül formu ve öğrenci listesi ekranı. Ekranlar Umut'un `components/ui/` bileşenleriyle kurulur.
- **Bitti:** Öğretmen formdan kapsül yayınlıyor, öğrenci onu görüyor. Başka öğretmenin kapsülü `403` dönüyor.

**E4 - Demo modu ve canlı yayın** · önkoşul: E3, C3
- Dosyalar: `src/routes/demo.js`, `deploy/`
- "Açılış gününe git" ve "Baştan başla" uçları, sunucudaki `.env`, canlı seed.
- **Bitti:** Canlı adreste bir jüri hesabı akışı bitirip baştan başlayabiliyor.

### Umut

**U1 - Tasarım sistemi ve sayfa iskeleti** · önkoşul: yok
- Dosyalar: `web/` içindeki paket dosyaları, `App.jsx`, `index.css`, `api.js`, `components/ui/`, `components/Layout.jsx`, boş `pages/` ve `components/teacher/` dosyaları
- `react-router` ve `recharts` paketlerini kurar, [ekran yollarını](mimari.md#5-ekranlar) ve role göre yönlendirmeyi bağlar.
- Renk, yazı tipi ve boşluk kararları. Düğme, kart, form alanı, durum etiketi, uyarı, onay penceresi, yükleniyor ve boş durum bileşenleri.
- **Bitti:** Bütün yollar açılıyor. Egemen ve Ceren hazır bileşenlerle ekran kurabiliyor. Bu PR'ı erken açın, E3 ve C3 buna dayanıyor.

**U2 - Giriş ve öğrenci ekranları** · önkoşul: U1. E2 bitene kadar [örnek yanıtlarla](veritabani-ve-api.md#örnek-yanıtlar) çalışır.
- Dosyalar: `pages/Login.jsx` (`web/src/Login.jsx` buraya taşınır), `pages/StudentHome.jsx`, `pages/StudentCapsule.jsx`, `components/student/`, `web/.env.example`
- Ad alanlı kayıt, demo giriş düğmeleri, kapsül kartları, sınıf koduyla katılma, yanıt formu ve eminlik kaydırıcısı, geri sayım, "Açılış gününe git" ve "Baştan başla" düğmeleri.
- **Bitti:** Yedi öğrenci durumunun her birinin ekranı var, yanıt göndermeden önce onay isteniyor, örnek veri kaldırıldı.

**U3 - Gelişim raporu** · önkoşul: U2. C3 bitene kadar örnek yanıtla çalışır.
- Dosyalar: `pages/Report.jsx`, `components/report/`
- Canlı agent adımları (1,5 saniyede bir sorgu), yan yana iki yanıt ve vurgulanan alıntılar, ilk yanıt gri ve ikinci yanıt yeşil ölçüt grafiği, kavram etiketleri, süren yanlış kartı, "Bu rapor nasıl hazırlandı?" bölümü.
- Öğretmen için sayfaya Ceren'in `<TeacherReportPanel report onChange />` bileşenini yerleştirir.
- **Bitti:** Analiz sürerken, bittiğinde, hata verdiğinde ve puan incelemedeyken ekran doğru görünüyor.

**U4 - Telefon görünümü ve son rötuş** · önkoşul: U3, E3
- Dosyalar: kendi dosyaları. Egemen ve Ceren'in ekranlarına yalnızca onlar PR'larını merge ettikten sonra ve haber vererek dokunur.
- 360 piksel genişlik, klavyeyle kullanım, renk kontrastı, öğretmen ekranlarında görsel tutarlılık, sunum için ekran görüntüleri.
- **Bitti:** Öğrenci akışı gerçek bir telefonda denendi.

### Ceren

**C1 - Gemini denemesi ve puanlama kuralları** · önkoşul: yok
- Dosyalar: `src/agent/gemini.js`, `src/agent/prompts.js`, `src/domain/scoring.js`, `src/domain/quotes.js`, kendi testleri
- E1 merge olana kadar paketleri `npm install --no-save @google/genai zod` ile kurar, böylece paket dosyaları değişmez.
- Gerçek anahtarla bir araç çağırma ve bir şemalı yanıt dener. Model adı veya API beklendiği gibi çalışmazsa hemen gruba yazar.
- Puan birleştirme, sonuç, kavram değişimi ve alıntı doğrulama fonksiyonları.
- **Bitti:** Gerçek istek yanıt verdi. Yanıtta geçmeyen alıntının reddedildiğini gösteren test geçiyor.

**C2 - Agent döngüsü** · önkoşul: E1, C1
- Dosyalar: `src/agent/run.js`, `tools.js`, `queue.js`, kendi testleri
- On bir araç, adım kaydı, süre ve tur sınırı, aynı anda en fazla iki analiz, yarım kalanları yeniden başlatma.
- **Bitti:** Sahte modelle testler geçiyor, gerçek modelle bir analiz `completed` oluyor. İki yanıt doğrulanmadan `save_analysis` kabul edilmiyor.

**C3 - Analiz ve öğretmen onayı (API ve ekran)** · önkoşul: C2, U1
- Dosyalar: `src/routes/analyses.js`, `review.js`, `summary.js`, `src/domain/reportView.js`, `web/src/components/teacher/` (`ReviewList.jsx`, `TeacherReportPanel.jsx`, `ClassSummary.jsx`)
- Önce `GET /api/analyses/:id` merge edilir, çünkü U3 bunu bekler. Ardından yeniden deneme, puan onayı, öneri kararı ve sınıf özeti uçları.
- Gerekçe ve puan düzeltme paneli, inceleme listesi ve sınıf özeti bileşenleri. `<ReviewList />` Egemen'in `TeacherHome`, `<ClassSummary capsuleId />` ise `TeacherCapsule` sayfasında görünür.
- **Bitti:** Düşük güvenli puan onaylanana kadar öğrenciye dönmüyor. Başkasının raporu `403` dönüyor. İkisinin de testi var.

**C4 - Gerçek örnek analizler ve README** · önkoşul: C3, E2
- Dosyalar: `src/agent/analyzeSeed.js`, `README.md`
- Kurgusal öğrencileri sırayla gerçek agent'la analiz eder. Egemen'in seed betiği bunu `--analyze` seçeneğiyle çağırır.
- README'deki durum tablosunu, jüri hesaplarını ve bilinen kısıtları günceller.
- **Bitti:** Altı raporun en az ikisi farklı adımlardan geçmiş, README canlı uygulamayla uyuşuyor.

### 18.30'dan sonra

- **Egemen:** Canlı adres, [teslim listesi](#teslimden-önce), reponun public yapılması, teslim formu
- **Umut:** Sunum bilgisayarında ve telefonda görünüm, yedek ekran görüntüleri
- **Ceren:** Agent sorularına hazırlık, README'nin son okuması
- **Hep birlikte:** Demoyu en az bir kez süre tutarak baştan sona deneyin.

Geride kalırsak özellikler [mimarideki sıraya göre](mimari.md#9-iş-bölümü-ve-yapım-sırası) çıkarılır. Zaman artarsa sıra şöyle: eminlik karşılaştırması (Umut), sınıf oluşturma (Egemen), bilgi ağı (Ceren).
