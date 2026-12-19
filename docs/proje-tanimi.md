# Time Capsule: Öğrencinin Düşünme Becerisindeki Gelişimi Ölçen Agent

## 1. Kısaca

Time Capsule, öğrencinin bir dersin başında ve sonunda yazdığı açık uçlu cevapları karşılaştırır. Sistem öğrencinin "ne bildiğini" değil, "nasıl düşündüğünü" ve bunun dönem boyunca nasıl değiştiğini gösterir. Bir agent, soruları düşünme seviyelerine göre üretir, her cevabı bir rubriğe göre puanlar, puanlarını kanıtla gerekçelendirip kendi değerlendirmesini doğrular. Sonunda öğrenciye ve öğretmene kanıta dayalı bir gelişim raporu sunar.

## 2. Problem

Notlar ve çoktan seçmeli sınavlar öğrencinin bilgiyi hatırlayıp hatırlamadığını ölçer. Bir dersin asıl hedefi ise çoğu zaman öğrencinin analiz etmeyi, karşılaştırmayı, gerekçe sunmayı ve karar vermeyi öğrenmesidir. Bu beceriler açık uçlu cevaplarda görünür. Ancak bir öğretmenin her öğrencinin dönem başı ve dönem sonu cevaplarını aynı ölçütle okuyup karşılaştırması pratikte mümkün olmuyor. Sonuç olarak:

- Öğrenci dönem sonunda neyin geliştiğini, neyin yerinde saydığını bilmiyor.
- Öğretmen sınıfın hangi düşünme becerisinde takıldığını göremiyor ve dersini buna göre ayarlayamıyor.

## 3. Çözüm ve kullanıcı akışı

**Öğretmen**
1. Ders ve konu girer (örneğin "Veri Yapıları ve Algoritmalar").
2. Agent, dönem başı ve dönem sonu için iki **paralel soru seti** üretir. İki set aynı düşünme seviyelerini ölçer ama içerikleri farklıdır. Böylece öğrenci ikinci sette ilk cevabını ezberden tekrar edemez.
3. Öğretmen soruları inceleyip onaylar ya da yeniden ürettirir.

**Öğrenci**
1. Dönem başında ilk seti cevaplar.
2. Dönem sonunda ikinci seti cevaplar.

**Rapor**
- Her düşünme seviyesi için önce / sonra puanı ve aradaki fark.
- Her puanın yanında öğrencinin kendi cevabından kanıt alıntısı.
- Gelişen ve gelişmeyen alanların kısa özeti, öğrenciye özel bir sonraki adım önerisi.
- Öğretmen için sınıf geneli: en çok gelişen ve en zayıf kalan beceri.

## 4. Ölçüm yöntemi

"Düşünme becerisi" belirsiz bir kavram olduğu için ölçümü bilinen bir çerçeveye dayandırıyoruz: **Revize Bloom Taksonomisi**.

| Seviye | Öğrenci ne yapabiliyor? | Örnek soru (Algoritmalar) |
|---|---|---|
| Hatırlama | Tanımı söyler | "İkili arama nedir?" |
| Anlama | Kendi cümleleriyle açıklar | "İkili arama neden sıralı dizi ister?" |
| Uygulama | Bilgiyi yeni bir duruma taşır | "Bu dizide 42'yi ikili aramayla bulurken hangi adımlar izlenir?" |
| Analiz | Parçalar ve karşılaştırır | "Bağlı liste ve dizi, ekleme işleminde neden farklı davranır?" |
| Değerlendirme | Gerekçeli karar verir | "Telefon rehberi uygulaması için hangi yapıyı seçersin, neden?" |
| Yaratma | Yeni bir çözüm önerir | "Sık aranan isimleri hızlı bulan bir yapı tasarla." |

Her cevap dört ölçüte göre 0–4 arası puanlanır:

1. **Doğruluk:** Söylenen şey teknik olarak doğru mu?
2. **Gerekçelendirme:** İddiasını neden'iyle destekliyor mu?
3. **Bağlantı kurma:** Kavramlar arasında ilişki kuruyor mu?
4. **Ulaşılan seviye:** Sorunun hedeflediği Bloom seviyesine gerçekten çıkabilmiş mi? Örneğin değerlendirme sorusuna sadece tanım vermek, hatırlama seviyesinde kalmak demektir.

