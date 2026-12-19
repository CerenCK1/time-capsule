import { ArrowRight, CalendarClock, CalendarX2, FileText, Lock, PenLine, RotateCw, Sparkles, Unlock } from 'lucide-react'
import { Link } from 'react-router'
import { Button, StateBadge, cx } from '../ui/index.js'
import { formatDate, lockProgress, timeUntil } from './time.js'

// One capsule in the student's list: title, class, state, opening date or time left,
// and a single action that matches the state.
const ACTIONS = {
  active: { label: 'İlk yanıtını yaz', icon: PenLine, variant: 'primary', to: (c) => `/kapsul/${c.id}` },
  ready: { label: 'İkinci yanıtını yaz', icon: Unlock, variant: 'primary', to: (c) => `/kapsul/${c.id}` },
  locked: { label: 'Kapsülü gör', icon: Lock, variant: 'secondary', to: (c) => `/kapsul/${c.id}` },
  analyzing: { label: 'Analizi izle', icon: Sparkles, variant: 'secondary', to: (c) => `/rapor/${c.analysisId}` },
  completed: { label: 'Raporu aç', icon: FileText, variant: 'secondary', to: (c) => `/rapor/${c.analysisId}` },
  failed: { label: 'Yeniden dene', icon: RotateCw, variant: 'secondary', to: (c) => `/rapor/${c.analysisId}` },
  missed: { label: 'Ayrıntı', icon: ArrowRight, variant: 'secondary', to: (c) => `/kapsul/${c.id}` },
}

// Icon tile colour, so the state is clear before reading.
const TILE = {
  active: 'bg-brand-50 text-brand-700',
  ready: 'bg-coral-50 text-coral-600',
  locked: 'bg-first-100 text-first-700',
  analyzing: 'bg-brand-50 text-brand-700',
  completed: 'bg-second-50 text-second-700',
  failed: 'bg-danger-50 text-danger-700',
  missed: 'bg-warn-50 text-warn-700',
}

export default function CapsuleCard({ capsule, className }) {
  const action = ACTIONS[capsule.state] ?? ACTIONS.missed
  const Icon = capsule.state === 'missed' ? CalendarX2 : action.icon

  return (
    <article
      className={cx(
        'group relative flex flex-col overflow-hidden rounded-card bg-surface p-5 shadow-card ring-1 ring-line',
        'transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-lift',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span aria-hidden="true" className={cx('grid size-11 shrink-0 place-items-center rounded-xl', TILE[capsule.state])}>
          <Icon className="size-5" />
        </span>
        <StateBadge state={capsule.state} />
      </div>
      <p className="mt-4 text-sm font-semibold text-ink-faint">
        {capsule.subject} · {capsule.className}
      </p>
      <h3 className="mt-1 text-xl font-bold">
        <Link to={action.to(capsule)} className="after:absolute after:inset-0 focus-visible:outline-none">
          {capsule.title}
        </Link>
      </h3>

      <div className="mt-3 flex-1 text-[15px] text-ink-soft">
        <When capsule={capsule} />
      </div>

      <div className="relative mt-5">
        <Button as={Link} to={action.to(capsule)} variant={action.variant} icon={action.icon} className="w-full">
          {action.label}
        </Button>
      </div>
    </article>
  )
}

function When({ capsule }) {
  const { state, opensAt, firstSubmittedAt } = capsule
  const left = timeUntil(opensAt)

  if (state === 'locked') {
    const progress = lockProgress(firstSubmittedAt, opensAt)
    return (
      <div>
        <p className="flex items-center gap-1.5">
          <CalendarClock className="size-4 shrink-0" aria-hidden="true" />
          {left ? (
            <span>
              Açılışa <strong className="text-ink">{left}</strong> · {formatDate(opensAt)}
            </span>
          ) : (
            <span>{formatDate(opensAt)} tarihinde açılıyor</span>
          )}
        </p>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-first-100"
          role="progressbar"
          aria-label="Açılışa kalan süre"
          aria-valuenow={Math.round(progress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-first-400 to-second-400 transition-[width] duration-700"
            style={{ width: `${Math.max(4, progress * 100)}%` }}
          />
        </div>
      </div>
    )
  }
  if (state === 'active') {
    return left ? (
      <p>
        İlk yanıtın için <strong className="text-ink">{left}</strong> var. Kapsül {formatDate(opensAt)} tarihinde açılacak.
      </p>
    ) : (
      <p>İlk yanıtını bekliyor.</p>
    )
  }
  if (state === 'ready') return <p>Kapsül açıldı. İlk yanıtını görmeden aynı soruyu yeniden yanıtla.</p>
  if (state === 'analyzing') return <p>Agent iki yanıtını karşılaştırıyor. Adımları canlı izleyebilirsin.</p>
  if (state === 'completed') return <p>Gelişim raporun hazır.</p>
  if (state === 'failed') return <p>Analiz tamamlanamadı. Yanıtların kayıtlı, yeniden deneyebilirsin.</p>
  if (state === 'missed') return <p>İlk yanıt açılış gününden önce verilmediği için bu kapsül karşılaştırılamıyor.</p>
  return null
}
