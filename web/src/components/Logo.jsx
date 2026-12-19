import { cx } from './ui/cx.js'

// The capsule mark: one pill, gray half for the first answer, green half for the second.
export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 40 40" className={cx('size-9', className)} aria-hidden="true">
      <g transform="rotate(-35 20 20)">
        <path d="M20 9 H13 a11 11 0 0 0 0 22 H20 Z" fill="var(--color-first-400)" />
        <path d="M20 9 H27 a11 11 0 0 1 0 22 H20 Z" fill="var(--color-second-500)" />
        <path d="M11 13.5 a7 7 0 0 0 -2.5 5" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="19.2" y="9" width="1.6" height="22" fill="var(--color-ink)" fillOpacity="0.18" />
      </g>
    </svg>
  )
}

// tone="light" for dark backgrounds.
export default function Logo({ tone = 'dark', className }) {
  const light = tone === 'light'
  return (
    <span className={cx('inline-flex items-center gap-2.5', className)}>
      <LogoMark className="shrink-0" />
      <span className={cx('text-lg font-extrabold tracking-tight whitespace-nowrap', light ? 'text-white' : 'text-ink')}>
        TimeCapsule <span className={light ? 'text-glow' : 'text-brand-600'}>AI</span>
      </span>
    </span>
  )
}
