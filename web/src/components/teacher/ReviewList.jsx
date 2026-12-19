import { ChevronRight, ClipboardCheck } from 'lucide-react'
import { Link } from 'react-router'
import { CRITERION_LABELS, label } from '../../labels.js'
import { useApi } from '../../useApi.js'
import { Badge, Card, ErrorState, Spinner } from '../ui/index.js'

// One row per report, not per score: a report often has several criteria waiting.
function groupByReport(scores) {
  const reports = new Map()
  for (const score of scores) {
    if (!reports.has(score.analysisId)) reports.set(score.analysisId, [])
    reports.get(score.analysisId).push(score)
  }
  return [...reports.values()]
}

export default function ReviewList() {
  const { data, loading, error, reload } = useApi('/api/reviews')
  if (loading) return <Spinner label="İncelemeler yükleniyor" />
  if (error) return <ErrorState message={error.message} onRetry={reload} />
  if (!data.length) {
    return (
      <Card className="flex items-center gap-3">
        <ClipboardCheck className="size-5 shrink-0 text-second-700" aria-hidden="true" />
        <p className="text-[15px] text-ink-soft">İnceleme bekleyen puan yok.</p>
      </Card>
    )
  }

  return (
    <Card title="Senin kararını bekliyor">
      <ul className="-my-2 divide-y divide-line">
        {groupByReport(data).map((scores) => {
          const [first] = scores
          return (
            <li key={first.analysisId}>
              <Link
                to={`/rapor/${first.analysisId}#puan-${first.scoreId}`}
                className="group -mx-2 flex items-center gap-3 rounded-control px-2 py-3 hover:bg-brand-50"
              >
                <div className="min-w-0 flex-1 space-y-1 [overflow-wrap:anywhere]">
                  <p className="font-bold">{first.student.name}</p>
                  <p className="text-sm text-ink-soft">{first.capsule.title}</p>
                  <Badge tone="warning">
                    {scores.length > 1 ? `${scores.length} puan` : label(CRITERION_LABELS, first.criterion)}
                  </Badge>
                </div>
                <ChevronRight className="size-5 shrink-0 text-brand-600 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
