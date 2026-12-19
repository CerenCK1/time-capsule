# E7 - Örnek veri

`npm run seed` komutu demo sınıfını ve kapsülleri oluştursun.

**Önce bitmesi gereken:** [E6](e6-yanit-gonderme.md)  
**Dal:** `feature/e7-ornek-veri`

## Dosyalar

`src/db/seed.js`, `src/db/demoData.js`, `test/seed.test.js`

## Adımlar

1. Sınıf: `9-A`, Coğrafya, `9. sınıf`, katılım kodu `IKLIM9`. Öğretmen ve jüri öğrencilerini **UID ile** eşle.
2. Aşağıdaki üç kapsülü ve altı kurgusal öğrenciyi ekle. Yayın tarihi 19 Eylül 2026.
3. `resetDemoStudent(db, userId, config)`: öğrencinin kayıtlarını silip ilk hâline döndürür. E10 bunu kullanır.
4. Komut iki kez çalışınca veri çoğalmasın.
5. `--analyze` verilirse Ceren'in `src/agent/analyzeSeed.js` dosyasındaki `analyzeSeed({ db, config })` fonksiyonunu çağır.

## Kapsüller

| Kapsül ve soru | Açılış | Kazanım ve kavramlar | Jüri öğrencisinin ilk yanıtı |
|---|---|---|---|
| İklim Değişikliği: Küresel ısınma neden oluşur? | 19.12.2026 | Sera etkisini neden-sonuç ilişkisiyle açıklayabilme. Karbondioksit, atmosfer, sera gazı | "Ozon tabakası delindiği için dünya ısınıyor." (70) |
| Depremler: Depremler neden meydana gelir? | 15.01.2027 | Levha hareketleri ile deprem ilişkisini açıklayabilme. Levha, fay hattı, gerilim, sismik dalga | "Depremler yerin altında oluşan hareketlerden dolayı meydana gelir." (50) |
| Fotosentez: Bitkiler besinini nasıl üretir? | 19.03.2027 | Fotosentezin girdilerini ve ürünlerini açıklayabilme. Işık, karbondioksit, su, glikoz, oksijen | Yok, kendisi yazar |

## İklim kapsülündeki kurgusal öğrenciler

Parantez içindeki sayı eminliktir.

| Öğrenci | İlk yanıt | İkinci yanıt |
|---|---|---|
| Elif Aydın (gelişen) | "Hava çok kirlendiği için dünya ısınıyor." (60) | "Fosil yakıtlar yanınca atmosfere karbondioksit salınır. Karbondioksit bir sera gazı olduğu için yerden yayılan ısıyı tutar ve dünya ısınır." (85) |
| Mert Koç (yanlışı süren) | "Ozon tabakası delindiği için güneş ışınları daha çok giriyor ve dünya ısınıyor." (80) | "Ozon tabakasındaki delik büyüyor. Bu delikten giren ışınlar dünyayı ısıtıyor." (90) |
| Zeynep Şahin (aynı yanlış) | "Ozon deliğinden çok güneş geldiği için ısınıyor." (65) | "Deodorantlar ozon tabakasını deliyor, ozon deliğinden giren ışınlar da dünyayı ısıtıyor." (75) |
| Can Demir (bilmiyorum) | "Bilmiyorum." (0) | "Arabalardan ve fabrikalardan çıkan karbondioksit atmosferde birikiyor ve ısının uzaya kaçmasını engelliyor." (70) |
| Defne Yıldız (gerileyen) | "Atmosferdeki sera gazları artınca ısı tutuluyor ve sıcaklık yükseliyor." (70) | "Dünya ısınıyor çünkü hava eskisinden daha sıcak." (60) |
| Arda Çelik (konu dışı) | "Fabrikalardan çıkan gazlar havayı ısıtıyor." (55) | "Dün maçta iki gol attık, çok güzel geçti." (40) |

## Bitti sayılır

- [ ] `npm run seed` iki kez sorunsuz çalışıyor
- [ ] Jüri öğrencisi üç kapsülü `ready`, `locked` ve `active` olarak görüyor
