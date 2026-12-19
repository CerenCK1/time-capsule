import { motion } from 'motion/react'
import { Quote } from 'lucide-react'

// A sample growth report from the project brief, animated when it scrolls into view.
const ANSWERS = [
  {
    tone: 'first',
    when: 'Eylül · ilk yanıt',
    before: 'Depremler ',
    mark: 'yerin altında oluşan hareketlerden',
    after: ' dolayı meydana gelir.',
  },
  {
    tone: 'second',
    when: 'Aralık · ikinci yanıt',
    before: 'Tektonik levhaların hareketleri sonucunda ',
    mark: 'fay hatlarında gerilim birikir',
    after: '. Biriken enerjinin aniden açığa çıkmasıyla sismik dalgalar oluşur ve deprem meydana gelir.',
  },
]

const CRITERIA = [
  ['Kavramsal bilgi', 30, 85],
  ['Neden-sonuç ilişkisi', 25, 90],
  ['Terim kullanımı', 15, 85],
]

export default function ReportPreview() {
  return (
    <section className="relative overflow-hidden bg-surface px-4 py-20 sm:px-6 sm:py-28">
      <div className="absolute -top-40 right-[-10%] size-[36rem] rounded-full bg-second-100/60 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl font-extrabold sm:text-5xl">
            Gelişim, <span className="text-second-500">kendi cümlelerinden</span>
          </h2>
          <p className="mt-4 text-lg text-ink-soft">
            Agent her puanı yanıttaki bir alıntıya dayandırır, alıntının gerçekten yanıtta geçtiğini kod doğrular. Emin olmadığı puanı
            öğretmen onayına bırakır.
          </p>
          <p className="mt-6 text-sm text-ink-faint">Örnek rapor: “Depremler neden meydana gelir?”</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="rounded-[1.75rem] bg-paper p-5 shadow-lift ring-1 ring-line sm:p-7"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {ANSWERS.map((a) => (
              <figure
                key={a.when}
                className={
                  'rounded-2xl p-4 ring-1 ' +
                  (a.tone === 'first' ? 'bg-first-50 ring-first-100' : 'bg-second-50 ring-second-100')
                }
              >
                <figcaption
                  className={'flex items-center gap-2 text-xs font-bold ' + (a.tone === 'first' ? 'text-first-700' : 'text-second-700')}
                >
                  <Quote className="size-3.5" aria-hidden="true" />
                  {a.when}
                </figcaption>
                <blockquote className="mt-2 text-[15px] leading-relaxed text-ink">
                  {a.before}
                  <mark
                    className={
                      'rounded px-0.5 text-ink ' + (a.tone === 'first' ? 'bg-first-100' : 'bg-second-100 decoration-second-500')
                    }
                  >
                    {a.mark}
                  </mark>
                  {a.after}
                </blockquote>
              </figure>
            ))}
          </div>

          <div className="mt-6 space-y-5">
            {CRITERIA.map(([name, first, second], i) => (
              <div key={name}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-semibold">{name}</p>
                  <p className="text-sm font-bold tabular-nums">
                    <span className="text-first-500">{first}</span>
                    <span className="mx-1.5 text-ink-faint">→</span>
                    <span className="text-second-500">{second}</span>
                  </p>
                </div>
                <div className="mt-2 space-y-1.5">
                  <Bar value={first} delay={0.2 + i * 0.15} className="bg-first-400" label="İlk yanıt" />
                  <Bar value={second} delay={0.35 + i * 0.15} className="bg-gradient-to-r from-second-400 to-second-500" label="İkinci yanıt" />
                </div>
              </div>
            ))}
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 1.2 }}
            className="mt-6 rounded-2xl bg-brand-50 p-4 text-[15px] text-brand-900"
          >
            İlk yanıtında yer altındaki hareketlerden söz etmiştin. Şimdi gerilim birikimi ile sismik dalgalar arasındaki ilişkiyi de
            açıklıyorsun.
          </motion.p>
        </motion.div>
      </div>
    </section>
  )
}

function Bar({ value, delay, className, label }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 text-xs text-ink-faint">{label}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-first-100">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true }}
          transition={{ delay, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
          className={'h-full rounded-full ' + className}
        />
      </div>
    </div>
  )
}
