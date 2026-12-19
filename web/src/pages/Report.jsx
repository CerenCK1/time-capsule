import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, RotateCw } from 'lucide-react'
import { apiFetch } from '../api.js'
import { useApi } from '../useApi.js'
import { usePageTitle } from '../usePageTitle.js'
import AgentSteps from '../components/report/AgentSteps.jsx'
import AnswerCompare from '../components/report/AnswerCompare.jsx'
import ConceptList from '../components/report/ConceptList.jsx'
import CriteriaChart from '../components/report/CriteriaChart.jsx'
import HowPrepared from '../components/report/HowPrepared.jsx'
import ResultHeader from '../components/report/ResultHeader.jsx'
import TeacherReportPanel from '../components/teacher/TeacherReportPanel.jsx'
import { Alert, Button, ErrorState, Spinner } from '../components/ui/index.js'

const RUNNING = ['queued', 'running']
const POLL_MS = 1500

// Development report: live agent steps while the analysis runs, then the result and both answers.
export default function Report() {
  const { analysisId } = useParams()
  const [polling, setPolling] = useState(true)
  const { data: report, error, loading, reload } = useApi(`/api/analyses/${analysisId}`, {
    intervalMs: polling ? POLL_MS : undefined,
  })
  usePageTitle(report ? `${report.capsule.title} raporu` : 'Rapor')

  // Stop polling once the analysis has finished; start again after a retry.
  const running = report ? RUNNING.includes(report.status) : true
  if (report && polling !== running) setPolling(running)

  if (loading) {
    return (
      <div className="grid min-h-64 place-items-center text-brand-600">
        <Spinner />
      </div>
    )
  }
  if (!report) {
    const gone = error?.status === 404 || error?.status === 403
    return (
      <div>
        <BackLink />
        <ErrorState
          title={gone ? 'Rapor bulunamadı' : 'Rapor açılamadı'}
          message={gone ? 'Bu rapor silinmiş ya da sana ait olmayabilir.' : error?.message}
          onRetry={gone ? undefined : reload}
        />
      </div>
    )
  }

  const { status, capsule } = report

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <BackLink />
        <header className="mt-1">
          <p className="text-sm font-semibold text-ink-faint">
            Gelişim raporu
            {report.student && <span className="text-ink-soft"> · {report.student.name}</span>}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{capsule.title}</h1>
          <p className="mt-2 text-lg text-ink-soft">{capsule.question}</p>
        </header>
      </div>

      {error && <Alert tone="warning">Rapor güncellenemedi, tekrar deneniyor: {error.message}</Alert>}

      <AnimatePresence mode="wait">
        {RUNNING.includes(status) && (
          <motion.div key="live" exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
            <AgentSteps steps={report.steps} live />
          </motion.div>
        )}
        {status === 'failed' && (
          <motion.div key="failed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <Retry analysisId={report.id} onDone={reload} />
            {report.steps.length > 0 && <AgentSteps steps={report.steps} />}
          </motion.div>
        )}
        {status === 'completed' && (
          <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <ResultHeader result={report.result} proficiency={report.proficiency} feedback={report.feedback} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnswerCompare responses={report.responses} scores={report.scores} concepts={report.concepts} />

      {status === 'completed' && (
        <>
          <CriteriaChart scores={report.scores} />
          <ConceptList concepts={report.concepts} />
          <HowPrepared steps={report.steps} />
        </>
      )}

      {report.student && <TeacherReportPanel report={report} onChange={reload} />}
    </div>
  )
}

function BackLink() {
  return (
    <Link to="/" className="-mx-2 inline-flex min-h-11 items-center gap-1.5 rounded-control px-2 text-sm font-semibold text-ink-soft hover:text-ink">
      <ArrowLeft className="size-4" aria-hidden="true" />
      Ana sayfa
    </Link>
  )
}

function Retry({ analysisId, onDone }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function retry() {
    setBusy(true)
    setError('')
    try {
      await apiFetch(`/api/analyses/${analysisId}/retry`, { method: 'POST' })
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Alert
      tone="danger"
      title="Analiz tamamlanamadı"
      action={
        <Button variant="secondary" icon={RotateCw} loading={busy} onClick={retry}>
          Yeniden dene
        </Button>
      }
    >
      Yanıtların kaydedildi. Analizi yeniden başlatabilirsin.
      {error && <p className="mt-1 font-semibold">{error}</p>}
    </Alert>
  )
}
