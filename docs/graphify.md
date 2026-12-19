# graphify

graphify, kodu ve mimari belgelerini tek bir bilgi grafında birbirine bağlar. "Bu tabloyu değiştirirsem ne etkilenir?" gibi soruların yanıtını dosya dosya aramadan, satır numarasıyla verir. Claude Code da aynı grafı kullanır, böylece daha az dosya okuyup daha hızlı çalışır.

Grafta iki katman var:

- **Mimari:** 11 tablo, 20 API ucu, 11 agent aracı, 5 ekran, öğrenci durumları, kurallar, ortam değişkenleri ve kimin hangi dosyadan sorumlu olduğu. Kaynağı bu klasördeki belgelerdir.
- **Kod:** Dosyalar, fonksiyonlar ve çağrılar. Her yenilemede koddan yeniden çıkarılır.

Planlanan ama henüz yazılmamış dosyalar da graftadır. Dosyayı [mimarideki](mimari.md#2-klasörler) yoluyla oluşturduğunuzda düğüm gerçek koda dönüşür, belgelerle bağı korunur.

## Kurulum (bir kez)

```bash
brew install uv                        # macOS. Diğerleri: https://docs.astral.sh/uv/getting-started/installation/
uv tool install graphifyy==0.9.131     # paket adı çift y ile biter
uv tool update-shell                   # ardından yeni bir terminal açın
npm run graph                          # grafı oluşturur
```

## Ne zaman yenilenir?

`git pull` yaptıktan veya kod yazdıktan sonra `npm run graph` çalıştırın. Bir iki saniye sürer, internet veya API anahtarı istemez.

Oluşan `graphify-out/` klasörü git'e girmez, bu yüzden kimsenin dalında çakışma çıkarmaz. Grafı tarayıcıda görmek için `graphify-out/graph.html` dosyasını açın.

## Hangi soruya hangi komut?

| Soru | Komut |
|---|---|
| `scores` tablosunu değiştirirsem ne etkilenir? | `graphify affected "scores tablosu"` |
| Yanıt gönderme ucu hangi tablolara, ekrana ve kurallara bağlı? | `graphify explain "POST /api/capsules/:id/responses"` |
| Rapor ekranı puanlara nasıl ulaşıyor? | `graphify path "Rapor ekranı" "scores tablosu"` |
| Puan onayı nerelere dokunuyor? | `graphify query "puan onayı"` |
| Kişi 3 hangi dosyalardan sorumlu? | `graphify explain "Kişi 3"` |
| Belgedeki bir bölümü oku | `graphify section "Puanın güvenilirliği"` |
| `requireAuth` nerede çağrılıyor? | `graphify callers requireAuth` |
| Bir dosyada neler var? | `graphify outline src/auth.js` |

Düğüm adları tahmin edilebilir: `scores tablosu`, `score_response aracı`, `ready durumu`, `Rapor ekranı`, `GEMINI_API_KEY değişkeni`. API uçları belgedeki gibi yazılır, dosyalar yalnızca adıyla: `gemini.js`.

Çıktıyı okurken:

- `EXTRACTED` bağ kaynakta açıkça yazar. `INFERRED` bağ çıkarımdır, ona göre karar vermeden önce gösterdiği satıra bakın.
- `context=yazar` tabloya yazıldığını, `context=okur` yalnızca okunduğunu gösterir.
- Bir dosyanın kaynağı hâlâ `docs/` altını gösteriyorsa o dosya henüz yazılmamıştır.

## Claude Code ile

Ek bir ayar gerekmez. Kökteki [CLAUDE.md](../CLAUDE.md), Claude'a önce grafa sormasını söyler. graphify kurulu değilse Claude normal aramayla devam eder.

`graphify claude install`, `graphify install --project` ve `graphify hook install` komutlarını **çalıştırmayın**. Bunlar `CLAUDE.md`, `.claude/` ve `.gitattributes` dosyalarını değiştirir, commit edilirse graphify kurulu olmayan arkadaşınızda da çalışır.

## Mimari değişince

Yeni bir tablo, uç veya araç eklediğinizde kod katmanı kendiliğinden güncellenir, mimari katmanı güncellenmez. Önce ilgili belgeyi düzeltin, sonra Claude Code'a şunu yazın:

> `docs/veritabani-ve-api.md` dosyasına eklediğim ucu `docs/graphify.md` içindeki biçimle `docs/mimari-graph.json` dosyasına ekle, `npm run graph` çalıştır ve `graphify explain` ile kontrol et.

Belgeyi ve `docs/mimari-graph.json` dosyasını aynı commit'te gönderin. Dosyada her düğüm ve her bağ tek satırdır.

`nodes` listesine eklenecek düğüm:

```json
{"id": "docs_veritabani_ve_api_uc_post_api_classes", "label": "POST /api/classes", "file_type": "concept", "_origin": "semantic", "source_file": "docs/veritabani-ve-api.md", "source_location": "L199", "attributes": {"kim": "Öğretmen", "aciklama": "sınıf oluşturur"}}
```

`links` listesine eklenecek bağ:

```json
{"source": "docs_veritabani_ve_api_uc_post_api_classes", "target": "docs_veritabani_ve_api_tablo_classes", "relation": "uses", "context": "yazar", "confidence": "EXTRACTED", "confidence_score": 1.0, "_origin": "semantic", "source_file": "docs/veritabani-ve-api.md", "source_location": "L199"}
```

| Bağ | Anlamı | Örnek |
|---|---|---|
| `uses` | Kullanır, okur veya yazar | ekran → uç, uç → tablo, araç → tablo |
| `implements` | Kodunu veya kuralını uygular | `capsules.js` → uç, `score_response aracı` → kural |
| `owns` | Sorumlusudur | `Kişi 1` → dosya |
| `transitions_to` | Durum geçişi | `locked durumu` → `ready durumu` |

Bir düğümün kimliğini `graphify explain "<ad>"` çıktısındaki `ID` satırından alın. Henüz yazılmamış bir dosyanın kimliği yolundan çıkar: `src/routes/classes.js` için `src_routes_classes`.

Belgeye satır eklenince graftaki satır numaraları birkaç satır kayabilir. Aradığınız yer gösterilen satırın hemen yakınındadır.

## Gizlilik

Bu sayfadaki komutlar bilgisayarınızda çalışır, kodu veya belgeleri dışarı göndermez. LLM kullanan `graphify extract` ve `graphify label` komutlarına ihtiyacımız yok.
