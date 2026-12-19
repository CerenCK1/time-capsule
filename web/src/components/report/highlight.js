// Splits `text` into plain and highlighted segments from quote ranges.
// ranges: [{ start, end, label }]. Overlapping ranges are merged and keep all their labels.
export function segments(text, ranges) {
  const valid = ranges
    .filter((r) => r && Number.isInteger(r.start) && Number.isInteger(r.end) && r.start < r.end && r.end <= text.length)
    .sort((a, b) => a.start - b.start)

  const merged = []
  for (const r of valid) {
    const last = merged[merged.length - 1]
    if (last && r.start <= last.end) {
      last.end = Math.max(last.end, r.end)
      if (!last.labels.includes(r.label)) last.labels.push(r.label)
    } else {
      merged.push({ start: r.start, end: r.end, labels: [r.label] })
    }
  }

  const out = []
  let at = 0
  for (const m of merged) {
    if (m.start > at) out.push({ text: text.slice(at, m.start) })
    out.push({ text: text.slice(m.start, m.end), labels: m.labels })
    at = m.end
  }
  if (at < text.length) out.push({ text: text.slice(at) })
  return out
}
