'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

type Tooltip = {
  id: string
  text: string
  targetSelector: string
  position: 'top' | 'bottom' | 'left' | 'right'
}

const TOOLTIPS: Tooltip[] = [
  {
    id: 'map-tip',
    text: 'Esplora la mappa con tutti gli alberi censiti',
    targetSelector: '[data-tip="map"]',
    position: 'bottom',
  },
  {
    id: 'add-tip',
    text: 'Fotografa un albero e l\'AI lo identifica!',
    targetSelector: '[data-tip="add"]',
    position: 'bottom',
  },
  {
    id: 'profile-tip',
    text: 'Il tuo profilo, streak e offerte del giorno',
    targetSelector: '[data-tip="profile"]',
    position: 'bottom',
  },
]

function getPrefs(): Record<string, string | boolean> {
  try { return JSON.parse(localStorage.getItem('3tree_ui_prefs') || '{}') } catch { return {} }
}
function savePrefs(patch: Record<string, string | boolean>) {
  localStorage.setItem('3tree_ui_prefs', JSON.stringify({ ...getPrefs(), ...patch }))
}

export default function OnboardingTooltips() {
  const [step, setStep] = useState(-1) // -1 = non iniziato
  const [rects, setRects] = useState<DOMRect[]>([])

  useEffect(() => {
    const prefs = getPrefs()
    if (prefs.onboardingDone) return // utente returning — skip

    // Attendi che il DOM sia pronto
    const timeout = setTimeout(() => {
      const found: DOMRect[] = []
      TOOLTIPS.forEach(t => {
        const el = document.querySelector(t.targetSelector)
        if (el) found.push(el.getBoundingClientRect())
        else found.push(new DOMRect(0, 0, 0, 0))
      })
      setRects(found)
      setStep(0)
    }, 800)

    return () => clearTimeout(timeout)
  }, [])

  function next() {
    if (step < TOOLTIPS.length - 1) {
      setStep(s => s + 1)
    } else {
      setStep(-1)
      savePrefs({ onboardingDone: true })
    }
  }

  function dismiss() {
    setStep(-1)
    savePrefs({ onboardingDone: true })
  }

  if (step === -1 || rects.length === 0) return null

  const tip = TOOLTIPS[step]
  const rect = rects[step]

  // Posizione tooltip relativa al viewport
  const tooltipTop = rect.bottom + 10
  const tooltipLeft = Math.max(12, Math.min(rect.left + rect.width / 2 - 120, window.innerWidth - 252))

  return (
    <AnimatePresence>
      <motion.div
        key={tip.id}
        initial={{ opacity: 0, y: -8, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.9 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        style={{ position: 'fixed', top: tooltipTop, left: tooltipLeft, zIndex: 9999, width: 240 }}
        className="bg-stone-900 text-white rounded-2xl px-4 py-3 shadow-2xl"
      >
        {/* Freccia in alto */}
        <div
          className="absolute -top-2 w-4 h-4 bg-stone-900 rotate-45 rounded-sm"
          style={{ left: Math.min(rect.left + rect.width / 2 - tooltipLeft - 8, 220) }}
        />

        <p className="text-sm font-medium leading-snug relative z-10">{tip.text}</p>

        <div className="flex items-center justify-between mt-3">
          {/* Indicatore step */}
          <div className="flex gap-1">
            {TOOLTIPS.map((_, i) => (
              <div
                key={i}
                className="w-1.5 h-1.5 rounded-full transition-colors"
                style={{ backgroundColor: i === step ? '#22c55e' : 'rgba(255,255,255,0.3)' }}
              />
            ))}
          </div>

          <div className="flex gap-2">
            <button onClick={dismiss} className="text-white/50 text-xs hover:text-white/80">
              Salta
            </button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={next}
              className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-lg"
            >
              {step < TOOLTIPS.length - 1 ? 'Avanti' : 'Capito!'}
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Overlay semitrasparente con spotlight sull'elemento */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={dismiss}
        className="fixed inset-0 z-[9998]"
        style={{ background: 'rgba(0,0,0,0.35)' }}
      />

      {/* Spotlight sull'elemento target */}
      {rect.width > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed',
            top: rect.top - 6,
            left: rect.left - 6,
            width: rect.width + 12,
            height: rect.height + 12,
            borderRadius: 12,
            boxShadow: '0 0 0 9999px rgba(0,0,0,0.35)',
            zIndex: 9999,
            pointerEvents: 'none',
            border: '2px solid rgba(34,197,94,0.7)',
          }}
        />
      )}
    </AnimatePresence>
  )
}
