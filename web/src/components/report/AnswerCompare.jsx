import { CRITERION_LABELS } from '../../labels.js'
import { formatDate } from '../student/time.js'
import { cx } from '../ui/index.js'
import { segments } from './highlight.js'

// The two answers side by side (stacked on phones), with the quotes the report relies on
// highlighted in place. Gray is always the first answer, green the second.
export default function AnswerCompare({ responses, scores = [], concepts = [] }) {
  const ranges = { first: [], second: [] }
  for (const s of scores) {
    for (const side of ['first', 'second']) {
      const q = s[side]?.quote
      if (q) ranges[side].push({ start: q.start, end: q.end, label: CRITERION_LABELS[s.criterion] ?? s.criterion })
    }
  }
  for (const c of concepts) {
    for (const side of ['first', 'second']) {
      const q = c[side]?.quote
      if (q) ranges[side].push({ start: q.start, end: q.end, label: `Kavram: ${c.name}` })
    }
  }
  const hasMarks = ranges.first.length + ranges.second.length > 0

  return (
    <section aria-labelledby="answers-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="answers-title" className="text-xl font-bold">
          İki yanıtın
        </h2>
        {hasMarks && <p className="text-sm text-ink-faint">Vurgulu yerler, raporun dayandığı cümlelerin.</p>}
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {responses.map((r) => (
          <Answer key={r.round} response={r} ranges={r.round === 1 ? ranges.first : ranges.second} />
        ))}
      </div>
    </section>
  )
}

function Answer({ response, ranges }) {
  const first = response.round === 1
  return (
    <article
      className={cx(
        'relative flex flex-col rounded-card bg-surface p-5 shadow-card ring-1 sm:p-6',
        first ? 'ring-first-100' : 'ring-second-100',
      )}
    >
      <span aria-hidden="true" className={cx('absolute inset-y-5 left-0 w-1 rounded-r-full', first ? 'bg-first-400' : 'bg-second-500')} />
      <header className="flex flex-wrap items-center justify-between gap-2">
        <p className={cx('font-bold', first ? 'text-first-700' : 'text-second-700')}>{first ? 'İlk yanıt' : 'İkinci yanıt'}</p>
        <p className="text-sm text-ink-faint">
          {formatDate(response.submittedAt)} · Eminlik %{response.confidence}
        </p>
      </header>
      <p className="mt-3 text-[17px] leading-relaxed whitespace-pre-line text-ink">
        {segments(response.text, ranges).map((seg, i) =>
          seg.labels ? (
            <mark
              key={i}
              title={seg.labels.join(', ')}
              className={cx(
                'rounded-[0.3em] px-0.5 text-ink underline decoration-2 underline-offset-4',
                first ? 'bg-first-100 decoration-first-400' : 'bg-second-50 decoration-second-400',
              )}
            >
              {seg.text}
            </mark>
          ) : (
            <span key={i}>{seg.text}</span>
          ),
        )}
      </p>
    </article>
  )
}
