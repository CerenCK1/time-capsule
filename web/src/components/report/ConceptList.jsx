import { motion } from 'motion/react'
import { ArrowRight, Lightbulb } from 'lucide-react'
import { CHANGE_LABELS, CONCEPT_STATUS_LABELS, label } from '../../labels.js'
import { Badge, cx } from '../ui/index.js'

const CHANGE_TONES = {
  yeni: 'brand',
  ilerledi: 'success',
  korundu: 'neutral',
  suruyor: 'warning',
  geriledi: 'warning',
  kayboldu: 'neutral',
}

const STATUS_STYLES = {
  dogru: 'bg-second-50 text-second-700 ring-second-100',
  kismi: 'bg-warn-50 text-warn-700 ring-warn-100',
  hatali: 'bg-danger-50 text-danger-700 ring-danger-100',
}

// Concepts with how they changed between the answers. Misconceptions that appear in
// both answers get their own card at the top, because they are what to work on next.
export default function ConceptList({ concepts }) {
  if (!concepts.length) return null
  const persistent = concepts.filter((c) => c.change === 'suruyor')
  const others = concepts.filter((c) => c.change !== 'suruyor')

  return (
    <section aria-labelledby="concepts-title" className="space-y-4">
      <div>
        <h2 id="concepts-title" className="text-xl font-bold">Kavramlar</h2>
        <p className="mt-1 text-sm text-ink-soft">Yanıtlarında geçen kavramlar ve nasıl değiştikleri.</p>
      </div>

      {persistent.length > 0 && (
        <div className="rounded-card border border-warn-100 bg-warn-50 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-warn-500 text-white">
              <Lightbulb className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="font-bold text-warn-700">Tekrar bakmaya değer</h3>
              <p className="text-sm text-ink-soft">Bu kavramlar iki yanıtında da hatalı görünüyor.</p>
            </div>
          </div>
          <ul className="mt-4 space-y-3">
            {persistent.map((c) => (
              <li key={c.name} className="rounded-control bg-surface p-4">
                <p className="font-semibold">{c.name}</p>
                <Quotes concept={c} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {others.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {others.map((c, i) => (
            <motion.li
              key={c.name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
              className="min-w-0 rounded-card border border-line bg-surface p-4 shadow-card [overflow-wrap:anywhere]"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold">{c.name}</p>
                <Badge tone={CHANGE_TONES[c.change] ?? 'neutral'}>{label(CHANGE_LABELS, c.change)}</Badge>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <Status occurrence={c.first} round="İlk" />
                <ArrowRight className="size-4 text-ink-faint" aria-hidden="true" />
                <Status occurrence={c.second} round="İkinci" />
              </div>
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Status({ occurrence, round }) {
  if (!occurrence) {
    return (
      <span className="rounded-full px-2.5 py-0.5 text-ink-faint ring-1 ring-line">
        <span className="sr-only">{round} yanıtta </span>Yok
      </span>
    )
  }
  return (
    <span className={cx('rounded-full px-2.5 py-0.5 font-semibold ring-1', STATUS_STYLES[occurrence.status])}>
      <span className="sr-only">{round} yanıtta </span>
      {label(CONCEPT_STATUS_LABELS, occurrence.status)}
    </span>
  )
}

function Quotes({ concept }) {
  const quotes = [
    ['İlk yanıt', concept.first?.quote],
    ['İkinci yanıt', concept.second?.quote],
  ].filter(([, q]) => q)
  if (!quotes.length) return null
  return (
    <dl className="mt-2 space-y-1 text-sm">
      {quotes.map(([name, q]) => (
        <div key={name} className="flex flex-wrap gap-x-2">
          <dt className="text-ink-faint">{name}:</dt>
          <dd className="text-ink-soft">“{q.text}”</dd>
        </div>
      ))}
    </dl>
  )
}
