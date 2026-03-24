'use client'

import Link from 'next/link'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Mascot from '@/components/Mascot'

const STEPS = [
  {
    id: 1,
    icon: '🌳',
    title: "L'albero intero",
    description: 'Allontanati 5-10 metri e inquadra tutto l\'albero, dalla base alla cima. Includi la forma completa della chioma.',
    tips: ['Tieni orizzontale o verticale in base alle dimensioni', 'Evita di tagliare le radici visibili o la cima', 'Foto verticale per alberi alti, orizzontale per quelli espansi'],
    good: 'Albero centrato, chioma completa visibile',
    bad: 'Troppo vicino, tagliato',
    color: '#16a34a',
    bg: '#f0fdf4',
  },
  {
    id: 2,
    icon: '🪵',
    title: 'La corteccia',
    description: 'Avvicinati a 20-40 cm dal tronco e scatta una foto ravvicinata della corteccia. Questo è fondamentale per l\'identificazione.',
    tips: ['Buona luce laterale fa risaltare le texture', 'Fotografa a circa 1 metro di altezza dal suolo', 'Evita zone con muschi o licheni se vuoi vedere la corteccia vera'],
    good: 'Texture chiara, niente mosse, buona luce',
    bad: 'Sfocata, in ombra totale',
    color: '#92400e',
    bg: '#fef3c7',
  },
  {
    id: 3,
    icon: '🍃',
    title: 'Le foglie',
    description: 'Fotografa 2-3 foglie ben visibili. La forma, i bordi e la nervatura sono dettagli chiave per l\'AI.',
    tips: ['Scegli foglie sane, non mangiate o secche', 'Sfondo neutro (cielo o ombra) aiuta il contrasto', 'Mostra sia il lato superiore che inferiore se puoi'],
    good: 'Foglie nitide, forma ben visibile, sfondo chiaro',
    bad: 'Troppe foglie sovrapposte, buio',
    color: '#15803d',
    bg: '#f0fdf4',
  },
  {
    id: 4,
    icon: '🌸',
    title: 'Frutti e fiori',
    description: 'Se presenti, fotografa frutti, fiori o semi. Sono indizi potentissimi per l\'identificazione della specie.',
    tips: ['Anche frutti caduti a terra vanno bene', 'Metti qualcosa di riferimento per la scala (mano, moneta)', 'Documenta il colore — cambia con la maturazione'],
    good: 'Frutto o fiore ben illuminato e a fuoco',
    bad: 'Controluce, troppo piccolo nell\'inquadratura',
    color: '#9333ea',
    bg: '#faf5ff',
  },
]

const GENERAL_TIPS = [
  { icon: '☀️', tip: 'Luce naturale diffusa è la migliore — evita mezzogiorno con sole diretto' },
  { icon: '📵', tip: 'Tieni il telefono fermo oppure appoggiati al tronco per evitare foto mosse' },
  { icon: '🔍', tip: "Più foto diverse dello stesso albero migliorano l'accuratezza dell'AI" },
  { icon: '📍', tip: 'Tieni il GPS attivo — la posizione è necessaria per la mappa' },
]

const stepVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring' as const, stiffness: 320, damping: 26, delay: i * 0.08 },
  }),
}

