import { cx } from './cx.js'

// <Card title="Başlık" actions={<Button />} interactive>…</Card>
// `interactive` lifts the card on hover, for cards that are links or open something.
export default function Card({ title, actions, interactive = false, className, children, ...props }) {
  return (
    <section
      className={cx(
        'rounded-card bg-surface p-5 shadow-card ring-1 ring-line sm:p-6',
        interactive && 'transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-lift',
        className,
      )}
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
