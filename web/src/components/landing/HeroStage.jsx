import { motion, useReducedMotion } from 'motion/react'
import CapsuleScene from '../brand/CapsuleScene.jsx'
import { cx } from '../ui/index.js'

// The capsule with the two answers it holds floating around it.
const CHIPS = [
  {
    when: 'Eylül · ilk yanıt',
    text: '“Depremler yerin altındaki hareketlerden olur.”',
    tone: 'first',
    pos: 'left-0 top-0 -rotate-2 sm:top-[8%] sm:-rotate-3',
    delay: 0.6,
  },
  {
    when: 'Aralık · ikinci yanıt',
    text: '“Fay hatlarında biriken gerilim aniden açığa çıkar.”',
    tone: 'second',
    pos: 'right-0 bottom-0 rotate-2 sm:bottom-[12%]',
    delay: 0.9,
  },
]

export default function HeroStage({ className }) {
  const still = useReducedMotion()

  return (
    <div className={cx('relative mx-auto aspect-[4/5] w-full sm:aspect-square max-w-[520px]', className)}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
        className="absolute inset-x-0 inset-y-[10%] sm:inset-[6%]"
      >
        <CapsuleScene className="size-full" />
      </motion.div>

      {CHIPS.map((c, i) => (
        <motion.figure
          key={c.when}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: c.delay, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          className={cx('absolute w-[72%] max-w-[270px] sm:w-[62%]', c.pos)}
        >
          <motion.div
            animate={still ? undefined : { y: [0, i ? 8 : -8, 0] }}
            transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }}
            className={cx(
              'rounded-2xl p-3.5 text-left shadow-dialog ring-1 backdrop-blur-md sm:p-4',
              c.tone === 'first' ? 'bg-white/10 ring-white/20' : 'bg-second-500/15 ring-second-400/40',
            )}
          >
            <figcaption className="flex items-center gap-2 text-xs font-bold text-white/70">
              <span className={cx('size-2 rounded-full', c.tone === 'first' ? 'bg-first-400' : 'bg-second-400')} />
              {c.when}
            </figcaption>
            <blockquote className="mt-1.5 text-[13px] leading-snug font-medium text-white sm:text-sm">{c.text}</blockquote>
          </motion.div>
        </motion.figure>
      ))}

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.3, type: 'spring', stiffness: 260, damping: 18 }}
        className="absolute bottom-[21%] left-0 rounded-full sm:top-[52%] sm:bottom-auto sm:left-[2%] bg-coral-500 px-3 py-1.5 text-xs font-bold text-white shadow-[0_8px_24px_-6px_rgb(255_106_69/0.7)] sm:text-sm"
      >
        Neden-sonuç 25 → 90
      </motion.div>
    </div>
  )
}