**Kanıt zorunlu.** Agent hiçbir puanı kanıtsız veremez. Her puan, öğrencinin cevabından doğrudan alıntı ve kısa bir gerekçe ile kaydedilir. Raporu okuyan kişi puanın nereden geldiğini görebilir.

**Gelişim** her ölçüt ve her seviye için ayrı hesaplanır: dönem sonu puanı eksi dönem başı puanı. Tek bir "düşünme puanı" yerine bir beceri profili verilir.

## 5. Tutarlılık: AI'ın puanına neden güvenebiliriz?

- **Yapılandırılmış çıktı:** Puanlar serbest metin değil, şemaya uygun JSON olarak üretilir ve kodda doğrulanır.
- **Çift değerlendirme:** Her cevap iki kez bağımsız puanlanır. İki puan arasındaki fark 1'den büyükse agent üçüncü bir değerlendirme yapar ve sonucu "düşük güven" olarak işaretler.
- **Aynı rubrik, aynı ölçek:** Dönem başı ve dönem sonu cevapları birebir aynı rubrikle puanlanır. Karşılaştırma bu sayede anlamlı olur.
- **Öğretmen son sözü söyler:** Düşük güvenli puanlar öğretmen ekranında öne çıkar ve öğretmen bunları düzeltebilir.

## 6. Agentic mimari

Sistem tek bir prompt'tan metin döndürmez. Agent, araçları kendisi seçip sırayla çağırarak çok adımlı bir işi yürütür.

**Akış:** `Arayüz -> Agent -> Araçlar -> Veritabanı -> Rapor`

**Agent araçları**

| Araç | Ne yapar? |
|---|---|
| `generate_question_set` | Konu ve hedef seviyelere göre paralel iki soru seti üretir |
| `save_questions` | Onaylanan soruları veritabanına yazar |
| `get_responses` | Bir öğrencinin belirli dönemdeki cevaplarını getirir |
| `score_response` | Bir cevabı rubriğe göre puanlar, kanıt ve gerekçe üretir |
| `verify_score` | İki puan arasında tutarsızlık varsa yeniden değerlendirir |
| `compare_periods` | Dönem başı ve dönem sonu puanlarını karşılaştırır |
| `get_class_stats` | Sınıf genelindeki güçlü ve zayıf becerileri hesaplar |
| `save_report` | Hazırlanan raporu kaydeder |

**Rapor oluşturma akışı**
1. Öğretmen ya da öğrenci raporu ister. Agent `get_responses` ile iki dönemin cevaplarını çeker.
2. Henüz puanlanmamış her cevap için `score_response` çağırır.
3. Tutarsız puanlarda `verify_score` ile yeniden değerlendirir.
4. `compare_periods` ile seviye ve ölçüt bazında farkları hesaplar.
5. Kanıtlara dayanarak yorum ve öneri yazar, `save_report` ile kaydeder ve arayüze sunar.

Puanlama ve karşılaştırma hesapları kodda yapılır. LLM yorumlama, puanlama ve yazma işini yapar. Böylece sayılar tekrar edilebilir, yorumlar da gerçek cevaplardan beslenir.

## 7. Neden agent?

Normal bir web uygulaması soruları saklar ve cevapları toplar ama açık uçlu bir cevabın hangi düşünme seviyesine ulaştığına karar veremez. Tek bir prompt ise yirmi cevabı tutarlı biçimde puanlayamaz, kendi puanını doğrulayamaz ve veritabanındaki iki farklı dönemi karşılaştıramaz. Time Capsule'da agent:

- Hangi cevabın puanlanması gerektiğine karar verir.
- Kendi puanını kontrol eder, tutarsızlıkta yeniden değerlendirir.
- Veriyi çekip hesaplatır ve sonuçtan rapor çıkarır.

Bu iş, bir öğretmenin saatlerini alan bir sürecin otomatik ve gerekçeli olarak yürütülmesidir.

## 8. Demo senaryosu (5 dakika)

