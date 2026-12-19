import { RotateCw, WifiOff } from 'lucide-react'
import Button from './Button.jsx'
import { cx } from './cx.js'

// <ErrorState message={error.message} onRetry={reload} />
export default function ErrorState({ title = 'Bir şeyler ters gitti', message, onRetry, className }) {
  return (
    <div role="alert" className={cx('flex flex-col items-center px-6 py-12 text-center', className)}>
      <span className="grid size-14 place-items-center rounded-2xl bg-danger-50 text-danger-500">
        <WifiOff className="size-7" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-bold">{title}</h2>
      {message && <p className="mt-1.5 max-w-sm text-ink-soft">{message}</p>}
      {onRetry && (
        <Button variant="secondary" icon={RotateCw} onClick={onRetry} className="mt-5">
          Tekrar dene
        </Button>
      )}
    </div>
  )
}
