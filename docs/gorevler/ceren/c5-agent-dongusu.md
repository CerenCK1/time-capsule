# C5 - Agent döngüsü ve kuyruk

Agent sıradaki adımı seçsin, analizler arka planda çalışsın.

**Önce bitmesi gereken:** [C4](c4-agent-araclari.md)  
**Dal:** `feature/c5-agent-dongusu`

## Dosyalar

`src/agent/run.js`, `src/agent/queue.js`, `test/agent.test.js`, `test/queue.test.js`

## Adımlar

1. Döngüyü [agent.md'deki koddan](../../agent.md#agent-döngüsü) yaz. En fazla 14 tur ve 120 saniye.
2. Aynı turdaki araçları sırayla çalıştır, çünkü biri diğerinin sonucuna ihtiyaç duyabilir.
3. Her adımı `analysis_steps` tablosuna yaz. `label` öğrencinin okuyacağı kısa Türkçe bir cümle olsun: "İlk yanıt puanlanıyor".
4. Kuyruk: aynı anda en fazla 2 analiz.
5. Hata olursa analiz `failed` olsun, sunucu kapanmasın. Anahtar yoksa da `failed`. Sahte sonuç üretme.
6. Sunucu yeniden başlayınca yarım kalan analizleri tekrar sıraya al. Üçüncü denemeden sonra `failed`.

## Bitti sayılır

- [ ] `npm test` geçiyor
- [ ] Gerçek Gemini ile bir analiz `completed` oldu
