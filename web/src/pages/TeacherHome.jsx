import { useState } from 'react'
import { CalendarClock, Plus, RotateCcw, School } from 'lucide-react'
import { Link } from 'react-router'
import { apiFetch } from '../api.js'
import { useAuth } from '../auth.jsx'
import { useApi } from '../useApi.js'
import { usePageTitle } from '../usePageTitle.js'
import { formatDate } from '../components/student/time.js'
import ReviewList from '../components/teacher/ReviewList.jsx'
import { Alert, Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, StateBadge } from '../components/ui/index.js'

export default function TeacherHome() {
  const { me } = useAuth()
  const capsules = useApi('/api/capsules')
  const classes = useApi('/api/classes')
  usePageTitle('Kapsüller')
  const [resets, setResets] = useState(0) // remounts the review list, which loads its own data

  if (capsules.loading || classes.loading) return <Skeleton />
  if (!capsules.data || !classes.data) {
    return (
      <ErrorState
        message={(capsules.error ?? classes.error).message}
        onRetry={() => {
          capsules.reload()
          classes.reload()
        }}
      />
    )
  }

  const hasClass = classes.data.length > 0

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-ink-faint">Öğretmen paneli</p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">Kapsüller</h1>
        </div>
        {hasClass && (
          <div className="flex w-full flex-wrap gap-3 *:flex-1 sm:w-auto sm:*:flex-none">
            {me.demo && (
              <DemoReset
                onDone={() => {
                  capsules.reload()
                  setResets((n) => n + 1)
                }}
              />
            )}
            <NewCapsuleButton />
          </div>
        )}
      </header>

      {!hasClass ? (
        <EmptyState title="Henüz bir sınıfın yok" icon={School}>
          Kapsül oluşturmak için önce hesabına bir sınıf tanımlanması gerekiyor.
        </EmptyState>
      ) : (
        <>
          <section aria-labelledby="classes">
            <h2 id="classes" className="sr-only">
              Sınıflar
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {classes.data.map((c) => (
                <li key={c.id}>
                  <ClassCard item={c} />
                </li>
              ))}
            </ul>
          </section>

          <ReviewList key={resets} />

          {capsules.data.length === 0 ? (
            <EmptyState title="Henüz kapsül yok" action={<NewCapsuleButton />}>
              İlk kapsülünü oluştur. Yayınladığında öğrencilerin ilk yanıtlarını yazabilir.
            </EmptyState>
          ) : (
            <section aria-labelledby="capsules">
              <h2 id="capsules" className="sr-only">
                Kapsül listesi
              </h2>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {capsules.data.map((c) => (
                  <li key={c.id} className="flex">
                    <CapsuleCard capsule={c} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  )
}

function NewCapsuleButton() {
  return (
    <Button as={Link} to="/kapsul/yeni" icon={Plus}>
      Yeni kapsül
    </Button>
  )
}

// Takes back the teacher's review decisions, so the next jury member can try them again.
function DemoReset({ onDone }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function reset() {
    setBusy(true)
    setError('')
    try {
      await apiFetch('/api/demo/reset', { method: 'POST' })
      setOpen(false)
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Button variant="secondary" icon={RotateCcw} onClick={() => setOpen(true)}>
        Baştan başla
      </Button>
      <ConfirmDialog
        open={open}
        title="Demoyu baştan başlatalım mı?"
        confirmLabel="Baştan başla"
        tone="danger"
        loading={busy}
        onConfirm={reset}
        onCancel={() => {
          setOpen(false)
          setError('')
        }}
      >
        <p>Puan onayların, düzeltmelerin ve öneri kararların geri alınır. Kapsüller ve öğrenci yanıtları silinmez.</p>
        {error && (
          <Alert tone="danger" className="mt-3">
            {error}
          </Alert>
        )}
      </ConfirmDialog>
    </>
  )
}

function ClassCard({ item }) {
  return (
    <Card className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-lg font-bold">
          {item.name} · {item.subject}
        </p>
        <p className="text-sm text-ink-faint">
          {item.level} · {item.studentCount} öğrenci
        </p>
      </div>
      <div className="rounded-control bg-brand-50 px-4 py-2 text-brand-700">
        <p className="text-xs font-semibold">Katılım kodu</p>
        <p className="font-mono text-xl font-bold tracking-wider select-all">{item.joinCode}</p>
      </div>
    </Card>
  )
}

function CapsuleCard({ capsule }) {
  const { counts } = capsule
  return (
    <Card interactive className="relative flex w-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-ink-faint">
          {capsule.subject} · {capsule.className}
        </p>
        <StateBadge state={capsule.status} />
      </div>
      <h3 className="mt-2 text-xl font-bold">
        <Link to={`/kapsul/${capsule.id}`} className="after:absolute after:inset-0 after:rounded-card">
          {capsule.title}
        </Link>
      </h3>
      <p className="mt-2 flex items-center gap-1.5 text-[15px] text-ink-soft">
        <CalendarClock className="size-4 shrink-0" aria-hidden="true" />
        Açılış: {formatDate(capsule.opensAt)}
      </p>
      {capsule.status === 'draft' ? (
        <p className="mt-4 text-[15px] text-ink-soft">Öğrenciler taslağı görmez. Düzenleyip yayınlayabilirsin.</p>
      ) : (
        <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Count label="İlk yanıt" value={`${counts.first}/${counts.students}`} />
          <Count label="İkinci yanıt" value={`${counts.second}/${counts.students}`} />
          <Count label="Rapor" value={counts.completed} />
        </dl>
      )}
      {counts.needsReview > 0 && (
        <div className="mt-4">
          <Badge tone="warning" dot>
            {counts.needsReview} puan onay bekliyor
          </Badge>
        </div>
      )}
    </Card>
  )
}

function Count({ label, value }) {
  return (
    <div className="flex flex-col-reverse rounded-control bg-first-50 px-1 py-2">
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd className="text-lg font-bold">{value}</dd>
    </div>
  )
}

function Skeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Kapsüller yükleniyor">
      <div className="h-12 w-56 animate-pulse rounded-lg bg-first-100" />
      <div className="h-24 animate-pulse rounded-card bg-first-100 sm:w-1/2" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-52 animate-pulse rounded-card bg-first-100" />
        ))}
      </div>
    </div>
  )
}
