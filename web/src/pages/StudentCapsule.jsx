import { useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, CalendarX2, FastForward, Lock, Unlock } from 'lucide-react'
import { apiFetch } from '../api.js'
import { useAuth } from '../auth.jsx'
import { useApi } from '../useApi.js'
import { usePageTitle } from '../usePageTitle.js'
import CapsuleScene from '../components/brand/CapsuleScene.jsx'
import AnswerForm from '../components/student/AnswerForm.jsx'
import CapsuleOpening from '../components/student/CapsuleOpening.jsx'
import Countdown from '../components/student/Countdown.jsx'
import { formatDate } from '../components/student/time.js'
import { Alert, Button, Card, EmptyState, ErrorState, Spinner, StateBadge } from '../components/ui/index.js'

// The student's view of one capsule. What it shows depends on the state the server computed.
export default function StudentCapsule() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: capsule, error, loading, reload } = useApi(`/api/capsules/${id}`)
  usePageTitle(capsule?.title)
  const [justLocked, setJustLocked] = useState(false)

  // The opening animation plays once per opened capsule. The first answer's time is in the
  // key so it plays again after a demo reset.
  const still = useReducedMotion()
  const [dismissed, setDismissed] = useState(null)
  const openingKey = capsule?.state === 'ready' ? `tc-opened-${capsule.id}-${capsule.firstSubmittedAt}` : null
  const showOpening = Boolean(openingKey) && !still && dismissed !== openingKey && !localStorage.getItem(openingKey)
  const finishOpening = useCallback(() => {
    localStorage.setItem(openingKey, '1')
    setDismissed(openingKey)
  }, [openingKey])

  const submitted = useCallback(
    (result) => {
      if (result.analysisId) navigate(`/rapor/${result.analysisId}`)
      else {
        setJustLocked(true)
        reload()
      }
    },
    [navigate, reload],
  )

  if (loading) {
    return (
      <div className="grid min-h-64 place-items-center text-brand-600">
        <Spinner />
      </div>
    )
  }
  if (error) {
    const gone = error.status === 404 || error.status === 403
    return (
      <div>
        <BackLink />
        <ErrorState
          title={gone ? 'Bu kapsül bulunamadı' : 'Kapsül açılamadı'}
          message={gone ? 'Kapsül silinmiş ya da senin sınıfına ait olmayabilir.' : error.message}
          onRetry={gone ? undefined : reload}
        />
      </div>
    )
  }

  const { state } = capsule
  if (['analyzing', 'completed', 'failed'].includes(state) && capsule.analysisId) {
    return <Navigate to={`/rapor/${capsule.analysisId}`} replace />
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Portal: the page's enter animation uses transform, which would trap a fixed overlay. */}
      {createPortal(
        <AnimatePresence>
          {showOpening && <CapsuleOpening key={openingKey} title={capsule.title} onDone={finishOpening} />}
        </AnimatePresence>,
        document.body,
      )}
      <BackLink />
      <header className="mt-1 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink-faint">
            {capsule.subject} · {capsule.className}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{capsule.title}</h1>
        </div>
        <StateBadge state={state} className="mt-1" />
      </header>

      <AnimatePresence mode="wait">
        <motion.div
          key={state}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35 }}
          className="mt-6 space-y-6"
        >
          {state === 'locked' && <Locked capsule={capsule} justLocked={justLocked} onOpened={reload} />}

          {state === 'ready' && (
            <Alert tone="success" title="Kapsül açıldı">
              {capsule.firstSubmittedAt && <>İlk yanıtını {formatDate(capsule.firstSubmittedAt)} tarihinde verdin. </>}
              Şimdi aynı soruyu ilk yanıtını görmeden yeniden yanıtla. İki yanıtını gönderdikten sonra yan yana göreceksin.
            </Alert>
          )}

          {(state === 'active' || state === 'ready') && (
            <>
              <Question text={capsule.question} />
              <Card>
                <AnswerForm capsuleId={capsule.id} round={state === 'ready' ? 2 : 1} onSubmitted={submitted} />
              </Card>
            </>
          )}

          {state === 'missed' && (
            <>
              <Question text={capsule.question} />
              <EmptyState title="Bu kapsül kaçırıldı" icon={CalendarX2}>
                İlk yanıt {formatDate(capsule.opensAt)} tarihindeki açılıştan önce verilmediği için karşılaştırılacak bir
                yanıtın yok. Öğretmeninle konuşabilirsin.
              </EmptyState>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function BackLink() {
  return (
    <Link to="/" className="-mx-2 inline-flex min-h-11 items-center gap-1.5 rounded-control px-2 text-sm font-semibold text-ink-soft hover:text-ink">
      <ArrowLeft className="size-4" aria-hidden="true" />
      Kapsüllerim
    </Link>
  )
}

function Question({ text }) {
  return (
    <section className="relative overflow-hidden rounded-card bg-brand-gradient p-6 text-white shadow-glow sm:p-8">
      <span aria-hidden="true" className="absolute -top-6 -right-2 text-[9rem] leading-none font-extrabold text-white/10">
        ?
      </span>
      <p className="relative text-sm font-semibold text-white/70">Soru</p>
      <h2 className="relative mt-2 text-2xl leading-snug font-bold sm:text-3xl">{text}</h2>
    </section>
  )
}

function Locked({ capsule, justLocked, onOpened }) {
  const { me } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function openNow() {
    setBusy(true)
    setError('')
    try {
      await apiFetch('/api/demo/open', { method: 'POST', body: JSON.stringify({ capsuleId: capsule.id }) })
      onOpened()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <section className="relative isolate overflow-hidden rounded-[1.75rem] bg-night p-6 text-white shadow-lift sm:p-8">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(36rem_22rem_at_80%_0%,rgb(58_85_230/0.5),transparent_70%)]"
      />
      <div className="grid items-center gap-4 sm:grid-cols-[1fr_200px]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-bold ring-1 ring-white/20">
            <Lock className="size-4" aria-hidden="true" />
            {justLocked ? 'Yanıtın kapsüle kilitlendi' : 'Kapsül kilitli'}
          </p>
          <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">{formatDate(capsule.opensAt)} tarihinde açılıyor</h2>
          <p className="mt-2 text-white/70">
            İlk yanıtın saklandı. Açılış gününde aynı soruyu yeniden yanıtlayacaksın, ilk yanıtını ancak ondan sonra
            göreceksin.
          </p>
        </div>
        <CapsuleScene className="absolute -top-2 -right-3 -z-10 w-32 sm:static sm:z-auto sm:mx-auto sm:w-full sm:max-w-[200px]" />
      </div>

      <Countdown to={capsule.opensAt} onDone={onOpened} className="mt-6" />

      {me.demo && (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-white/70">Demo modu: beklemeden açılış gününe geçebilirsin.</p>
          <Button variant="light" icon={busy ? undefined : FastForward} loading={busy} onClick={openNow}>
            Açılış gününe git
          </Button>
        </div>
      )}
      {error && (
        <Alert tone="danger" className="mt-4">
          {error}
        </Alert>
      )}
      {justLocked && (
        <p className="mt-4 flex items-center gap-2 text-sm text-white/60">
          <Unlock className="size-4" aria-hidden="true" />
          Kapsül açıldığında Kapsüllerim sayfasında en üstte göreceksin.
        </p>
      )}
    </section>
  )
}
