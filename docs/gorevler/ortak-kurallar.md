# Ortak kurallar

## Nasıl çalışıyoruz?

1. Yalnızca görevinde yazan dosyalara dokun. Başkasının dosyası gerekiyorsa sahibinden iste.
2. Her görev bir dal ve bir PR. PR başlığı görev koduyla başlar: `[E4] Hesap ve sınıf API'si`.
3. Görev, PR'ı merge edilince biter. Kutucukları işaretleyip commit etme.
4. Paketleri yalnızca Egemen (E2, kök klasör) ve Umut (U1, `web/`) kurar.
5. Yalnızca Egemen, yalnızca `main` dalından deploy eder.

Başlarken (dal adı görevin başında yazar):

```bash
git checkout main && git pull && npm install && npm --prefix web install
git checkout -b feature/gorev-adi
```

Bitirince:

```bash
git fetch origin && git rebase origin/main
npm test && npm --prefix web run lint && npm run build
git push -u origin HEAD
```

**Claude Code'a şunu yaz:** "docs/gorevler/egemen/e2-backend-iskeleti.md görevini yap. Önce docs/gorevler/ortak-kurallar.md dosyasını oku. Yalnızca görevde yazan dosyalara dokun ve Bitti sayılır listesini çalıştırarak doğrula."

## API biçimleri

Her ucun istek ve yanıt örneği [veritabani-ve-api.md](../veritabani-ve-api.md#örnek-yanıtlar) dosyasında. Bir şey değişecekse önce gruba yaz, Egemen orayı günceller.

## Backend

Egemen bunları E2'de hazırlar:

| Ad | Ne işe yarar? |
|---|---|
| `createApp({ db, queue, config, verifyIdToken, now, webDist })` | Uygulamayı kurar |
| `capsulesRouter({ db, queue, config, now, limits })` | Her route dosyası böyle tek bir fonksiyon verir |
| `req.user` | Giriş yapan kullanıcı: `{ id, uid, name, email, role }` |
| `new HttpError(409, 'not_open', 'Mesaj')` | Hata döndürür (`src/middleware/errors.js`) |
| `requireRole('teacher')` | Yalnızca öğretmene izin verir (`src/middleware/auth.js`) |
| `limits.analysis`, `limits.join` | Saatte 30 yanıt veya yeniden deneme, dakikada 10 kod (`src/middleware/rateLimit.js`) |
| `getTeacherCapsule(db, user, id)`, `getStudentCapsule(db, user, id)` | Kapsülü yetki kontrolüyle getirir (`src/db/access.js`) |
| `createQueue({ db, config, llm })` | `{ enqueue(analysisId), resume(), llmReady }`. Ceren C5'te doldurur. `llm` verilmezse `createLlm()` ile kendisi kurar. |

## Arayüz

Umut bunları U1'de hazırlar:

```jsx
const { me, refreshMe, logout } = useAuth()
const { data, error, loading, reload } = useApi('/api/capsules')
await apiFetch('/api/classes/join', { method: 'POST', body: JSON.stringify({ code }) })
```

### Hazır bileşenler

Umut U2'de yapar. Yeni düğme veya renk yazmadan bunları kullan:

| Bileşen | Özellikler |
|---|---|
| `Button` | `variant` (`primary`, `secondary`, `danger`), `loading`, `disabled`, `onClick` |
| `Card` | `title`, `actions` |
| `Field` | `label`, `hint`, `error` |
| `Badge` | `tone` (`neutral`, `success`, `warning`, `danger`) |
| `StateBadge` | `state` |
| `Alert` | `tone` |
| `ConfirmDialog` | `open`, `title`, `confirmLabel`, `onConfirm`, `onCancel` |
| `Spinner` | - |
| `EmptyState` | `title` |
| `ErrorState` | `message`, `onRetry` |
