import { cx } from './cx.js'

// <Card title="Başlık" actions={<Button />}>…</Card>
export default function Card({ title, actions, className, children, ...props }) {
  return (
    <section
      className={cx('rounded-card bg-surface p-5 shadow-card ring-1 ring-line sm:p-6', className)}
      {...props}
    >
      {(title || actions) && (
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-lg font-bold">{title}</h2>}
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  )
}
