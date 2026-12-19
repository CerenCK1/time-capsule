import { motion, useReducedMotion } from 'motion/react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Hourglass, MinusCircle } from 'lucide-react'
import { CRITERION_LABELS, label } from '../../labels.js'
import { cx } from '../ui/index.js'

const SIDES = [
  { key: 'first', name: 'İlk yanıt', bar: 'bg-first-400', dot: 'bg-first-400' },
  { key: 'second', name: 'İkinci yanıt', bar: 'bg-second-500', dot: 'bg-second-500' },
]

// Two bars per criterion: first answer gray, second answer green, each with its value.
// A score under teacher review or left unscored shows a note instead of a bar, never a zero.
export default function CriteriaChart({ scores }) {
  if (!scores.length) return null

  return (
    <section aria-labelledby="criteria-title" className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="criteria-title" className="text-xl font-bold">Ölçütlere göre puanlar</h2>
          <p className="mt-1 text-sm text-ink-soft">Her ölçüt 100 üzerinden puanlandı.</p>
        </div>
        <ul className="flex gap-4 text-sm font-semibold text-ink-soft" aria-label="Renkler">
          {SIDES.map((s) => (
            <li key={s.key} className="flex items-center gap-2">
              <span className={cx('size-3 rounded-full', s.dot)} aria-hidden="true" />
              {s.name}
            </li>
          ))}
        </ul>
      </div>

      <ul className="mt-6 space-y-6">
        {scores.map((row, i) => (
          <Criterion key={row.criterion} row={row} index={i} />
        ))}
      </ul>
    </section>
  )
}

function Criterion({ row, index }) {
  const name = label(CRITERION_LABELS, row.criterion)
  const both = row.first?.state === 'visible' && row.second?.state === 'visible'

  return (
    <li>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="font-semibold">{name}</h3>
        {both && <Delta from={row.first.value} to={row.second.value} />}
      </div>
      <div className="space-y-2">
        {SIDES.map((s, j) => (
          <Bar key={s.key} side={s} score={row[s.key]} delay={index * 0.08 + j * 0.05} />
        ))}
      </div>
    </li>
  )
}

function Bar({ side, score, delay }) {
  const reduce = useReducedMotion()

  return (
    <div className="grid grid-cols-[5.5rem_1fr] items-center gap-3 sm:grid-cols-[6.5rem_1fr]">
      <span className="text-sm text-ink-soft">{side.name}</span>
      {score?.state === 'visible' ? (
        <div className="flex items-center gap-3">
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-first-50">
            <motion.div
              className={cx('h-full rounded-full', side.bar)}
              initial={reduce ? false : { width: 0 }}
              whileInView={{ width: `${score.value}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay, ease: [0.2, 0.8, 0.2, 1] }}
              style={reduce ? { width: `${score.value}%` } : undefined}
            />
          </div>
          <span className="w-9 text-right font-bold tabular-nums">{score.value}</span>
        </div>
      ) : (
        <Note score={score} />
      )}
    </div>
  )
}

function Note({ score }) {
  if (score?.state === 'in_review') {
    return (
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-warn-50 px-3 py-1 text-sm font-semibold text-warn-700">
        <Hourglass className="size-3.5" aria-hidden="true" />
        Öğretmen inceliyor
      </span>
    )
  }
  return (
    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-first-50 px-3 py-1 text-sm font-semibold text-first-700">
      <MinusCircle className="size-3.5" aria-hidden="true" />
      Değerlendirilmedi
    </span>
  )
}

function Delta({ from, to }) {
  const diff = to - from
  const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : ArrowRight
  const tone = diff > 0 ? 'bg-second-50 text-second-700' : diff < 0 ? 'bg-warn-50 text-warn-700' : 'bg-first-50 text-first-700'
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-bold tabular-nums', tone)}>
      <Icon className="size-4" aria-hidden="true" />
      {diff > 0 ? `+${diff}` : diff}
      <span className="sr-only"> puan</span>
    </span>
  )
}
