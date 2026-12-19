# TimeCapsule AI

Öğrencinin aynı soruya iki farklı zamanda verdiği yanıtları karşılaştıran uygulama. React arayüz (`web/`), Express API (`src/`), SQLite, giriş için Firebase Authentication, agent için Gemini.

## Komutlar

```bash
npm run dev                      # API: http://localhost:3000
npm run dev:web                  # arayüz: http://localhost:5173
npm test                         # bütün testler
node --test test/auth.test.js    # tek test dosyası
npm --prefix web run lint
npm --prefix web run build
npm run graph                    # bilgi grafını yeniler
```

## Önce grafa sor

Projeyle ilgili bir soruda grep yapmadan veya dosyaları baştan sona okumadan önce graphify kullan, sonra yalnızca gösterdiği satırları oku:

- `graphify query "puan onayı"`: bir konu nerelere dokunuyor?
- `graphify explain "POST /api/capsules/:id/responses"`: tek bir ucun, tablonun, aracın veya dosyanın bağları
- `graphify affected "scores tablosu"`: bir şey değişirse ne etkilenir? Tablo, uç veya ortak fonksiyon değiştirmeden önce çalıştır.
- `graphify section "Puanlama"`: belgedeki bir bölümün metni
- `graphify callers <fonksiyon>`, `graphify outline <dosya>`: kodda arama

`graphify-out/graph.json` yoksa veya kod değiştiyse önce `npm run graph` çalıştır. `graphify` kurulu değilse durma, normal aramayla devam et. Ayrıntı: `docs/graphify.md`.

## Belgeler

| Konu | Dosya |
|---|---|
| Görevler: kim, neyi, hangi dosyada, hangi sırayla yapacak | `docs/gorevler/` (önce `README.md` ve `ortak-kurallar.md`) |
| Ürün ne yapar, kapsam, güvenlik | `docs/proje-tanimi.md` |
| Klasörler, sahipleri, durumlar, ekranlar, demo, yapım sırası | `docs/mimari.md` |
| Tablolar, API uçları, örnek yanıtlar | `docs/veritabani-ve-api.md` |
| Çalışan uçların örnek istek, yanıt ve hataları. Yeni uç aynı PR'da buraya da eklenir. | `docs/api-ornekleri.md` |
| Agent araçları, puanlama, Gemini kullanımı, talimatlar | `docs/agent.md` |

`docs/veritabani-ve-api.md` ortak sözleşmedir. Bir alan veya uç değişecekse önce orada değişir, sonra kodda.

## Bozulmaması gereken kurallar

1. İlk yanıtın metni, ikinci yanıt kaydedilene kadar öğrenciye hiçbir uçtan dönmez.
2. Yanıtın birinci mi ikinci mi olduğunu istemci değil sunucu belirler. Uygun olmayan durumda `409` döner.
3. Öğrencinin kapsüldeki durumu veritabanına yazılmaz, `studentState()` ile hesaplanır.
4. Agent araçları öğrenci veya kapsül kimliği almaz. Kimliği sunucu bağlar.
5. Puan farkını, ortalamayı ve kavram değişimini model değil kod hesaplar. Her alıntının yanıtta geçtiği kodda doğrulanır.
6. Sabit veya sahte AI yanıtı yazma. Anahtar yoksa analiz hata verir. Sahte model yalnızca testlerde bulunur.
7. Gemini yalnızca `src/agent/gemini.js` içinden çağrılır. Öğrencinin adı, e-postası, kimliği ve eminlik değeri gönderilmez.
8. SQL sorguları parametreli yazılır. Anahtar, token ve `.env` dosyaları commit edilmez.

## Yazım ve çalışma düzeni

- Kod, tablo ve alan adları İngilizce. Arayüz metinleri ve `neden_sonuc`, `suruyor` gibi ürün değerleri Türkçe.
- API alanları `camelCase`, veritabanı sütunları `snake_case`. Hata biçimi: `{ "error": "...", "code": "..." }`.
- Testler internet veya anahtar istemez: bellekte veritabanı, sahte token doğrulayıcı ve sahte model kullanır.
- Her iş ayrı dalda yapılır ve PR ile `main`'e girer. Yalnızca `main` deploy edilir.
