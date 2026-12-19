import { useId } from 'react'
import { motion, useReducedMotion } from 'motion/react'

// The brand illustration: a time capsule floating in a night sky. Every few seconds it opens,
// light spills out of the seam and the two halves close again. Gray half = first answer,
// green half = second answer. Pure SVG + motion, no image files.

const CYCLE = 7 // seconds for one open/close loop
const OPEN = { times: [0, 0.38, 0.5, 0.78, 0.9, 1] }

const STARS = [
  [34, 48, 1.6], [92, 300, 1.2], [140, 26, 1], [318, 40, 1.4], [372, 120, 1.1], [356, 330, 1.6],
  [40, 210, 1], [210, 368, 1.2], [270, 18, 1], [16, 360, 1.3], [388, 236, 1], [120, 120, 0.8],
]

const SPARKS = [
  [0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7],
]

export default function CapsuleScene({ className }) {
  const still = useReducedMotion()
  // Unique per copy: with shared ids, a copy inside a hidden block leaves the visible one without colour.
  const id = useId()
  const loop = (values, extra = {}) =>
    still ? undefined : { ...extra, duration: CYCLE, repeat: Infinity, ease: 'easeInOut', ...OPEN, values }

  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label="Açılan bir zaman kapsülü">
      <defs>
        <radialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7f95ff" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#3a55e6" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#3a55e6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-burst`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="30%" stopColor="#d6ffe9" stopOpacity="0.9" />
          <stop offset="65%" stopColor="#3cc286" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#3cc286" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-first`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eef0f4" />
          <stop offset="45%" stopColor="#a7acb7" />
          <stop offset="100%" stopColor="#555a66" />
        </linearGradient>
        <linearGradient id={`${id}-second`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a6f5cb" />
          <stop offset="45%" stopColor="#22b673" />
          <stop offset="100%" stopColor="#0a5c3a" />
        </linearGradient>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#c9ced8" />
          <stop offset="70%" stopColor="#7d8290" />
          <stop offset="100%" stopColor="#4a4f5c" />
        </linearGradient>
        <linearGradient id={`${id}-shadow`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000" stopOpacity="0" />
          <stop offset="50%" stopColor="#000" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>

      {STARS.map(([x, y, r], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          fill="#fff"
          className="animate-twinkle"
          style={{ animationDelay: `${(i * 0.37) % 3}s` }}
        />
      ))}

      <circle cx="200" cy="200" r="190" fill={`url(#${id}-halo)`} />

      {/* Orbit rings: the passing of time */}
      <motion.g
        style={{ originX: '200px', originY: '200px' }}
        animate={still ? undefined : { rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
      >
        <ellipse cx="200" cy="200" rx="178" ry="62" fill="none" stroke="#7f95ff" strokeOpacity="0.35" strokeDasharray="2 7" transform="rotate(-28 200 200)" />
        <circle cx="378" cy="200" r="4" fill="#ff6a45" transform="rotate(-28 200 200)" />
      </motion.g>
      <ellipse cx="200" cy="200" rx="150" ry="150" fill="none" stroke="#fff" strokeOpacity="0.06" />

      {/* Ground shadow */}
      <motion.ellipse
        cx="200" cy="338" rx="96" ry="9" fill={`url(#${id}-shadow)`}
        animate={still ? undefined : { rx: [96, 80, 96] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.g
        animate={still ? undefined : { y: [0, -12, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <g transform="rotate(-28 200 200)">
          {/* Light that escapes when the capsule opens */}
          <motion.ellipse
            cx="200" cy="200" rx="64" ry="128" fill={`url(#${id}-burst)`}
            initial={{ opacity: 0 }}
            animate={still ? { opacity: 0 } : { opacity: [0, 0, 1, 0.85, 0, 0] }}
            transition={loop()}
          />

          {SPARKS.map(([dx, dy], i) => (
            <motion.circle
              key={i}
              cx="200" cy="200" r={i % 2 ? 2.2 : 3}
              fill={i % 3 === 0 ? '#ff9b80' : '#c9ffe3'}
              initial={{ opacity: 0 }}
              animate={
                still
                  ? { opacity: 0 }
                  : {
                      opacity: [0, 0, 1, 0.8, 0, 0],
                      x: [0, 0, dx * 70, dx * 110, dx * 120, 0],
                      y: [0, 0, dy * 70, dy * 110, dy * 120, 0],
                    }
              }
              transition={loop()}
            />
          ))}

          {/* First answer half */}
          <motion.g animate={still ? undefined : { x: [0, 0, -26, -26, 0, 0] }} transition={loop()}>
            <path d="M200 145 H125 a55 55 0 0 0 0 110 H200 Z" fill={`url(#${id}-first)`} />
            <path d="M196 151 H126 a49 49 0 0 0 -44 30" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="5" strokeLinecap="round" />
            <Collar x={184} id={id} />
            <Dial cx={128} cy={200} />
          </motion.g>

          {/* Second answer half */}
          <motion.g animate={still ? undefined : { x: [0, 0, 26, 26, 0, 0] }} transition={loop()}>
            <path d="M200 145 H275 a55 55 0 0 1 0 110 H200 Z" fill={`url(#${id}-second)`} />
            <path d="M204 151 H274 a49 49 0 0 1 38 20" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="5" strokeLinecap="round" />
            <Collar x={200} id={id} />
            <path d="M262 172 v56 M276 176 v48" stroke="#063d26" strokeOpacity="0.25" strokeWidth="3" strokeLinecap="round" />
          </motion.g>
        </g>
      </motion.g>
    </svg>
  )
}

// Metal ring where the two halves meet, with three bolts.
function Collar({ x, id }) {
  return (
    <g>
      <rect x={x} y="139" width="16" height="122" rx="4" fill={`url(#${id}-metal)`} />
      <rect x={x} y="139" width="16" height="122" rx="4" fill="none" stroke="#2f333d" strokeOpacity="0.35" />
      {[160, 200, 240].map((y) => (
        <circle key={y} cx={x + 8} cy={y} r="2.6" fill="#5b606c" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.8" />
      ))}
    </g>
  )
}

// Small engraved clock on the first-answer half.
function Dial({ cx, cy }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="19" fill="#5d626d" fillOpacity="0.18" />
      <circle cx={cx} cy={cy} r="15" fill="none" stroke="#3d414b" strokeOpacity="0.55" strokeWidth="2.5" />
      {[0, 90, 180, 270].map((a) => (
        <rect key={a} x={cx - 1} y={cy - 13} width="2" height="4" fill="#3d414b" fillOpacity="0.55" transform={`rotate(${a} ${cx} ${cy})`} />
      ))}
      <path d={`M${cx} ${cy} V${cy - 9} M${cx} ${cy} L${cx + 6} ${cy + 3}`} stroke="#3d414b" strokeOpacity="0.7" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  )
}
