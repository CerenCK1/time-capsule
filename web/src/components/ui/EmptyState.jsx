import { Inbox } from 'lucide-react'
import { cx } from './cx.js'

// <EmptyState title="Henüz kapsül yok" icon={Icon} action={<Button />}>Ne yapacağını anlatan metin</EmptyState>
export default function EmptyState({ title, icon: Icon = Inbox, action, className, children }) {
  return (
    <div
      className={cx(
        'flex flex-col items-center rounded-card border-2 border-dashed border-line-strong px-6 py-12 text-center',
        className,
      )}
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
        <Icon className="size-7" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-bold">{title}</h2>
      {children && <div className="mt-1.5 max-w-sm text-ink-soft">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
