import { useState } from 'react'
import { Plus, Send, Sparkles } from 'lucide-react'
import CapsuleScene from '../components/brand/CapsuleScene.jsx'
import {
  Alert,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Spinner,
  StateBadge,
  Textarea,
} from '../components/ui/index.js'

// Development-only showcase of the design system, at /tasarim (not in production builds).
const COLORS = [
  ['Marka', 'bg-brand-600'],
  ['Vurgu', 'bg-coral-500'],
  ['İlk yanıt', 'bg-first-400'],
  ['İkinci yanıt', 'bg-second-500'],
  ['Uyarı', 'bg-warn-500'],
  ['Hata', 'bg-danger-500'],
  ['Metin', 'bg-ink'],
  ['Zemin', 'bg-paper ring-1 ring-line'],
]

const STATES = ['active', 'locked', 'ready', 'analyzing', 'completed', 'failed', 'missed', 'draft', 'published']

export default function DesignSystem() {
  const [dialog, setDialog] = useState(false)
  const [busy, setBusy] = useState(false)
  const [text, setText] = useState('')

  function confirm() {
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      setDialog(false)
    }, 1200)
  }

  return (
    <div className="min-h-screen bg-mesh">
      <header className="relative overflow-hidden bg-night text-white">
        <div className="absolute inset-0 bg-[radial-gradient(50rem_24rem_at_80%_20%,rgb(58_85_230/0.45),transparent_70%)]" />
        <div className="relative mx-auto grid max-w-5xl items-center gap-6 px-4 py-12 sm:px-6 md:grid-cols-[1.1fr_1fr]">
          <div className="space-y-4">
            <p className="text-sm font-semibold text-glow">TimeCapsule AI</p>
            <h1 className="text-4xl font-extrabold sm:text-5xl">
              Tasarım <span className="text-growth">sistemi</span>
            </h1>
            <p className="max-w-md text-lg text-white/70">
              Bütün ekranlar bu renkleri, bileşenleri ve hareketleri kullanır. Bileşenler{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-[15px]">components/ui</code> içinde.
            </p>
          </div>
          <CapsuleScene className="mx-auto w-full max-w-sm" />
        </div>
      </header>
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">

      <Card title="Renkler">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {COLORS.map(([name, cls]) => (
            <div key={name} className="space-y-2">
              <div className={`h-16 rounded-control ${cls}`} />
              <p className="text-sm font-semibold">{name}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Düğmeler">
          <div className="flex flex-wrap gap-2">
            <Button icon={Send}>Gönder</Button>
            <Button variant="secondary" icon={Plus}>
              Yeni kapsül
            </Button>
            <Button variant="danger">Sil</Button>
            <Button variant="ghost">Vazgeç</Button>
            <Button loading>Gönderiliyor</Button>
            <Button disabled>Kapalı</Button>
            <Button size="lg" icon={Sparkles}>
              Büyük düğme
            </Button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 rounded-control bg-night p-4">
            <Button variant="light">Açık zeminde</Button>
            <Button variant="glass">Cam düğme</Button>
          </div>
        </Card>

        <Card title="Rozetler">
          <div className="flex flex-wrap gap-2">
            {STATES.map((s) => (
              <StateBadge key={s} state={s} />
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge>Nötr</Badge>
            <Badge tone="brand">Marka</Badge>
            <Badge tone="success">Gelişti</Badge>
            <Badge tone="warning">Sürüyor</Badge>
            <Badge tone="danger">Hatalı</Badge>
            <Badge tone="accent">Yeni</Badge>
          </div>
        </Card>
      </div>

      <Card title="Form alanları">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Sınıf kodu" hint="Öğretmeninin verdiği 6 karakterlik kod">
            <Input placeholder="IKLIM9" />
          </Field>
          <Field label="Sınıf kodu" error="Bu kodla bir sınıf bulunamadı.">
            <Input defaultValue="XXXX" />
          </Field>
          <Field label="Yanıtın" hint={`${text.length} / 4000`} className="sm:col-span-2">
            <Textarea
              maxLength={4000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Küresel ısınma neden oluşur? Kendi cümlelerinle açıkla."
            />
          </Field>
        </div>
      </Card>

      <Card title="Uyarılar">
        <div className="space-y-3">
          <Alert title="Kapsül kilitlendi">İlk yanıtın kaydedildi. Açılış gününde tekrar gel.</Alert>
          <Alert tone="success" title="Rapor hazır">İkinci yanıtın analiz edildi.</Alert>
          <Alert tone="warning">Öğretmenin bu puanı inceliyor.</Alert>
          <Alert tone="danger" title="Analiz tamamlanamadı" action={<Button variant="secondary">Yeniden dene</Button>}>
            Yanıtların kaydedildi, analizi tekrar başlatabilirsin.
          </Alert>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Boş durum" interactive>
          <EmptyState title="Henüz bir sınıfın yok" action={<Button icon={Plus}>Sınıfa katıl</Button>}>
            Öğretmeninin verdiği kodla sınıfa katıldığında kapsüllerin burada görünür.
          </EmptyState>
        </Card>
        <Card title="Hata durumu">
          <ErrorState message="Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene." onRetry={() => {}} />
        </Card>
      </div>

      <Card title="Onay penceresi ve yükleniyor">
        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={() => setDialog(true)}>Pencereyi aç</Button>
          <span className="text-brand-600">
            <Spinner />
          </span>
        </div>
      </Card>

      <ConfirmDialog
        open={dialog}
        title="Yanıtını gönderelim mi?"
        confirmLabel="Gönder"
        loading={busy}
        onConfirm={confirm}
        onCancel={() => setDialog(false)}
      >
        Gönderdikten sonra değiştiremezsin.
      </ConfirmDialog>
      </div>
    </div>
  )
}