export default function TutorialPage() {
  const [activeStep, setActiveStep] = useState<number | null>(null)

  return (
    <div className="min-h-screen bg-stone-50">
      <nav className="flex items-center justify-between px-5 py-4 bg-white border-b border-stone-100 shadow-sm sticky top-0 z-10">
        <Link href="/" className="text-stone-400 text-2xl">←</Link>
        <span className="text-stone-800 font-bold">Come fotografare</span>
        <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}>
          <Link href="/submit" className="bg-green-600 text-white text-sm font-bold px-4 py-2 rounded-xl block">Inizia</Link>
        </motion.div>
      </nav>

      <div className="px-4 pt-6 pb-10 flex flex-col gap-6">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          className="flex flex-col items-center text-center gap-2"
        >
          <Mascot pose="wave" size={90} />
          <h1 className="text-2xl font-black text-stone-800 mt-2">Guida alle foto perfette</h1>
          <p className="text-stone-500 text-sm max-w-xs">
            Con le foto giuste, l'AI identifica la specie con oltre il 90% di precisione
          </p>
        </motion.div>

        {/* Score AI */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, type: 'spring', stiffness: 300 }}
          className="bg-green-600 rounded-3xl p-5 text-white"
        >
          <p className="font-bold text-lg mb-3">Quanto migliora l'AI con foto migliori?</p>
          <div className="flex flex-col gap-2">
            {[
              { label: 'Solo albero intero', pct: 55 },
              { label: '+ corteccia', pct: 72 },
              { label: '+ foglie', pct: 88 },
              { label: '+ frutti/fiori', pct: 97 },
            ].map((item, i) => (
              <div key={item.label}>
                <div className="flex justify-between text-xs mb-1 text-white/80">
                  <span>{item.label}</span>
                  <span className="font-bold text-white">{item.pct}%</span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                  <motion.div
                    className="h-2 rounded-full bg-white"
                    initial={{ width: 0 }}
                    animate={{ width: `${item.pct}%` }}
                    transition={{ delay: 0.3 + i * 0.1, duration: 0.7, ease: 'easeOut' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Steps */}
        <div className="flex flex-col gap-3">
          <h2 className="text-stone-800 font-bold text-base px-1">I 4 scatti da fare</h2>
          {STEPS.map((step, i) => (
            <motion.div
              key={step.id}
              custom={i}
              variants={stepVariants}
              initial="hidden"
              animate="visible"
            >
              <button
                onClick={() => setActiveStep(activeStep === step.id ? null : step.id)}
                className="w-full text-left"
              >
                <div
                  className="rounded-3xl p-4 border transition-colors"
                  style={{
                    backgroundColor: activeStep === step.id ? step.bg : 'white',
                    borderColor: activeStep === step.id ? step.color + '40' : '#e7e5e4',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <motion.div
                      whileHover={{ rotate: [0, -8, 8, 0] }}
                      transition={{ duration: 0.4 }}
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                      style={{ backgroundColor: step.bg }}
                    >
                      {step.icon}
                    </motion.div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: step.color }}>
                          Step {step.id}
                        </span>
                      </div>
                      <p className="text-stone-800 font-bold mt-1">{step.title}</p>
                    </div>
                    <motion.span
                      animate={{ rotate: activeStep === step.id ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-stone-300 text-lg shrink-0"
                    >
                      ▼
                    </motion.span>
                  </div>

                  <AnimatePresence>
                    {activeStep === step.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: 'easeOut' }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 space-y-3">
                          <p className="text-stone-600 text-sm leading-relaxed">{step.description}</p>
                          <div className="space-y-1.5">
                            {step.tips.map((tip, j) => (
                              <motion.div
                                key={j}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: j * 0.06 }}
                                className="flex gap-2 items-start"
                              >
                                <span className="text-green-500 mt-0.5 shrink-0">✓</span>
                                <p className="text-stone-600 text-xs">{tip}</p>
                              </motion.div>
                            ))}
                          </div>
                          <div className="grid grid-cols-2 gap-2 mt-3">
                            <div className="bg-green-50 rounded-2xl p-3 border border-green-100">
                              <p className="text-green-600 text-xs font-bold mb-1">Ideale</p>
                              <p className="text-stone-600 text-xs">{step.good}</p>
                            </div>
                            <div className="bg-red-50 rounded-2xl p-3 border border-red-100">
                              <p className="text-red-500 text-xs font-bold mb-1">Da evitare</p>
                              <p className="text-stone-600 text-xs">{step.bad}</p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </button>
            </motion.div>
          ))}
        </div>

        {/* General tips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm"
        >
          <h2 className="text-stone-800 font-bold mb-3">Consigli generali</h2>
          <div className="flex flex-col gap-3">
            {GENERAL_TIPS.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.55 + i * 0.07 }}
                className="flex items-start gap-3"
              >
                <span className="text-xl shrink-0">{item.icon}</span>
                <p className="text-stone-600 text-sm">{item.tip}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col gap-3"
        >
          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.97 }}>
            <Link href="/submit" className="w-full h-14 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-bold text-lg flex items-center justify-center transition-colors shadow-md shadow-green-100 block text-center leading-[56px]">
              Capito! Fotografa ora
            </Link>
          </motion.div>
          <Link href="/" className="text-center text-stone-400 text-sm py-1">
            Torna alla home
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
