import { cx } from './cx.js'

// Styles shared by inputs, textareas and selects. Use them through <Input>, <Textarea> or
// on your own element: <select className={controlClass}>.
export const controlClass = cx(
  'block w-full rounded-control bg-surface px-3.5 py-2.5 text-base text-ink ring-1 ring-inset ring-line-strong',
  'placeholder:text-ink-faint transition-shadow duration-150',
  'hover:ring-ink-faint focus:outline-none focus:ring-2 focus:ring-brand-500',
  'disabled:bg-first-50 disabled:text-ink-faint',
  'aria-invalid:ring-2 aria-invalid:ring-danger-500',
)
