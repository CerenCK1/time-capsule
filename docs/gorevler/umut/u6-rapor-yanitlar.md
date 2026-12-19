# U6 - Rapor: canlı adımlar ve yanıtlar

Raporun üst bölümü. Jürinin en çok bakacağı ekran bu.

**Önce bitmesi gereken:** [U5](u5-kapsul-ekrani.md)  
**Dal:** `feature/u6-rapor-yanitlar`

## Dosyalar

`web/src/pages/Report.jsx`, `web/src/components/report/AgentSteps.jsx`, `ResultHeader.jsx`, `AnswerCompare.jsx`

## Adımlar

1. Analiz sürerken 1,5 saniyede bir `GET /api/analyses/:id` sor ve adımları canlı göster. Bitince dur.
2. Üstte sonuç ve agent'ın geri bildirimi.
3. İki yanıtı yan yana göster, telefonda alt alta.
4. Alıntıları `start` ve `end` değerleriyle metnin üzerinde vurgula.
5. Gerileyen öğrenciye suçlayıcı dil kullanma: "Yeniden bakmakta fayda var."
6. Hata olursa yanıtlar yine görünsün, "Yeniden dene" düğmesi çıksın.
7. C6 hazır değilse örnek yanıtla çalış.

## Bitti sayılır

- [ ] Gerçek bir analiz baştan sona canlı izlendi
- [ ] Sürüyor, tamamlandı ve hata durumları denendi
