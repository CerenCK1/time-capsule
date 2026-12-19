# C1 - Gemini bağlantısı

Önce Gemini'nin gerçekten çalıştığını gör. Agent'ın tamamı buna bağlı.

**Önce bitmesi gereken:** Yok, hemen başlayabilirsin  
**Dal:** `feature/c1-gemini`

## Dosyalar

`src/agent/gemini.js`

## Adımlar

1. Faturalandırması açık projeden anahtar al, kendi `.env` dosyana yaz ve Egemen'e özelden gönder.
2. Paketleri geçici kur, böylece paket dosyaları değişmez: `npm install --no-save @google/genai@3 zod@4`
3. [agent.md'deki kodu](../../agent.md#gemini-kullanımı) al. `createLlm({ apiKey, model })` iki fonksiyon dönsün: `agentTurn` ve `structured`. Anahtar yoksa `null` dönsün.
4. İkisini de gerçek anahtarla dene. Deneme betiğini commit etme.
5. Model adı veya API çalışmazsa hemen gruba yaz.

## Bitti sayılır

- [ ] Araç çağırma ve JSON yanıtı gerçek istekle çalıştı
- [ ] Anahtar hiçbir commit'te yok
