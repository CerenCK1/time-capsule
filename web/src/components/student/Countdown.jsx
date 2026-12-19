import { useEffect, useState } from 'react'
import { cx } from '../ui/index.js'

// Live countdown to `to` (ISO date): days, hours, minutes, seconds. Calls onDone once at zero.
export default function Countdown({ to, onDone, className }) {
  const target = new Date(to).getTime()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= target) {
        clearInterval(timer)
        onDone?.()
      }
    }, 1000)
    return () => clearInterval(timer)
  }, [target, onDone])

  const left = Math.max(0, target - now)
  const parts = [
    [Math.floor(left / 86400000), 'gün'],
    [Math.floor(left / 3600000) % 24, 'saat'],
    [Math.floor(left / 60000) % 60, 'dakika'],
    [Math.floor(left / 1000) % 60, 'saniye'],
  ]

  return (
    <div className={cx('grid grid-cols-4 gap-2 sm:gap-3', className)} role="timer" aria-live="off">
      {parts.map(([value, unit]) => (
        <div key={unit} className="rounded-2xl bg-white/10 px-2 py-3 text-center ring-1 ring-white/15 backdrop-blur-sm sm:py-4">
          <p className="text-3xl font-extrabold tabular-nums sm:text-5xl">{String(value).padStart(2, '0')}</p>
          <p className="mt-1 text-xs font-semibold text-white/60 sm:text-sm">{unit}</p>
        </div>
      ))}
    </div>
  )
}
