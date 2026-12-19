import { ChevronRight, ClipboardCheck } from 'lucide-react'
import { Link } from 'react-router'
import { CRITERION_LABELS, label } from '../../labels.js'
import { useApi } from '../../useApi.js'
import { Badge, Card, EmptyState, ErrorState, Spinner } from '../ui/index.js'

export default function ReviewList() {
  const { data, loading, error, reload } = useApi('/api/reviews')
  if (loading) return <Spinner label="İncelemeler yükleniyor" />
  if (error) return <ErrorState message={error.message} onRetry={reload} />
  if (!data.length) return <EmptyState icon={ClipboardCheck} title="İnceleme bekleyen puan yok." />

  return (
    <Card title="İnceleme bekleyen puanlar" actions={<Badge tone="warning">{data.length} ölçüt</Badge>}>
      <ul className="divide-y divide-line">
        {data.map(item => (
          <li key={item.scoreId}>
            <Link
              to={`/rapor/${item.analysisId}#puan-${item.scoreId}`}
              className="group -mx-2 flex items-center gap-3 rounded-control px-2 py-4 hover:bg-brand-50"
            >
              <div className="min-w-0 flex-1 space-y-1 [overflow-wrap:anywhere]">
                <p className="font-bold">{item.student.name} <span className="font-normal text-ink-soft">· {item.capsule.title}</span></p>
                <p className="text-sm text-ink-soft">{label(CRITERION_LABELS, item.criterion)} · {item.round}. yanıt</p>
                {item.quote && <blockquote className="line-clamp-2 text-sm text-ink-soft">“{item.quote}”</blockquote>}
              </div>
              <Badge tone="warning">{item.aiValue == null ? 'Puansız' : `${item.aiValue} / 100`}</Badge>
              <ChevronRight className="size-5 shrink-0 text-brand-600 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}
