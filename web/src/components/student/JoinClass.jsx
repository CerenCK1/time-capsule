import { useState } from 'react'
import { KeyRound } from 'lucide-react'
import { apiFetch } from '../../api.js'
import { Alert, Button, Field, Input, cx } from '../ui/index.js'

// Join a class with the teacher's code. Calls onJoined(class) after a successful join.
export default function JoinClass({ onJoined, compact = false, className }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [joined, setJoined] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setJoined(null)
    setBusy(true)
    try {
      const cls = await apiFetch('/api/classes/join', { method: 'POST', body: JSON.stringify({ code: code.trim() }) })
      setJoined(cls)
      setCode('')
      onJoined?.(cls)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className={cx('space-y-3', className)}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <Field label={compact ? undefined : 'Sınıf kodu'} error={error} className="flex-1">
          <Input
            id="join-code"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toLocaleUpperCase('tr-TR'))
              setError('')
            }}
            placeholder="Örneğin IKLIM9"
            aria-label={compact ? 'Sınıf kodu' : undefined}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={12}
            className="font-semibold tracking-[0.2em] uppercase placeholder:tracking-normal placeholder:normal-case"
          />
        </Field>
        <Button type="submit" icon={KeyRound} loading={busy} disabled={!code.trim()} className={compact ? '' : 'sm:mt-7'}>
          Sınıfa katıl
        </Button>
      </div>
      {joined && (
        <Alert tone="success">
          <strong>{joined.name}</strong> · {joined.subject} sınıfına katıldın.
        </Alert>
      )}
    </form>
  )
}
