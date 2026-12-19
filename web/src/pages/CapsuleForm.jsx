import { useRef, useState } from 'react'
import { ArrowLeft, School, Send } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router'
import { apiFetch } from '../api.js'
import { useApi } from '../useApi.js'
import { formatDate } from '../components/student/time.js'
import {
  Alert, Button, Card, ConfirmDialog, EmptyState, ErrorState, Field, Input, Spinner, Textarea, controlClass,
} from '../components/ui/index.js'

// Creates a capsule, or edits the draft passed as `capsule`. `onSaved` runs after a draft is saved or published.
export default function CapsuleForm({ capsule, onSaved }) {
  const classes = useApi('/api/classes')

  if (classes.loading) {
    return (
      <div className="grid place-items-center py-20 text-brand-600">
        <Spinner />
      </div>
    )
  }
  if (!classes.data) return <ErrorState message={classes.error.message} onRetry={classes.reload} />
  if (classes.data.length === 0) {
    return (
      <EmptyState title="Henüz bir sınıfın yok" icon={School}>
        Kapsül oluşturmak için önce hesabına bir sınıf tanımlanması gerekiyor.
      </EmptyState>
    )
  }
  return <Form capsule={capsule} classes={classes.data} onSaved={onSaved} />
}

function Form({ capsule, classes, onSaved }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState(() => ({
    title: capsule?.title ?? '',
    classId: capsule?.classId ?? classes[0].id,
    question: capsule?.question ?? '',
    outcome: capsule?.outcome ?? '',
    keyConcepts: capsule?.keyConcepts.join(', ') ?? '',
    opensOn: capsule?.opensOn ?? '',
  }))
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState('')
  const [notice, setNotice] = useState(location.state?.notice ?? '')
  const [busy, setBusy] = useState(null) // 'draft' or 'publish'
  const [confirming, setConfirming] = useState(false)
  // Set once the draft exists, so trying again after a failed publish never creates a second one.
  const draftId = useRef(capsule?.id)

  const bind = (name) => ({
    value: values[name],
    onChange: (e) => {
      const { value } = e.target
      setValues((prev) => ({ ...prev, [name]: value }))
      setErrors((prev) => ({ ...prev, [name]: undefined }))
      setNotice('')
    },
  })

  function check(publishing) {
    const found = validate(values, publishing)
    setErrors(found)
    setFailure('')
    setNotice('')
    return Object.keys(found).length === 0
  }

  async function save(action) {
    setBusy(action)
    setFailure('')
    try {
      const body = JSON.stringify({
        ...values,
        classId: Number(values.classId),
        keyConcepts: splitConcepts(values.keyConcepts),
      })
      const saved = draftId.current
        ? await apiFetch(`/api/capsules/${draftId.current}`, { method: 'PATCH', body })
        : await apiFetch('/api/capsules', { method: 'POST', body })
      draftId.current = saved.id
      if (action === 'publish') await apiFetch(`/api/capsules/${saved.id}/publish`, { method: 'POST' })

      setConfirming(false)
      if (capsule) {
        setNotice('Taslak kaydedildi.')
        onSaved?.()
      } else {
        const state = action === 'draft' ? { notice: 'Taslak kaydedildi.' } : null
        navigate(`/kapsul/${saved.id}`, { replace: true, state })
      }
    } catch (err) {
      setConfirming(false)
      setFailure(err.message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <Link to="/" className="-mx-2 inline-flex min-h-11 items-center gap-1.5 rounded-control px-2 text-sm font-semibold text-ink-soft hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kapsüller
        </Link>
        <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{capsule ? 'Taslağı düzenle' : 'Yeni kapsül'}</h1>
        <p className="mt-2 text-ink-soft">
          Öğrenciler soruyu şimdi ve açılış gününde yanıtlar. İki yanıt arasındaki gelişimi birlikte görürsünüz.
        </p>
      </header>

      <Card>
        <form
          noValidate
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault()
            if (check(true)) setConfirming(true)
          }}
        >
          <Field label="Başlık" error={errors.title}>
            <Input maxLength={120} placeholder="İklim Değişikliği" {...bind('title')} />
          </Field>
          <Field label="Sınıf">
            <select className={controlClass} {...bind('classId')}>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.subject}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Soru" hint="Öğrenciler bu soruyu iki kez yanıtlar. Açık uçlu bir soru yaz." error={errors.question}>
            <Textarea maxLength={1000} placeholder="Küresel ısınma neden oluşur?" {...bind('question')} />
          </Field>
          <Field label="Beklenen kazanım" hint="Yanıtlar bu kazanıma göre değerlendirilir." error={errors.outcome}>
            <Textarea
              maxLength={500}
              className="min-h-20"
              placeholder="Sera etkisini neden-sonuç ilişkisiyle açıklayabilme"
              {...bind('outcome')}
            />
          </Field>
          <Field label="Anahtar kavramlar" hint="Virgülle ayır, en fazla 10 kavram." error={errors.keyConcepts}>
            <Input placeholder="karbondioksit, atmosfer, sera gazı" {...bind('keyConcepts')} />
          </Field>
          <Field label="Açılış tarihi" hint="Öğrenciler ikinci yanıtlarını bu günden sonra yazar." error={errors.opensOn}>
            <Input type="date" min={dayInTurkey(1)} {...bind('opensOn')} />
          </Field>

          {failure && <Alert tone="danger">{failure}</Alert>}
          {notice && <Alert tone="success">{notice}</Alert>}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              loading={busy === 'draft'}
              disabled={Boolean(busy)}
              onClick={() => check(false) && save('draft')}
            >
              Taslak kaydet
            </Button>
            <Button type="submit" icon={Send} disabled={Boolean(busy)}>
              Yayınla
            </Button>
          </div>
        </form>
      </Card>

      <ConfirmDialog
        open={confirming}
        title="Kapsülü yayınlayalım mı?"
        confirmLabel="Yayınla"
        loading={busy === 'publish'}
        onConfirm={() => save('publish')}
        onCancel={() => setConfirming(false)}
      >
        Öğrenciler kapsülü hemen görür ve ilk yanıtlarını yazabilir. Yayınladıktan sonra soru, kazanım, kavramlar ve
        tarih değiştirilemez.
        {values.opensOn && <> Açılış: {formatDate(`${values.opensOn}T00:00:00+03:00`)}.</>}
      </ConfirmDialog>
    </div>
  )
}

const splitConcepts = (text) => text.split(',').map((concept) => concept.trim()).filter(Boolean)

// Opening days follow the calendar in Turkey (UTC+3), like the server.
const dayInTurkey = (daysFromNow) =>
  new Date(Date.now() + (daysFromNow * 24 + 3) * 60 * 60 * 1000).toISOString().slice(0, 10)

// The same limits as the API, so that each message appears next to its field.
function validate(values, publishing) {
  const errors = {}
  if (!values.title.trim()) errors.title = 'Başlık yaz.'
  if (!values.question.trim()) errors.question = 'Soruyu yaz.'
  if (!values.outcome.trim()) errors.outcome = 'Beklenen kazanımı yaz.'
  const concepts = splitConcepts(values.keyConcepts)
  if (concepts.length > 10) errors.keyConcepts = 'En fazla 10 kavram yazabilirsin.'
  else if (concepts.some((concept) => concept.length > 60)) errors.keyConcepts = 'Her kavram en fazla 60 karakter olabilir.'
  if (!values.opensOn) errors.opensOn = 'Açılış tarihini seç.'
  else if (publishing && values.opensOn < dayInTurkey(1)) errors.opensOn = 'Yayınlamak için yarın veya daha sonrasını seç.'
  return errors
}
