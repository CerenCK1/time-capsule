import { cx } from './cx.js'

const TONES = {
  neutral: 'bg-first-100 text-first-700',
  brand: 'bg-brand-50 text-brand-700',
  success: 'bg-second-50 text-second-700',
  warning: 'bg-warn-50 text-warn-700',
  danger: 'bg-danger-50 text-danger-700',
  accent: 'bg-coral-50 text-coral-600',
}

const DOTS = {
  neutral: 'bg-first-400',
  brand: 'bg-brand-500',
  success: 'bg-second-500',
  warning: 'bg-warn-500',
  danger: 'bg-danger-500',
  accent: 'bg-coral-500',
}

// <Badge tone="neutral|brand|success|warning|danger|accent" dot pulse>
export default function Badge({ tone = 'neutral', dot = false, pulse = false, className, children }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] leading-none font-semibold whitespace-nowrap',
        TONES[tone],
        className,
      )}
    >
      {dot && (
        <span className="relative flex size-2" aria-hidden="true">
          {pulse && <span className={cx('absolute inset-0 animate-ping rounded-full opacity-60', DOTS[tone])} />}
          <span className={cx('relative size-2 rounded-full', DOTS[tone])} />
        </span>
      )}
      {children}
    </span>
  )
}
