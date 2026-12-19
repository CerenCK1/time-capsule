import { useState } from 'react'
import { Send, WandSparkles } from 'lucide-react'
import { apiFetch } from '../../api.js'
import { useAuth } from '../../auth.jsx'
import { useApi } from '../../useApi.js'
import { Alert, Button, ConfirmDialog, Field, Textarea } from '../ui/index.js'
import ConfidenceSlider from './ConfidenceSlider.jsx'
import { confidenceWord } from './confidence.js'

const MAX = 4000

// Draft text is kept in this browser so a reload does not lose a half-written answer.
const draftKey = (capsuleId, round) => `tc-draft-${capsuleId}-${round}`

function loadDraft(key) {
  try {
    return localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

function saveDraft(key, text) {
  try {
    if (text) localStorage.setItem(key, text)
    else localStorage.removeItem(key)
  } catch {
    // storage blocked: the draft only lives in memory
  }
}

// Answer form for the first (state "active") or second (state "ready") response.
// The server decides the round; `round` here only picks the wording and the draft slot.
export default function AnswerForm({ capsuleId, round, onSubmitted }) {
  const { me } = useAuth()
  // Only in demo mode, and only for capsules that have a ready-made answer.
  const { data: sample } = useApi(me.demo ? `/api/demo/sample/${capsuleId}` : null)
  const key = draftKey(capsuleId, round)
  const [text, setText] = useState(() => loadDraft(key))
  const [confidence, setConfidence] = useState(null)
  const [errors, setErrors] = useState({})
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [sendError, setSendError] = useState('')

  function change(value) {
    setText(value)
    saveDraft(key, value)
    if (errors.text) setErrors((e) => ({ ...e, text: undefined }))
  }

  function fillSample() {
    change(sample.text)
    setConfidence(sample.confidence)
    setErrors({})
  }

  function review(e) {
    e.preventDefault()
    const next = {}
    if (!text.trim()) next.text = 'Yanıtını yaz.'
    if (confidence === null) next.confidence = 'Göndermeden önce ne kadar emin olduğunu seç.'
    setErrors(next)
    if (Object.keys(next).length === 0) {
      setSendError('')
      setConfirming(true)
    }
  }

  async function send() {
    setBusy(true)
    setSendError('')
    try {
      const result = await apiFetch(`/api/capsules/${capsuleId}/responses`, {
        method: 'POST',
        body: JSON.stringify({ text: text.trim(), confidence }),
      })
      saveDraft(key, '')
      setConfirming(false)
      onSubmitted(result)
    } catch (err) {
      setSendError(err.message)
      setBusy(false)
    }
  }

  const length = text.length

  return (
    <form onSubmit={review} className="space-y-6" noValidate>
      {sample && (
        <div className="flex flex-col gap-3 rounded-control bg-brand-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-brand-900">
            <strong>Demo:</strong> Yazmak yerine hazır bir cevapla doldurabilirsin.
          </p>
          <Button variant="secondary" icon={WandSparkles} onClick={fillSample} className="shrink-0">
            Hazır cevapla doldur
          </Button>
        </div>
      )}
      <Field
        label={round === 2 ? 'İkinci yanıtın' : 'Yanıtın'}
        hint="Kendi cümlelerinle, bildiğin kadarıyla açıkla. Bilmediğin yeri de yazabilirsin."
        error={errors.text}
      >
        <Textarea
          id="answer"
          value={text}
          maxLength={MAX}
          onChange={(e) => change(e.target.value)}
          placeholder="Bence…"
          className="min-h-48 text-[17px]"
        />
      </Field>
      <p className={'-mt-4 text-right text-sm tabular-nums ' + (length > MAX * 0.9 ? 'text-warn-700' : 'text-ink-faint')}>
        {length.toLocaleString('tr-TR')} / {MAX.toLocaleString('tr-TR')}
      </p>

      <ConfidenceSlider
        value={confidence}
        onChange={(v) => {
          setConfidence(v)
          if (errors.confidence) setErrors((e) => ({ ...e, confidence: undefined }))
        }}
        error={errors.confidence}
      />

      <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-faint">Taslağın bu tarayıcıda saklanıyor.</p>
        <Button type="submit" size="lg" icon={Send}>
          {round === 2 ? 'İkinci yanıtı gönder' : 'Yanıtı gönder'}
        </Button>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Yanıtını gönderelim mi?"
        confirmLabel="Gönder"
        loading={busy}
        onConfirm={send}
        onCancel={() => setConfirming(false)}
      >
        <p>
          <strong className="text-ink">Gönderdikten sonra değiştiremezsin.</strong>{' '}
          {round === 2
            ? 'Ardından agent iki yanıtını karşılaştırmaya başlayacak.'
            : 'Kapsül kilitlenecek ve açılış gününe kadar yanıtını göremeyeceksin.'}
        </p>
        {confidence !== null && (
          <p className="mt-2 text-sm">
            Eminlik: {confidenceWord(confidence)} (%{confidence})
          </p>
        )}
        {sendError && (
          <Alert tone="danger" className="mt-3">
            {sendError}
          </Alert>
        )}
      </ConfirmDialog>
    </form>
  )
}
