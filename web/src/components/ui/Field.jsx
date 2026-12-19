import { cloneElement, isValidElement, useId } from 'react'
import { controlClass } from './controlClass.js'
import { cx } from './cx.js'

export function Input({ className, ...props }) {
  return <input className={cx(controlClass, 'min-h-11', className)} {...props} />
}

export function Textarea({ className, ...props }) {
  return <textarea className={cx(controlClass, 'min-h-32 resize-y leading-relaxed', className)} {...props} />
}

// <Field label="E-posta" hint="…" error="…"><Input type="email" /></Field>
// Links the label, hint and error to the single child control for screen readers.
export default function Field({ label, hint, error, className, children }) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  const control = isValidElement(children)
    ? cloneElement(children, {
        id: children.props.id ?? id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
      })
    : children

  return (
    <div className={cx('space-y-1.5', className)}>
      {label && (
        <label htmlFor={isValidElement(children) ? (children.props.id ?? id) : undefined} className="block text-sm font-semibold text-ink">
          {label}
        </label>
      )}
      {control}
      {hint && !error && (
        <p id={hintId} className="text-sm text-ink-faint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm font-medium text-danger-600">
          {error}
        </p>
      )}
    </div>
  )
}
