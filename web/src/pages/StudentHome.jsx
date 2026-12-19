import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'motion/react'
import { ArrowRight, RotateCcw, School, Unlock } from 'lucide-react'
import { apiFetch } from '../api.js'
import { useAuth } from '../auth.jsx'
import { useApi } from '../useApi.js'
import { usePageTitle } from '../usePageTitle.js'
import CapsuleScene from '../components/brand/CapsuleScene.jsx'
import CapsuleCard from '../components/student/CapsuleCard.jsx'
import JoinClass from '../components/student/JoinClass.jsx'
import { formatDate } from '../components/student/time.js'
import { Alert, Button, Card, ConfirmDialog, EmptyState, ErrorState } from '../components/ui/index.js'

// Most urgent first: what the student can do now, then what is running, then what waits.
const ORDER = ['ready', 'active', 'failed', 'analyzing', 'locked', 'completed', 'missed']

function sortCapsules(list) {
  return [...list].sort(
    (a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state) || new Date(a.opensAt) - new Date(b.opensAt),
  )
}

export default function StudentHome() {
  const { me } = useAuth()
  const capsules = useApi('/api/capsules')
  const classes = useApi('/api/classes')
  usePageTitle('Kapsüllerim')

  function reload() {
    capsules.reload()
    classes.reload()
  }

  if (capsules.loading || classes.loading) return <Skeleton />
  if (capsules.error || classes.error) {
    return <ErrorState message={(capsules.error ?? classes.error).message} onRetry={reload} />
  }

  const list = sortCapsules(capsules.data ?? [])
  // One big card only: several opened capsules would push the list off the screen.
  const ready = list.filter((c) => c.state === 'ready').slice(0, 1)
  const rest = list.filter((c) => !ready.includes(c))
  const hasClass = (classes.data ?? []).length > 0
  const firstName = (me.name || '').split(' ')[0]

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-ink-faint">{greeting()}{firstName && `, ${firstName}`}</p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">Kapsüllerim</h1>
          {list.length > 0 && <Summary list={list} />}
        </div>
        {me.demo && <DemoReset onDone={reload} />}
      </header>

      {ready.map((c, i) => (
        <ReadySpotlight key={c.id} capsule={c} delay={i * 0.1} />
      ))}

      {!hasClass ? (
        <EmptyState title="Henüz bir sınıfa katılmadın" icon={School}>
          <p>Öğretmeninin verdiği sınıf koduyla katıl. Kapsüllerin burada görünecek.</p>
          <JoinClass compact onJoined={reload} className="mt-5 text-left" />
        </EmptyState>
      ) : list.length === 0 ? (
        <EmptyState title="Öğretmenin henüz kapsül yayınlamadı">
          Yeni bir kapsül yayınlandığında burada göreceksin. Başka bir sınıfa da katılabilirsin.
        </EmptyState>
      ) : (
        rest.length > 0 && (
          <section aria-labelledby="all-capsules">
            <h2 id="all-capsules" className="mb-4 text-xl font-bold">
              {ready.length > 0 ? 'Diğer kapsüllerin' : 'Kapsüllerin'}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((c, i) => (
                <motion.li
                  key={c.id}
                  className="flex"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i, duration: 0.4 }}
                >
                  <CapsuleCard capsule={c} className="w-full" />
                </motion.li>
              ))}
            </ul>
          </section>
        )
      )}

      {hasClass && (
        <Card className="grid items-center gap-4 sm:grid-cols-2">
          <div>
            <h2 className="text-lg font-bold">Başka bir sınıfa katıl</h2>
            <p className="text-[15px] text-ink-soft">Öğretmeninin verdiği kodu yaz.</p>
          </div>
          <JoinClass compact onJoined={reload} />
        </Card>
      )}
    </div>
  )
}

function greeting() {
  const h = new Date().getHours()
  if (h < 6) return 'İyi geceler'
  if (h < 12) return 'Günaydın'
  if (h < 18) return 'İyi günler'
  return 'İyi akşamlar'
}

const SUMMARY = [
  ['ready', 'ikinci yanıtını bekliyor', 'bg-coral-500'],
  ['active', 'ilk yanıtını bekliyor', 'bg-brand-500'],
  ['locked', 'kilitli', 'bg-first-400'],
  ['completed', 'tamamlandı', 'bg-second-500'],
  ['missed', 'kaçırıldı', 'bg-warn-500'],
]

function Summary({ list }) {
  const counts = SUMMARY.map(([state, ...rest]) => [list.filter((c) => c.state === state).length, ...rest])
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {counts
        .filter(([n]) => n > 0)
        .map(([n, text, dot]) => (
          <li key={text} className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-sm text-ink-soft shadow-card ring-1 ring-line">
            <span className={`size-2 rounded-full ${dot}`} aria-hidden="true" />
            <span>
              <strong className="text-ink">{n}</strong> {text}
            </span>
          </li>
        ))}
    </ul>
  )
}

// The capsule that just opened: the most eye-catching card on the page.
function ReadySpotlight({ capsule, delay }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
      className="relative isolate overflow-hidden rounded-[1.75rem] bg-night text-white shadow-lift"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(40rem_20rem_at_85%_50%,rgb(58_85_230/0.55),transparent_70%),radial-gradient(24rem_16rem_at_0%_100%,rgb(255_106_69/0.25),transparent_70%)]"
      />
      <div className="grid items-center gap-2 p-6 sm:grid-cols-[1fr_220px] sm:p-8">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full bg-coral-500 px-3 py-1 text-sm font-bold">
            <Unlock className="size-4" aria-hidden="true" />
            Açıldı, ikinci yanıtını bekliyor
          </p>
          <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">{capsule.title}</h2>
          <p className="mt-2 max-w-lg text-white/75">
            {capsule.firstSubmittedAt && <>İlk yanıtını {formatDate(capsule.firstSubmittedAt)} tarihinde verdin. </>}
            Şimdi aynı soruyu, ilk yanıtını görmeden yeniden yanıtla ve düşüncenin nasıl değiştiğini gör.
          </p>
          <Button as={Link} to={`/kapsul/${capsule.id}`} variant="light" size="lg" className="mt-6 w-full sm:w-auto">
            İkinci yanıtını yaz
            <ArrowRight className="size-5" aria-hidden="true" />
          </Button>
        </div>
        <CapsuleScene className="order-first -my-3 mx-auto w-40 sm:order-none sm:-my-4 sm:w-full sm:max-w-[220px]" />
      </div>
    </motion.section>
  )
}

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
        <p>Bu hesapla verdiğin yanıtlar silinir ve kapsüller ilk hâline döner.</p>
        {error && (
          <Alert tone="danger" className="mt-3">
            {error}
          </Alert>
        )}
      </ConfirmDialog>
    </>
  )
}

function Skeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Kapsüller yükleniyor">
      <div className="space-y-3">
        <div className="h-4 w-32 animate-pulse rounded bg-first-100" />
        <div className="h-9 w-56 animate-pulse rounded-lg bg-first-100" />
      </div>
      <div className="h-48 animate-pulse rounded-[1.75rem] bg-first-100" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-52 animate-pulse rounded-card bg-first-100" />
        ))}
      </div>
    </div>
  )
}
