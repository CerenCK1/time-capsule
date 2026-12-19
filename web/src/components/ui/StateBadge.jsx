import { CAPSULE_STATUS_LABELS, STATE_LABELS, label } from '../../labels.js'
import Badge from './Badge.jsx'

// Student state (active, locked, …) or capsule status (draft, published) as a coloured badge.
const STYLE = {
  active: { tone: 'brand', dot: true },
  locked: { tone: 'neutral', dot: true },
  ready: { tone: 'accent', dot: true, pulse: true },
  analyzing: { tone: 'brand', dot: true, pulse: true },
  completed: { tone: 'success', dot: true },
  failed: { tone: 'danger', dot: true },
  missed: { tone: 'warning', dot: true },
  draft: { tone: 'neutral', dot: true },
  published: { tone: 'success', dot: true },
}

export default function StateBadge({ state, className }) {
  const style = STYLE[state] ?? { tone: 'neutral' }
  const text = label({ ...STATE_LABELS, ...CAPSULE_STATUS_LABELS }, state)
  return (
    <Badge {...style} className={className}>
      {text}
    </Badge>
  )
}
