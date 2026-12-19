import { AnimatePresence, motion } from 'motion/react'
import { Check, Sparkles, X } from 'lucide-react'
import { Spinner, cx } from '../ui/index.js'

// The agent's tool calls as a live timeline. New steps slide in while the analysis runs.
// `live` adds the working header; without it the list is a plain record of what happened.
export default function AgentSteps({ steps, live = false, className }) {
  const done = steps.filter((s) => s.status === 'ok').length

  return (
    <section
      className={cx('relative overflow-hidden rounded-[1.75rem] bg-night p-6 text-white shadow-lift sm:p-8', className)}
      aria-live={live ? 'polite' : undefined}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-0 bg-[radial-gradient(36rem_20rem_at_100%_0%,rgb(58_85_230/0.45),transparent_70%)]"
      />
      <div className="relative">
        {live && (
          <header className="mb-6 flex items-center gap-4">
            <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-gradient shadow-glow">
              <Sparkles className="size-6" aria-hidden="true" />
              <span className="absolute inset-0 animate-ping rounded-2xl bg-brand-500/40" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-xl font-bold">Agent iki yanıtını karşılaştırıyor</h2>
              <p className="text-sm text-white/60">
                {steps.length === 0 ? 'Sırada, birazdan başlayacak…' : `${done} adım tamamlandı. Sayfadan ayrılabilirsin, analiz sürecek.`}
              </p>
            </div>
          </header>
        )}

        <ol className="relative space-y-1">
          <AnimatePresence initial={false}>
            {steps.map((s, i) => (
              <motion.li
                key={s.seq}
                layout
                initial={{ opacity: 0, x: -16, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
                className="relative flex items-start gap-3 pb-3"
              >
                {i < steps.length - 1 && (
                  <span aria-hidden="true" className="absolute top-8 bottom-0 left-[15px] w-px bg-white/15" />
                )}
                <StepIcon status={s.status} />
                <p
                  className={cx(
                    'pt-1 text-[15px]',
                    s.status === 'running' ? 'font-semibold text-white' : s.status === 'error' ? 'text-danger-100' : 'text-white/75',
                  )}
                >
                  {s.label}
                  {s.status === 'running' && <span className="sr-only"> (sürüyor)</span>}
                  {s.status === 'error' && <span className="sr-only"> (hata)</span>}
                </p>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      </div>
    </section>
  )
}

function StepIcon({ status }) {
  if (status === 'running') {
    return (
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-500/25 text-glow ring-1 ring-brand-500/60">
        <Spinner label="Sürüyor" />
      </span>
    )
  }
  if (status === 'error') {
    return (
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-danger-500/25 text-danger-100 ring-1 ring-danger-500/60">
        <X className="size-4" aria-hidden="true" />
      </span>
    )
  }
  return (
    <motion.span
      initial={{ scale: 0.6 }}
      animate={{ scale: 1 }}
      className="grid size-8 shrink-0 place-items-center rounded-full bg-second-500/25 text-second-400 ring-1 ring-second-500/50"
    >
      <Check className="size-4" aria-hidden="true" />
    </motion.span>
  )
}
