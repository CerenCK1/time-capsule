import { useEffect } from 'react'
import { motion } from 'motion/react'
import { Unlock } from 'lucide-react'

const EASE = [0.2, 0.8, 0.2, 1]
const SPLIT_AT = 0.75
const DURATION_MS = 2600
const SPARKS = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2 + 0.3
  const reach = 120 + (i % 3) * 40
  return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, size: 4 + (i % 3) * 2, green: i % 2 === 0 }
})

// The moment a capsule opens: it shakes, the two halves split in a burst of light,
// then the page with the question shows. Plays once; any click or Escape skips it.
export default function CapsuleOpening({ title, onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, DURATION_MS)
    const onKey = (event) => event.key === 'Escape' && onDone()
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [onDone])

  return (
    <motion.div
      className="fixed inset-0 z-50 grid cursor-pointer place-items-center overflow-hidden bg-night/95 text-white backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45 } }}
      onClick={onDone}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(40rem_28rem_at_50%_45%,rgb(58_85_230/0.45),transparent_70%)]"
      />

      <div className="relative flex flex-col items-center px-6 text-center">
        <div className="relative grid h-56 w-72 place-items-center" aria-hidden="true">
          <motion.span
            className="absolute size-40 rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.95),rgb(60_194_134/0.6)_40%,transparent_70%)]"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 2.4, 3], opacity: [0, 1, 0] }}
            transition={{ delay: SPLIT_AT, duration: 1.1, times: [0, 0.35, 1], ease: 'easeOut' }}
          />
          {SPARKS.map((s, i) => (
            <motion.span
              key={i}
              className={`absolute rounded-full ${s.green ? 'bg-second-400' : 'bg-glow'}`}
              style={{ width: s.size, height: s.size }}
              initial={{ x: 0, y: 0, opacity: 0 }}
              animate={{ x: s.x, y: s.y, opacity: [0, 1, 0] }}
              transition={{ delay: SPLIT_AT + 0.05, duration: 0.9, ease: 'easeOut' }}
            />
          ))}

          <motion.svg
            viewBox="0 0 220 110"
            className="relative w-[min(16rem,60vw)] overflow-visible drop-shadow-[0_20px_40px_rgb(0_0_0/0.5)]"
            initial={{ scale: 0.6, opacity: 0, rotate: -14 }}
            animate={{ scale: 1, opacity: 1, rotate: [-14, -8, -20, -10, -16, -14] }}
            transition={{
              scale: { type: 'spring', stiffness: 260, damping: 18 },
              opacity: { duration: 0.25 },
              rotate: { delay: 0.25, duration: 0.5, ease: 'easeInOut' },
            }}
          >
            <defs>
              <linearGradient id="open-first" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#e4e5e8" />
                <stop offset="1" stopColor="#9a9ea8" />
              </linearGradient>
              <linearGradient id="open-second" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#3cc286" />
                <stop offset="1" stopColor="#0d6b44" />
              </linearGradient>
            </defs>
            <motion.g
              initial={{ x: 0, rotate: 0 }}
              animate={{ x: -46, y: 6, rotate: -14 }}
              transition={{ delay: SPLIT_AT, duration: 0.7, ease: EASE }}
              style={{ originX: '50%', originY: '50%' }}
            >
              <path d="M110 15 H55 a40 40 0 0 0 0 80 H110 Z" fill="url(#open-first)" />
              <path d="M40 30 a26 26 0 0 0 -8 18" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="5" strokeLinecap="round" />
            </motion.g>
            <motion.g
              initial={{ x: 0, rotate: 0 }}
              animate={{ x: 46, y: -6, rotate: 14 }}
              transition={{ delay: SPLIT_AT, duration: 0.7, ease: EASE }}
              style={{ originX: '50%', originY: '50%' }}
            >
              <path d="M110 15 H165 a40 40 0 0 1 0 80 H110 Z" fill="url(#open-second)" />
              <rect x="108" y="13" width="14" height="84" rx="3" fill="#cfd3da" />
              <rect x="108" y="13" width="14" height="84" rx="3" fill="none" stroke="#7c808b" strokeOpacity="0.5" />
              <circle cx="115" cy="28" r="2" fill="#7c808b" />
              <circle cx="115" cy="82" r="2" fill="#7c808b" />
            </motion.g>
          </motion.svg>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: SPLIT_AT + 0.35, duration: 0.5, ease: EASE }}
          role="status"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-coral-500 px-3.5 py-1.5 text-sm font-bold shadow-[0_8px_24px_-6px_rgb(255_106_69/0.7)]">
            <Unlock className="size-4" aria-hidden="true" />
            Kapsülün açıldı
          </span>
          <p className="mt-4 text-3xl font-extrabold sm:text-4xl">{title}</p>
          <p className="mt-2 text-white/65">Aynı soruyu yeniden yanıtlama zamanı.</p>
        </motion.div>
      </div>

      <button
        type="button"
        onClick={onDone}
        className="absolute right-4 bottom-6 min-h-11 rounded-control px-4 text-sm font-semibold text-white/60 hover:text-white"
      >
        Geç
      </button>
    </motion.div>
  )
}
