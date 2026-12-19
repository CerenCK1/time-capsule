import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import CapsuleScene from '../brand/CapsuleScene.jsx'
import { cx } from '../ui/index.js'

const SCORE = { first: 25, second: 90 }

const rise = (delay) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] },
})

// The capsule, then the two answers it holds and what changed between them.
// Everything sits in its own row, so no text can cover the capsule at any width.
export default function HeroStage({ className }) {
  const still = useReducedMotion()

  return (
    <div className={cx('mx-auto w-full max-w-[560px] lg:mx-0', className)}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
        className="pointer-events-none mx-auto w-[min(21rem,88%)]"
      >
        {/* The scene is square with empty sky above and below the capsule. */}
        <CapsuleScene className="-my-[9%] w-full" />
      </motion.div>

      <div className="grid items-stretch gap-2 min-[480px]:grid-cols-[1fr_auto_1fr] min-[480px]:gap-3">
        <Answer tone="first" when="Eylül · ilk yanıt" delay={0.5}>
          “Depremler yerin altındaki hareketlerden olur.”
        </Answer>
        <motion.span
          {...rise(0.7)}
          aria-hidden="true"
          className="grid size-8 place-items-center self-center justify-self-center rounded-full bg-white/10 text-white/80 ring-1 ring-white/20"
        >
          <ArrowRight className="size-4 max-[479px]:rotate-90" />
        </motion.span>
        <Answer tone="second" when="Aralık · ikinci yanıt" delay={0.9}>
          “Fay hatlarında biriken gerilim aniden açığa çıkar.”
        </Answer>
      </div>

      <motion.div {...rise(1.1)} className="mt-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
        <p className="flex items-baseline justify-between gap-3 text-sm">
          <span className="font-semibold text-white/70">Neden-sonuç puanı</span>
          <span className="font-bold whitespace-nowrap">
            <span className="text-white/60">{SCORE.first}</span> → <span className="text-lg text-second-400">{SCORE.second}</span>
          </span>
        </p>
        <div aria-hidden="true" className="relative mt-2 h-2 overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ width: `${still ? SCORE.second : SCORE.first}%` }}
            animate={{ width: `${SCORE.second}%` }}
            transition={{ delay: 1.6, duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }}
            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-first-400 to-second-400"
          />
        </div>
      </motion.div>
    </div>
  )
}

function Answer({ tone, when, delay, children }) {
  const first = tone === 'first'
  return (
    <motion.figure
      {...rise(delay)}
      className={cx('min-w-0 rounded-2xl p-4 text-left ring-1', first ? 'bg-white/10 ring-white/15' : 'bg-second-500/15 ring-second-400/40')}
    >
      <figcaption className="flex items-center gap-2 text-xs font-bold text-white/70">
        <span className={cx('size-2 shrink-0 rounded-full', first ? 'bg-first-400' : 'bg-second-400')} />
        {when}
      </figcaption>
      <blockquote className="mt-1.5 text-sm leading-snug font-medium text-white">{children}</blockquote>
    </motion.figure>
  )
}