1. **(30 sn) Problem:** "Not, öğrencinin ne bildiğini söyler. Nasıl düşündüğünün değişip değişmediğini söylemez."
2. **(1 dk) Öğretmen ekranı:** Konu girilir, agent paralel soru setlerini canlı üretir.
3. **(1 dk) Öğrenci ekranı:** Demo öğrencisinin dönem başı cevapları sistemde hazır durur. Jürinin önünde dönem sonu cevaplarından biri canlı yazılır.
4. **(1,5 dk) Rapor:** Agent'ın adımları ekranda akar (cevaplar çekiliyor → puanlanıyor → doğrulanıyor → karşılaştırılıyor). Ardından seviye bazında önce / sonra grafiği, kanıt alıntıları ve öneriler gösterilir.
5. **(1 dk) Öğretmen görünümü:** Sınıfın en zayıf kaldığı beceri ve bunun derse etkisi.

Demo öğrencisinin dönem başı cevapları önceden girilmiş veridir. Puanlama, karşılaştırma ve raporun tamamı canlı ve gerçek LLM çağrılarıyla üretilir. Bu durum README'de açıkça belirtilir.

## 9. 8 saatlik kapsam

**Yapılacak**
- Tek ders, tek konu üzerinden uçtan uca akış.
- Öğretmen, öğrenci ve rapor ekranları.
- Giriş ekranı yerine basit öğrenci seçimi. Jüri test hesabıyla uğraşmaz.
- SQLite veritabanı, canlı sunucuda çalışır.
- Agent adımlarının arayüzde görünmesi.

**Yapılmayacak**
- Kullanıcı kayıt ve yetkilendirme sistemi.
- Birden çok ders ve dönem yönetimi.
- Okul sistemleriyle entegrasyon.

## 10. Teknoloji yığını

- **Backend:** Node.js, Express
- **Frontend:** React (Vite)
- **Veritabanı:** SQLite
- **LLM:** Sponsor tarafından sağlanan API anahtarı, tool-calling destekli model
- **Deploy:** nginx ve systemd, `group6.gdgoncampusyu.com`

**Veri modeli**
- `courses`: ders ve konu
- `questions`: soru metni, dönem (başı / sonu), hedef Bloom seviyesi
- `students`: öğrenci
- `responses`: öğrenci, soru, cevap metni
- `scores`: cevap, ölçüt, puan, kanıt alıntısı, gerekçe, güven durumu
- `reports`: öğrenci, rapor metni, oluşturulma zamanı

## 11. Jüri sorabilir

**"Düşünme becerisini gerçekten ölçebiliyor musunuz?"**
Mutlak bir ölçüm iddia etmiyoruz. Aynı öğrencinin aynı rubrikle iki farklı zamandaki cevaplarını karşılaştırıyoruz, yani göreli bir gelişim ölçüyoruz. Her puan cevaptan alıntıyla destekleniyor ve doğrulanabiliyor.

**"AI yanlış puan verirse?"**
Her cevap iki kez puanlanıyor. Fark büyükse üçüncü değerlendirme yapılıyor ve puan "düşük güven" olarak işaretleniyor. Öğretmen bu puanları görüp düzeltebiliyor.

**"Öğrenci ikinci seferde aynı cevabı ezberleyip yazarsa?"**
İki dönemin soruları paralel: aynı becerileri ölçüyorlar ama içerikleri farklı.

**"Bu neden sadece bir ChatGPT prompt'u değil?"**
Agent veritabanından veri çekiyor, cevapları tek tek puanlıyor, kendi puanını doğruluyor, hesaplamaları araçlara yaptırıyor ve sonuçtan rapor üretiyor. Bu çok adımlı ve araç kullanan bir süreç.

**"Demoda bir dönem nasıl geçti?"**
Dönem başı cevapları hazır veri olarak girildi. Dönem sonu cevabı jürinin önünde canlı yazıldı. Analiz tamamen canlı yapılıyor.

## 12. İş bölümü önerisi

| Kişi | Sorumluluk |
|---|---|
| 1 | Agent ve araçlar: LLM entegrasyonu, puanlama, doğrulama, rapor |
| 2 | Backend ve veritabanı: API, SQLite şeması, demo verisi, deploy |
| 3 | Frontend: öğretmen, öğrenci ve rapor ekranları, grafikler, sunum |
