// Date helpers for capsule cards. All dates come from the API as UTC ISO strings
// and are shown in the viewer's own time zone.

const DAY = 24 * 60 * 60 * 1000

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
}

// "27 gün", "5 saat", "birkaç dakika"
export function timeUntil(iso, now = Date.now()) {
  const ms = new Date(iso).getTime() - now
  if (ms <= 0) return null
  const days = Math.floor(ms / DAY)
  if (days >= 1) return `${days} gün`
  const hours = Math.floor(ms / (60 * 60 * 1000))
  if (hours >= 1) return `${hours} saat`
  return 'birkaç dakika'
}

// How far the capsule is between the first answer and its opening day, 0 to 1.
export function lockProgress(fromIso, toIso, now = Date.now()) {
  const from = new Date(fromIso).getTime()
  const to = new Date(toIso).getTime()
  if (!fromIso || to <= from) return 0
  return Math.min(1, Math.max(0, (now - from) / (to - from)))
}
