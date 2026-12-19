import { useState } from 'react'
import { CalendarClock, ClipboardCheck, FileCheck2, Package, Plus, RotateCcw, School } from 'lucide-react'
import { Link } from 'react-router'
import { apiFetch } from '../api.js'
import { useAuth } from '../auth.jsx'
import { useApi } from '../useApi.js'
import { usePageTitle } from '../usePageTitle.js'
import { formatDate } from '../components/student/time.js'
import ReviewList from '../components/teacher/ReviewList.jsx'
import { Alert, Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, StateBadge, cx } from '../components/ui/index.js'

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
  const published = capsules.data.filter((c) => c.status === 'published')
  const drafts = capsules.data.filter((c) => c.status !== 'published')

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-ink-faint">Öğretmen paneli</p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">Genel bakış</h1>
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
          <Stats classes={classes.data} capsules={capsules.data} />

          {/* Phones: reviews, capsules, classes. Large screens: capsules left, the other two beside them. */}
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
            <section aria-labelledby="capsules" className="order-2 min-w-0 lg:order-1">
              <h2 id="capsules" className="mb-4 text-xl font-bold">
                Kapsüllerin
              </h2>
              {capsules.data.length === 0 ? (
                <EmptyState title="Henüz kapsül yok" action={<NewCapsuleButton />}>
                  İlk kapsülünü oluştur. Yayınladığında öğrencilerin ilk yanıtlarını yazabilir.
                </EmptyState>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2">
                  {[...published, ...drafts].map((c) => (
                    <li key={c.id} className="flex min-w-0">
                      <CapsuleCard capsule={c} />
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div className="contents lg:order-2 lg:block lg:space-y-6">
              <div className="order-1 min-w-0">
                <ReviewList key={resets} />
              </div>
              <ClassList classes={classes.data} />
            </div>
          </div>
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

function Stats({ classes, capsules }) {
  const sum = (key) => capsules.reduce((total, { counts }) => total + counts[key], 0)
  const review = sum('needsReview')
  const items = [
    ['Sınıf', classes.length, School, 'bg-brand-50 text-brand-700'],
    ['Yayındaki kapsül', capsules.filter((c) => c.status === 'published').length, Package, 'bg-coral-50 text-coral-600'],
    ['Biten rapor', sum('completed'), FileCheck2, 'bg-second-50 text-second-700'],
    ['Onay bekleyen puan', review, ClipboardCheck, review ? 'bg-warn-50 text-warn-700' : 'bg-first-100 text-first-700'],
  ]
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {items.map(([text, value, Icon, tone]) => (
        <div key={text} className="flex items-center gap-3 rounded-card bg-surface p-4 shadow-card ring-1 ring-line">
          <span aria-hidden="true" className={cx('hidden size-11 shrink-0 place-items-center rounded-xl min-[400px]:grid', tone)}>
            <Icon className="size-5" />
          </span>
          <div className="flex min-w-0 flex-col-reverse">
            <dt className="text-[13px] leading-tight text-ink-soft">{text}</dt>
            <dd className="text-2xl leading-tight font-extrabold">{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  )
}

function ClassList({ classes }) {
  return (
    <Card title="Sınıfların" className="order-3 min-w-0">
      <ul className="divide-y divide-line">
        {classes.map((c) => (
          <li key={c.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="font-bold">
                {c.name} · {c.subject}
              </p>
              <p className="text-sm text-ink-faint">{c.studentCount} öğrenci</p>
            </div>
            <p className="shrink-0 rounded-control bg-brand-50 px-2.5 py-1.5 font-mono text-sm font-bold tracking-wide text-brand-700">
              <span className="sr-only">Katılım kodu: </span>
              <span className="select-all">{c.joinCode}</span>
            </p>
          </li>
        ))}
      </ul>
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
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-card bg-first-100" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="h-52 animate-pulse rounded-card bg-first-100" />
        ))}
      </div>
    </div>
  )
}
