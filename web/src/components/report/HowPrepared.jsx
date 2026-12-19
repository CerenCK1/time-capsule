import { Check, ChevronDown, Workflow, X } from 'lucide-react'
import { cx } from '../ui/index.js'

// Collapsible record of the agent's steps. Teachers also see which tool each step called.
export default function HowPrepared({ steps }) {
  if (!steps.length) return null

  return (
    <details className="group rounded-card border border-line bg-surface shadow-card [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-card p-5 sm:px-7">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <Workflow className="size-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">Bu rapor nasıl hazırlandı?</span>
          <span className="block text-sm text-ink-soft">Agent {steps.length} adımda iki yanıtını karşılaştırdı.</span>
        </span>
        <ChevronDown className="size-5 shrink-0 text-ink-faint transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>

      <ol className="space-y-3 border-t border-line px-5 py-5 sm:px-7">
        {steps.map((s) => (
          <li key={s.seq} className="flex items-start gap-3">
            <span
              className={cx(
                'grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold',
                s.status === 'error' ? 'bg-danger-50 text-danger-700' : 'bg-second-50 text-second-700',
              )}
            >
              {s.status === 'error' ? <X className="size-3.5" aria-label="Hata" /> : <Check className="size-3.5" aria-label="Tamam" />}
            </span>
            <div className="min-w-0 pt-0.5 [overflow-wrap:anywhere]">
              <p className="text-[15px]">{s.label}</p>
              {s.tool && <code className="mt-0.5 block text-xs text-ink-faint">{s.tool}</code>}
            </div>
          </li>
        ))}
      </ol>
    </details>
  )
}
