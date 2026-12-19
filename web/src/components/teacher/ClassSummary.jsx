import { CRITERION_LABELS, SUGGESTION_KIND_LABELS, label } from '../../labels.js'
import { useApi } from '../../useApi.js'
import { Badge, Card, EmptyState, ErrorState, Spinner } from '../ui/index.js'

const average = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 })

function Average({ value, second = false }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-16 shrink-0 text-ink-soft">{second ? '2. yanıt' : '1. yanıt'}</span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-first-100" aria-hidden>
        {value != null && (
          <div className={second ? 'h-full bg-second-500' : 'h-full bg-first-500'} style={{ width: `${value}%` }} />
        )}
      </div>
      <strong className="w-12 text-right tabular-nums">{value == null ? '—' : average.format(value)}</strong>
    </div>
  )
}

export default function ClassSummary({ capsuleId }) {
  const { data, loading, error, reload } = useApi(`/api/capsules/${capsuleId}/summary`)
  if (loading) return <Spinner label="Sınıf özeti yükleniyor" />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  return (
    <Card title="Sınıf özeti" className="space-y-6 [overflow-wrap:anywhere]">
      <dl className="grid grid-cols-3 gap-2 rounded-control bg-brand-50 p-3 text-center sm:p-5">
        {[
          ['Katılım', `%${data.participation}`],
          ['Öğrenci', data.studentCount],
          ['Tamamlanan rapor', data.completedCount],
        ].map(([name, value]) => (
          <div key={name} className="flex flex-col-reverse justify-end gap-1">
            <dt className="text-sm text-brand-900">{name}</dt>
            <dd className="text-2xl font-bold text-brand-700 tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {!data.completedCount ? (
        <EmptyState title="Henüz tamamlanan rapor yok.">Analizler tamamlandığında sınıfın gelişimi burada görünecek.</EmptyState>
      ) : (
        <>
          <section className="space-y-3">
            <h3 className="font-bold">Ölçüt ortalamaları</h3>
            {!data.criteria.length && <p className="text-sm text-ink-soft">Henüz görünür puan yok.</p>}
            <div className="grid gap-5 md:grid-cols-2">
              {data.criteria.map(item => (
                <div key={item.criterion} className="space-y-2">
                  <h4 className="font-semibold">{label(CRITERION_LABELS, item.criterion)}</h4>
                  <Average value={item.first} />
                  <Average value={item.second} second />
                  {item.struggling > 0 && <p className="text-sm text-warn-700">{item.struggling} öğrenci ikinci yanıtta 50 puanın altında.</p>}
                </div>
              ))}
            </div>
          </section>
          <section className="space-y-3">
            <h3 className="font-bold">İki yanıtta da süren yanlışlar</h3>
            {!data.misconceptions.length && <p className="text-sm text-ink-soft">Süren bir yanlış bulunmadı.</p>}
            {data.misconceptions.map(item => (
              <div key={item.name} className="space-y-2 rounded-control bg-warn-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-bold">{item.name}</h4>
                  <Badge tone="warning">{item.students} öğrenci</Badge>
                </div>
                {item.text && <p>{item.text}</p>}
                {item.quotes.length > 0 && (
                  <details className="text-sm text-ink-soft">
                    <summary className="cursor-pointer font-semibold">Adsız alıntılar ({item.quotes.length})</summary>
                    {item.quotes.map(quote => <blockquote key={quote} className="mt-2 border-l-2 border-warn-500 pl-3">“{quote}”</blockquote>)}
                  </details>
                )}
              </div>
            ))}
          </section>
          {data.suggestions.length > 0 && (
            <details>
              <summary className="cursor-pointer font-bold">Öneriler ({data.suggestions.length})</summary>
              <ul className="divide-y divide-line">
                {data.suggestions.map(item => (
                  <li key={item.id} className="space-y-2 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong>{label(SUGGESTION_KIND_LABELS, item.kind)}</strong>
                      <Badge>{{ bekliyor: 'Bekliyor', kabul: 'Kabul edildi', ret: 'Geçildi' }[item.status]}</Badge>
                    </div>
                    <p>{item.text}</p>
                    <p className="text-sm text-ink-soft">{item.reason}</p>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </Card>
  )
}
