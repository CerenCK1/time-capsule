import { motion } from 'motion/react'
import { ArrowDown } from 'lucide-react'
import Logo from '../components/Logo.jsx'
import AuthCard from '../components/landing/AuthCard.jsx'
import HeroStage from '../components/landing/HeroStage.jsx'
import Journey from '../components/landing/Journey.jsx'
import ReportPreview from '../components/landing/ReportPreview.jsx'
import { usePageTitle } from '../usePageTitle.js'

const rise = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] },
})

// Landing page at /giris: the product in one look, sign-in and the one-click demo.
export default function Login() {
  usePageTitle('Giriş')
  return (
    <div className="min-h-screen bg-paper">
      <section className="relative isolate overflow-hidden bg-night text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_36rem_at_75%_30%,rgb(58_85_230/0.55),transparent_65%),radial-gradient(40rem_28rem_at_10%_100%,rgb(24_164_104/0.25),transparent_65%)]"
        />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-night" />

        <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 pt-5 sm:px-6">
          <Logo tone="light" />
          <a href="#nasil-calisir" className="inline-flex min-h-11 items-center rounded-full bg-white/10 px-4 text-sm font-semibold whitespace-nowrap text-white ring-1 ring-white/20 backdrop-blur-md transition-colors ring-inset hover:bg-white/20">
            Nasıl çalışır?
          </a>
        </header>

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-8 pb-16 sm:px-6 lg:grid-cols-[1.1fr_440px] lg:gap-14 lg:pt-12 lg:pb-24">
          <div className="min-w-0">
            <motion.h1 {...rise(0.1)} className="text-[2.5rem] leading-[1.05] font-extrabold sm:text-6xl">
              Düşüncelerinin nasıl <span className="text-growth">büyüdüğünü</span> gör.
            </motion.h1>
            <motion.p {...rise(0.25)} className="mt-5 max-w-xl text-lg text-white/70 sm:text-xl">
              Aynı soruyu aylar arayla iki kez yanıtla. Kapsül açıldığında yapay zekâ iki yanıtını, kendi cümlelerinden alıntılarla
              karşılaştırır.
            </motion.p>
            <HeroStage className="mt-2 hidden lg:block" />
          </div>

          <motion.div {...rise(0.4)} className="min-w-0 lg:sticky lg:top-8">
            <AuthCard className="text-ink" />
          </motion.div>

          {/* On phones the sign-in card comes first, the capsule scene follows it. */}
          <HeroStage className="-mt-2 lg:hidden" />
        </div>

        <a
          href="#nasil-calisir"
          aria-label="Nasıl çalıştığını gör"
          className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 animate-float rounded-full p-3 text-white/50 hover:text-white lg:block"
        >
          <ArrowDown className="size-5" aria-hidden="true" />
        </a>
      </section>

      <Journey />
      <ReportPreview />

      <footer className="bg-night px-4 py-10 text-white/60 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <Logo tone="light" />
          <p className="text-sm">GDG Agentic Hackathon · Eğitim teması</p>
        </div>
      </footer>
    </div>
  )
}
