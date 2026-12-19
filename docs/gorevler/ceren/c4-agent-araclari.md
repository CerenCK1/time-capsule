# C4 - Agent araçları

Agent'ın kullanacağı 11 aracı yaz.

**Önce bitmesi gereken:** [E2](../egemen/e2-backend-iskeleti.md), [C1](c1-gemini.md), [C2](c2-puanlama.md), [C3](c3-alinti-kontrolu.md)  
**Dal:** `feature/c4-agent-araclari`

## Dosyalar

`src/agent/tools.js`, `src/agent/prompts.js`, `src/agent/schemas.js`, `src/db/classStats.js`, `test/tools.test.js`

## Adımlar

1. Talimatları ve rubriği [agent.md'den](../../agent.md#talimatlar) al.
2. Araçları [tablodaki](../../agent.md#araçlar) adlarla yaz: `get_capsule`, `get_responses`, `mark_unscorable`, `extract_concepts`, `score_response`, `verify_score`, `resolve_dispute`, `compare_responses`, `get_class_stats`, `suggest_follow_up`, `save_analysis`.
3. Hiçbir araç öğrenci veya kapsül kimliği almasın. Fazladan alan gelirse reddet.
4. Alıntısı yanıtta bulunmayan puanı kabul etme.
5. Puanlayan modele yanıtın ilk mi ikinci mi olduğunu söyleme.
6. `save_analysis` yalnızca her şey tamamsa kabul edilsin: iki yanıt puanlanıp doğrulandı, kavramlar çıkarıldı, öneri hazır. Sonuçları o zaman tek transaction içinde yaz.

## Test et (sahte modelle)

- Doğrulanmadan kaydetme reddediliyor
- Kimlik içeren girdi reddediliyor
- Modele öğrencinin adı, e-postası ve eminliği gitmiyor

## Bitti sayılır

- [ ] `npm test` geçiyor
