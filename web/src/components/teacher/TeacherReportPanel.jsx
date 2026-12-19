import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { Check, Pencil } from 'lucide-react'
import { apiFetch } from '../../api.js'
import { CRITERION_LABELS, SUGGESTION_KIND_LABELS, label } from '../../labels.js'
import { Alert, Badge, Button, Card, EmptyState, Field, Input } from '../ui/index.js'

function useDecision(path, onChange) {
  const [pending, setPending] = useState(null)
  const [error, setError] = useState(null)
  const [saved, setSaved] = useState(null)

  async function submit(body, action, message) {
    if (pending) return
    setPending(action)
    setError(null)
    setSaved(null)
    try {
      await apiFetch(path, { method: 'PATCH', body: JSON.stringify(body) })
      setSaved(message)
      onChange()
      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setPending(null)
    }
  }

  return { pending, submit, feedback: error ? <Alert tone="danger">{error}</Alert>
    : saved ? <p className="text-sm font-semibold text-second-700" role="status">{saved}</p> : null }
}

function Score({ score, round, criterion, onChange }) {
  const [editing, setEditing] = useState(false)
  const { pending, submit, feedback } = useDecision(`/api/scores/${score.scoreId}`, onChange)
  const reviewing = score.state === 'in_review'

  async function correct(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const body = { score: Number(fields.get('score')), note: fields.get('note').trim() }
    if (await submit(body, 'correct', 'Puan güncellendi.')) setEditing(false)
  }

  return (
    <section
      id={`puan-${score.scoreId}`}
      aria-label={`${criterion}, ${round}. yanıt`}
      className="min-w-0 scroll-mt-24 space-y-3 rounded-control border border-line p-4 [overflow-wrap:anywhere] target:ring-2 target:ring-brand-500"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone={round === 1 ? 'neutral' : 'success'}>{round}. yanıt</Badge>
        {reviewing && <Badge tone="warning" dot>Onay bekliyor</Badge>}
      </div>
      <div className="flex flex-wrap items-baseline gap-2">
        <strong className="text-2xl tabular-nums">{score.value ?? 'Puansız'}</strong>
        {score.value != null && <span className="text-sm text-ink-soft">/ 100</span>}
        {score.teacherValue != null && <span className="text-sm text-ink-soft">Yapay zekâ puanı {score.aiValue ?? 'yok'}</span>}
      </div>
      {score.quote && <blockquote className="border-l-2 border-brand-200 pl-3">“{score.quote.text}”</blockquote>}
      {score.rationale && <p className="text-sm text-ink-soft">{score.rationale}</p>}
      {score.note && <p className="text-sm"><b>Öğretmen notu</b> · {score.note}</p>}
      {reviewing && score.aiValue == null && <p className="text-sm text-warn-700">Onaylarsanız bu ölçüt puansız kalır.</p>}
      {editing ? (
        <form onSubmit={correct} className="space-y-3">
          <Field label="Yeni puan (0–100)">
            <Input name="score" type="number" required min="0" max="100" step="1" defaultValue={score.value ?? ''} />
          </Field>
          <Field label="Öğretmen notu (isteğe bağlı)">
            <Input name="note" defaultValue={score.note ?? ''} />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" loading={pending === 'correct'}>Kaydet</Button>
            <Button variant="ghost" disabled={!!pending} onClick={() => setEditing(false)}>Vazgeç</Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-2">
          {reviewing && (
            <Button icon={Check} loading={pending === 'approve'} onClick={() => submit({}, 'approve', 'Onaylandı.')}>
              Onayla
            </Button>
          )}
          <Button variant="secondary" disabled={!!pending} icon={Pencil} onClick={() => setEditing(true)}>Düzelt</Button>
        </div>
      )}
      {feedback}
    </section>
  )
}

function Suggestion({ suggestion, onChange }) {
  const { pending, submit, feedback } = useDecision(`/api/suggestions/${suggestion.id}`, onChange)
  const accepted = suggestion.status === 'kabul'
  return (
    <Card title={label(SUGGESTION_KIND_LABELS, suggestion.kind)} className="space-y-3 [overflow-wrap:anywhere]">
      <p className="font-semibold">{suggestion.text}</p>
      <p className="text-sm text-ink-soft">{suggestion.reason}</p>
      {suggestion.status === 'bekliyor' ? (
        <div className="flex flex-wrap gap-2">
          <Button disabled={!!pending} loading={pending === 'kabul'} onClick={() => submit({ status: 'kabul' }, 'kabul', 'Öneri kabul edildi.')}>Kullan</Button>
          <Button variant="secondary" disabled={!!pending} loading={pending === 'ret'} onClick={() => submit({ status: 'ret' }, 'ret', 'Öneri geçildi.')}>Geç</Button>
        </div>
      ) : <Badge tone={accepted ? 'success' : 'neutral'}>{accepted ? 'Kabul edildi' : 'Geçildi'}</Badge>}
      {suggestion.status === 'bekliyor' && feedback}
    </Card>
  )
}

export default function TeacherReportPanel({ report, onChange }) {
  const { hash } = useLocation()
  useEffect(() => {
    if (report.status === 'completed' && /^#puan-\d+$/.test(hash)) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'center' })
    }
  }, [hash, report.status])

  if (report.status !== 'completed') return null
  return (
    <div className="space-y-5">
      <Card title="Öğretmen değerlendirmesi">
        {!report.scores.length && <EmptyState title="İnceleme bekleyen puan yok." />}
        <div className="space-y-5">
          {report.scores.map(row => {
            const title = label(CRITERION_LABELS, row.criterion)
            return (
              <div key={row.criterion}>
                <h3 className="mb-2 font-bold">{title}</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[row.first, row.second].map((score, index) => score && (
                    <Score key={score.scoreId} score={score} round={index + 1} criterion={title} onChange={onChange} />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </Card>
      {report.suggestion && <Suggestion key={report.suggestion.id} suggestion={report.suggestion} onChange={onChange} />}
    </div>
  )
}
