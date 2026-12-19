import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { cx } from './cx.js'

const TONES = {
  info: { box: 'bg-brand-50 text-brand-900 ring-brand-100', icon: Info, iconColor: 'text-brand-500' },
  success: { box: 'bg-second-50 text-second-700 ring-second-100', icon: CheckCircle2, iconColor: 'text-second-500' },
  warning: { box: 'bg-warn-50 text-warn-700 ring-warn-100', icon: AlertTriangle, iconColor: 'text-warn-500' },
  danger: { box: 'bg-danger-50 text-danger-700 ring-danger-100', icon: XCircle, iconColor: 'text-danger-500' },
}

// <Alert tone="info|success|warning|danger" title="…" action={<Button />}>Metin</Alert>
export default function Alert({ tone = 'info', title, action, className, children }) {
  const { box, icon: Icon, iconColor } = TONES[tone] ?? TONES.info
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cx('flex gap-3 rounded-control p-4 text-[15px] ring-1 ring-inset', box, className)}
    >
      <Icon className={cx('mt-0.5 size-5 shrink-0', iconColor)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className={cx(title && 'mt-0.5', 'opacity-90')}>{children}</div>}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  )
}
