import { useEffect } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { ArrowRight, Hourglass, CircleHelp, RefreshCcw, TrendingUp } from 'lucide-react'
import { RESULT_LABELS } from '../../labels.js'
import { cx } from '../ui/index.js'

// Result, average proficiency of both answers and the agent's feedback.
// A drop is worded gently: the aim is another look, not blame.
const STYLES = {
  gelisti: {
    icon: TrendingUp,
    title: RESULT_LABELS.gelisti,
    text: 'Düşüncende belirgin bir ilerleme var.',
    box: 'bg-second-50 ring-second-100',
    badge: 'bg-second-500 text-white',
  },
  degismedi: {
    icon: ArrowRight,
    title: RESULT_LABELS.degismedi,
    text: 'İki yanıtın benzer düzeyde. Aşağıda nelerin aynı kaldığını görebilirsin.',
    box: 'bg-brand-50 ring-brand-100',
    badge: 'bg-brand-600 text-white',
  },
  geriledi: {
    icon: RefreshCcw,
    title: 'Yeniden bakmakta fayda var',
    text: 'Bu konuyu ilk yanıtında daha ayrıntılı anlatmıştın. Hangi noktaların eksik kaldığını aşağıda görebilirsin.',
    box: 'bg-warn-50 ring-warn-100',
    badge: 'bg-warn-500 text-white',
  },
  inceleniyor: {
    icon: Hourglass,
    title: RESULT_LABELS.inceleniyor,
    text: 'Bazı puanları öğretmenin onaylayınca sonucu göreceksin.',
    box: 'bg-brand-50 ring-brand-100',
    badge: 'bg-brand-600 text-white',
  },
  degerlendirilemedi: {
    icon: CircleHelp,
    title: RESULT_LABELS.degerlendirilemedi,
    text: 'Yanıtlar ölçütlere göre puanlanamadı. Öğretmenin raporuna bakabilir.',
    box: 'bg-first-50 ring-first-100',
    badge: 'bg-first-500 text-white',
  },
}

export default function ResultHeader({ result, proficiency, feedback }) {
  const style = STYLES[result] ?? STYLES.degerlendirilemedi
  const Icon = style.icon

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cx('rounded-[1.75rem] p-6 ring-1 sm:p-8', style.box)}
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <span className={cx('grid size-14 shrink-0 place-items-center rounded-2xl shadow-card', style.badge)}>
            <Icon className="size-7" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-2xl font-extrabold sm:text-3xl">{style.title}</h2>
            <p className="mt-1 max-w-xl text-ink-soft">{style.text}</p>
          </div>
        </div>

        {proficiency && (
          <div className="flex shrink-0 items-center gap-3 self-start rounded-2xl bg-surface px-5 py-4 shadow-card md:self-auto">
            <Score label="İlk yanıt" value={proficiency.first} className="text-first-500" />
            <ArrowRight className="size-5 text-ink-faint" aria-hidden="true" />
            <Score label="İkinci yanıt" value={proficiency.second} className="text-second-500" />
          </div>
        )}
      </div>

      {feedback && (
        <figure className="mt-6 rounded-2xl bg-surface p-5 shadow-card">
          <figcaption className="text-sm font-bold text-brand-600">Agent'ın geri bildirimi</figcaption>
          <blockquote className="mt-2 text-[17px] leading-relaxed text-ink">{feedback}</blockquote>
        </figure>
      )}
    </motion.section>
  )
}

function Score({ label, value, className }) {
  const count = useMotionValue(0)
  const rounded = useTransform(count, (v) => Math.round(v))

  useEffect(() => {
    const controls = animate(count, value, { duration: 1.2, ease: [0.2, 0.8, 0.2, 1] })
    return () => controls.stop()
  }, [count, value])

  return (
    <div className="text-center">
      <p className="text-xs font-semibold text-ink-faint">{label}</p>
      <motion.p className={cx('text-4xl font-extrabold tabular-nums', className)} aria-label={`${label}: ${Math.round(value)}`}>
        {rounded}
      </motion.p>
    </div>
  )
}
