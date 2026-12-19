import { useState } from 'react'
import { ArrowLeft, ChevronDown, FastForward, FileText, Users } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { apiFetch } from '../api.js'
import { useAuth } from '../auth.jsx'
import { useApi } from '../useApi.js'
import { usePageTitle } from '../usePageTitle.js'
import { RESULT_LABELS, label } from '../labels.js'
import { formatDate } from '../components/student/time.js'
import ClassSummary from '../components/teacher/ClassSummary.jsx'
import { Alert, Badge, Button, Card, EmptyState, ErrorState, Spinner, StateBadge, cx } from '../components/ui/index.js'
import CapsuleForm from './CapsuleForm.jsx'

// Students answer while the teacher watches, so the page refreshes itself.
const REFRESH = { intervalMs: 10_000 }

const RESULT_TONES = { gelisti: 'success', geriledi: 'warning', inceleniyor: 'warning' }

export default function TeacherCapsule() {
  const { id } = useParams()
  const { data: capsule, error, loading, reload } = useApi(`/api/capsules/${id}`, REFRESH)
  usePageTitle(capsule?.title)

  if (loading) return <Loading />
  if (!capsule) return <ErrorState title="Kapsül açılamadı" message={error.message} onRetry={reload} />
  if (capsule.status === 'draft') return <CapsuleForm key={capsule.id} capsule={capsule} onSaved={reload} />

  const { counts } = capsule
  return (
    <div className="space-y-8">
      <header>
        <Link to="/" className="-mx-2 inline-flex min-h-11 items-center gap-1.5 rounded-control px-2 text-sm font-semibold text-ink-soft hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kapsüller
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{capsule.title}</h1>
          <StateBadge state={capsule.status} />
        </div>
        <p className="mt-2 text-ink-soft">
          {capsule.subject} · {capsule.className} · Açılış: {formatDate(capsule.opensAt)}
        </p>
      </header>

      <Card>
        <p className="text-lg font-bold">{capsule.question}</p>
        <p className="mt-2 text-ink-soft">
          <span className="font-semibold text-ink">Kazanım:</span> {capsule.outcome}
        </p>
        {capsule.keyConcepts.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Anahtar kavramlar">
            {capsule.keyConcepts.map((concept) => (
              <li key={concept}>
                <Badge tone="brand" className="max-w-full">{concept}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="İlk yanıt" value={`${counts.first}/${counts.students}`} />
        <Stat label="İkinci yanıt" value={`${counts.second}/${counts.students}`} />
        <Stat label="Biten rapor" value={counts.completed} />
        <Stat label="Onay bekleyen puan" value={counts.needsReview} highlight={counts.needsReview > 0} />
      </dl>

      {/* The key reloads the summary when a report is finished or a score is reviewed. */}
      <ClassSummary key={`${counts.completed}-${counts.needsReview}`} capsuleId={capsule.id} />
      <Students capsuleId={capsule.id} />
    </div>
  )
}

function Stat({ label: text, value, highlight }) {
  return (
    <div
      className={cx(
        'flex flex-col-reverse justify-end rounded-card p-4 shadow-card ring-1',
        highlight ? 'bg-warn-50 text-warn-700 ring-warn-100' : 'bg-surface ring-line',
      )}
    >
      <dt className={cx('text-sm', !highlight && 'text-ink-soft')}>{text}</dt>
      <dd className="text-2xl font-extrabold">{value}</dd>
    </div>
  )
}

function Students({ capsuleId }) {
  const { me } = useAuth()
  const { data, error, loading, reload } = useApi(`/api/capsules/${capsuleId}/students`, REFRESH)

  return (
    <section aria-labelledby="students">
      <h2 id="students" className="mb-4 text-xl font-bold">
        Öğrenciler
      </h2>
      {loading ? (
        <Loading />
      ) : !data ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState title="Bu sınıfta henüz öğrenci yok" icon={Users}>
          Öğrenciler ana sayfadaki katılım koduyla sınıfa katılabilir.
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {data.map((row) => (
            <li key={row.student.id}>
              <StudentRow row={row}>
                {me.demo && row.state === 'locked' && (
                  <OpenNow capsuleId={capsuleId} student={row.student} onDone={reload} />
                )}
              </StudentRow>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function StudentRow({ row, children }) {
  const { student, state, responses, analysisId, result, needsReview } = row
  const name = student.name || 'Adsız öğrenci'
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h3 className="min-w-0 font-bold break-words">{name}</h3>
        <StateBadge state={state} />
        {result && <Badge tone={RESULT_TONES[result]}>{label(RESULT_LABELS, result)}</Badge>}
        {needsReview > 0 && <Badge tone="warning">{needsReview} puan onay bekliyor</Badge>}
        {analysisId && (
          <Button
            as={Link}
            to={`/rapor/${analysisId}`}
            variant="secondary"
            icon={FileText}
            className="w-full sm:ml-auto sm:w-auto"
            aria-label={`${name} raporunu aç`}
          >
            Raporu aç
          </Button>
        )}
      </div>
      {children}
      {responses.length > 0 ? (
        <details className="group mt-3">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-control text-sm font-semibold text-brand-600 [&::-webkit-details-marker]:hidden">
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
            {responses.length === 1 ? 'Yanıtı göster' : 'Yanıtları göster'}
          </summary>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {responses.map((response) => (
              <Response key={response.round} response={response} />
            ))}
          </div>
        </details>
      ) : (
        <p className="mt-2 text-[15px] text-ink-soft">
          {state === 'missed' ? 'İlk yanıtını açılış gününden önce vermedi.' : 'Henüz yanıt vermedi.'}
        </p>
      )}
    </Card>
  )
}

// Demo mode: treats the opening day as reached, for this student only.
function OpenNow({ capsuleId, student, onDone }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function openNow() {
    setBusy(true)
    setError('')
    try {
      await apiFetch('/api/demo/open', {
        method: 'POST',
        body: JSON.stringify({ capsuleId, studentId: student.id }),
      })
      onDone()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="mt-3">
      <Button
        variant="secondary"
        icon={FastForward}
        loading={busy}
        onClick={openNow}
        className="w-full sm:w-auto"
        aria-label={`${student.name || 'Adsız öğrenci'} için açılış gününe git`}
      >
        Açılış gününe git
      </Button>
      {error && (
        <Alert tone="danger" className="mt-3">
          {error}
        </Alert>
      )}
    </div>
  )
}

// First answers are gray and second answers are green on every screen.
function Response({ response }) {
  const first = response.round === 1
  return (
    <div className={cx('rounded-control p-4', first ? 'bg-first-50' : 'bg-second-50')}>
      <p className={cx('text-sm font-bold', first ? 'text-first-700' : 'text-second-700')}>
        {first ? 'İlk yanıt' : 'İkinci yanıt'}
      </p>
      <p className="mt-1 break-words whitespace-pre-line">{response.text}</p>
      <p className="mt-2 text-sm text-ink-soft">
        Eminlik: %{response.confidence} · {formatDate(response.submittedAt)}
      </p>
    </div>
  )
}

function Loading() {
  return (
    <div className="grid place-items-center py-16 text-brand-600">
      <Spinner />
    </div>
  )
}
