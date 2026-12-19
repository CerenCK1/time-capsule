// A student's state in one capsule. Never stored: computed on every request.
// Returns null for a draft, which students must see as 404.
export function studentState({ capsule, first, second, analysis, demoOpen = false, now = new Date() }) {
  if (capsule.status !== 'published') return null;
  const open = demoOpen || now >= new Date(capsule.opens_at);
  if (second) {
    if (analysis?.status === 'completed') return 'completed';
    return analysis?.status === 'failed' ? 'failed' : 'analyzing';
  }
  if (first) return open ? 'ready' : 'locked';
  return open ? 'missed' : 'active';
}
