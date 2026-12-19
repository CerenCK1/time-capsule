import { motion } from 'motion/react'
import { CalendarCheck, Lock, PenLine, Sparkles, TrendingUp } from 'lucide-react'

const STEPS = [
  { icon: PenLine, title: 'İlk yanıt', text: 'Öğretmenin sorusunu kendi cümlelerinle yanıtlarsın, ne kadar emin olduğunu seçersin.' },
  { icon: Lock, title: 'Kapsül kilitlenir', text: 'Yanıtın saklanır. Açılış gününe kadar sen de göremezsin.' },
  { icon: CalendarCheck, title: 'İkinci yanıt', text: 'Gün geldiğinde aynı soruyu, ilk yanıtını görmeden yeniden yanıtlarsın.' },
  { icon: Sparkles, title: 'Agent karşılaştırır', text: 'Yapay zekâ iki yanıtı ölçütlere göre puanlar, her yorumu senin cümlenden alıntıyla gösterir.' },
  { icon: TrendingUp, title: 'Gelişimini görürsün', text: 'Neyi yeni öğrendiğini ve hangi yanlışın sürdüğünü görürsün. Öğretmen sınıfa göre tekrar planlar.' },
]

export default function Journey() {
  return (
    <section id="nasil-calisir" className="bg-paper px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <h2 className="text-3xl font-extrabold sm:text-5xl">Bir kapsülün yolculuğu</h2>
          <p className="mt-4 text-lg text-ink-soft">
            Not vermek için değil, düşüncenin nasıl değiştiğini görmek için. Her öğrenci yalnızca kendi geçmişiyle karşılaştırılır.
          </p>
        </motion.div>

        <ol className="relative mt-14 grid gap-5 md:grid-cols-5 md:gap-4">
          <motion.span
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
            className="absolute top-7 right-[10%] left-[10%] hidden h-0.5 origin-left bg-gradient-to-r from-first-400 via-brand-500 to-second-500 md:block"
          />
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <motion.li
              key={title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ delay: 0.15 * i, duration: 0.5 }}
              className="relative flex gap-4 md:flex-col md:items-center md:text-center"
            >
              <span
                className={
                  'relative grid size-14 shrink-0 place-items-center rounded-2xl text-white shadow-glow ' +
                  (i === STEPS.length - 1 ? 'bg-second-500' : i === 0 ? 'bg-first-500' : 'bg-brand-gradient')
                }
              >
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-1 text-[15px] text-ink-soft">{text}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}
