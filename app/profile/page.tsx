'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { motion, useSpring, useMotionValue, useTransform, animate } from 'framer-motion'
import { getRank, getNextRank, progressToNext, DAILY_OFFERS, getTodaySubmissions, getStreak, getDailyGoal, ACHIEVEMENTS, computeAchievementStats, type AchievementStats } from '@/lib/game'
import Mascot from '@/components/Mascot'
import ThemeToggle from '@/components/ThemeToggle'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const ACCENT_OPTIONS = [
  { label: 'Verde', value: '#16a34a', hover: '#15803d' },
  { label: 'Blu', value: '#2563eb', hover: '#1d4ed8' },
  { label: 'Viola', value: '#7c3aed', hover: '#6d28d9' },
  { label: 'Arancio', value: '#ea580c', hover: '#c2410c' },
]

function getUserId(): string {
  let id = localStorage.getItem('3tree_user_id')
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('3tree_user_id', id) }
  return id
}
function getPrefs(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem('3tree_ui_prefs') || '{}') } catch { return {} }
}
function savePrefs(patch: Record<string, string>) {
  localStorage.setItem('3tree_ui_prefs', JSON.stringify({ ...getPrefs(), ...patch }))
}

// Componente numero animato (count-up)
function CountUp({ value, delay = 0 }: { value: number; delay?: number }) {
  const mv = useMotionValue(0)
  const rounded = useTransform(mv, v => Math.round(v))
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    const unsub = rounded.on('change', v => setDisplay(v))
    const controls = animate(mv, value, { duration: 1.2, ease: 'easeOut', delay })
    return () => { controls.stop(); unsub() }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <span>{display}</span>
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 380, damping: 28 } },
}
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
}

export default function ProfilePage() {
  const [treeCount, setTreeCount] = useState<number | null>(null)
  const [points, setPoints] = useState(0)
  const [nickname, setNickname] = useState('')
  const [editingName, setEditingName] = useState(false)
  const [nameInput, setNameInput] = useState('')
  const [todayCount, setTodayCount] = useState(0)
  const [streak, setStreak] = useState(0)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [accent, setAccent] = useState('#16a34a')
  const [achStats, setAchStats] = useState<AchievementStats | null>(null)

  useEffect(() => {
    const userId = getUserId()
    const nick = localStorage.getItem('3tree_nickname') || ('Esploratore #' + userId.slice(0, 4).toUpperCase())
    setNickname(nick)
    setNameInput(nick)
    setTodayCount(getTodaySubmissions())
    setStreak(getStreak())

    const prefs = getPrefs()
    if (prefs.accent) setAccent(prefs.accent)

    fetch(`${SUPABASE_URL}/rest/v1/trees?submitted_by=eq.${userId}&select=species,details`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    })
      .then(r => r.json())
      .then(d => {
        if (!Array.isArray(d)) return
        setTreeCount(d.length)
        setPoints(d.reduce((s: number, t: { species: string | null }) => s + (t.species ? 15 : 5), 0))
        setAchStats(computeAchievementStats(d))
      })
      .catch(() => setTreeCount(0))
  }, [])

  function saveName() {
    const userId = getUserId()
    const name = nameInput.trim() || ('Esploratore #' + userId.slice(0, 4).toUpperCase())
    localStorage.setItem('3tree_nickname', name)
    setNickname(name)
    setEditingName(false)
  }

  function copyCode(code: string) {
    navigator.clipboard.writeText(code).catch(() => {})
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  function applyAccent(color: string) {
    setAccent(color)
    document.documentElement.style.setProperty('--accent', color)
    savePrefs({ accent: color })
  }

  const count = treeCount ?? 0
  const rank = getRank(count)
  const nextRank = getNextRank(count)
  const progress = progressToNext(count)
  const dailyGoal = getDailyGoal()

  return (
    <div className="min-h-screen bg-stone-50">
      <nav className="flex items-center justify-between px-5 py-4 bg-white border-b border-stone-100 shadow-sm sticky top-0 z-10">
        <Link href="/" className="text-stone-400 text-2xl">←</Link>
        <span className="text-stone-800 font-bold">Il mio profilo</span>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}>
            <Link href="/submit" className="bg-green-600 text-white text-sm font-bold px-4 py-2 rounded-xl block">+ Albero</Link>
          </motion.div>
        </div>
      </nav>

      <motion.div className="px-4 pt-5 pb-10 flex flex-col gap-4" variants={stagger} initial="hidden" animate="visible">

        {/* Header profilo */}
        <motion.div variants={fadeUp} className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm flex items-center gap-4">
          <Mascot pose={count > 5 ? 'excited' : count > 0 ? 'happy' : 'wave'} size={80} />
          <div className="flex-1 min-w-0">
            {editingName ? (
              <div className="flex items-center gap-2">
                <input
                  className="bg-stone-50 text-stone-800 rounded-lg px-2 py-1 text-sm outline-none border border-green-300 w-36"
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && saveName()}
                  autoFocus
                />
                <button onClick={saveName} className="text-green-600 font-bold text-sm">✓</button>
              </div>
            ) : (
              <button onClick={() => setEditingName(true)} className="text-left">
                <p className="text-stone-800 font-black text-lg truncate">{nickname}</p>
                <p className="text-stone-400 text-xs">tocca per modificare</p>
              </button>
            )}
            <div className="mt-2 inline-flex items-center gap-1.5 bg-stone-50 rounded-xl px-3 py-1.5">
              <span className="text-lg">{rank.icon}</span>
              <span className="text-stone-700 font-bold text-sm">{rank.name}</span>
            </div>
          </div>
        </motion.div>

        {/* Stats con count-up */}
        <motion.div className="grid grid-cols-3 gap-2" variants={stagger}>
          {[
            { val: count, label: 'Alberi', icon: '🌳', delay: 0.1 },
            { val: points, label: 'Punti', icon: '⭐', delay: 0.2 },
            { val: streak, label: 'Giorni', icon: '🔥', delay: 0.3 },
          ].map(s => (
            <motion.div
              key={s.label}
              variants={fadeUp}
              className="bg-white rounded-2xl py-3 text-center border border-stone-100 shadow-sm"
            >
              <p className="text-xl">{s.icon}</p>
              <p className="text-2xl font-black text-stone-800 mt-0.5">
                <CountUp value={s.val ?? 0} delay={s.delay} />
              </p>
              <p className="text-stone-400 text-xs">{s.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Progress rango */}
        {nextRank && (
          <motion.div variants={fadeUp} className="bg-white rounded-3xl p-4 border border-stone-100 shadow-sm">
            <div className="flex justify-between text-xs text-stone-400 mb-2">
              <span>{rank.icon} {rank.name}</span>
              <span>{nextRank.icon} {nextRank.name} a {nextRank.minTrees} alberi</span>
            </div>
            <div className="w-full bg-stone-100 rounded-full h-2.5 overflow-hidden">
              <motion.div
                className="h-2.5 rounded-full bg-green-500"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, ease: 'easeOut', delay: 0.4 }}
              />
            </div>
            <p className="text-stone-400 text-xs mt-2 text-center">{nextRank.minTrees - count} alberi al prossimo rango</p>
          </motion.div>
        )}

        {/* Accent color picker */}
        <motion.div variants={fadeUp} className="bg-white rounded-3xl p-4 border border-stone-100 shadow-sm">
          <p className="text-stone-600 text-xs font-bold uppercase tracking-wide mb-3">Colore tema</p>
          <div className="flex gap-3">
            {ACCENT_OPTIONS.map(opt => (
              <motion.button
                key={opt.value}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => applyAccent(opt.value)}
                className="w-10 h-10 rounded-full border-4 transition-all"
                style={{
                  backgroundColor: opt.value,
                  borderColor: accent === opt.value ? opt.value : 'transparent',
                  boxShadow: accent === opt.value ? `0 0 0 2px white, 0 0 0 4px ${opt.value}` : 'none',
                }}
                title={opt.label}
              />
            ))}
          </div>
        </motion.div>

        {/* Sfida del giorno */}
        <motion.div variants={fadeUp} className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-green-600 text-xs font-bold uppercase tracking-wide">Sfida del giorno</p>
              <p className="text-stone-800 font-bold">Fotografa {dailyGoal} alberi oggi</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center">
              <span className="text-2xl">📅</span>
            </div>
          </div>

          <div className="flex items-center gap-2 mb-2">
            <div className="flex-1 bg-stone-100 rounded-full h-3 overflow-hidden">
              <motion.div
                className="h-3 rounded-full bg-green-500"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, Math.round((todayCount / dailyGoal) * 100))}%` }}
                transition={{ duration: 0.9, ease: 'easeOut', delay: 0.2 }}
              />
            </div>
            <span className="text-stone-600 font-bold text-sm shrink-0">{todayCount}/{dailyGoal}</span>
          </div>

          <div className="flex gap-1.5 mt-3">
            {Array.from({ length: dailyGoal }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + i * 0.05 }}
                className="flex-1 h-1.5 rounded-full"
                style={{ backgroundColor: i < todayCount ? '#22c55e' : '#e7e5e4' }}
              />
            ))}
          </div>

          {todayCount >= dailyGoal && (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-green-600 text-xs font-bold mt-2 text-center"
            >
              Sfida completata! Tutte le offerte sbloccate
            </motion.p>
          )}
        </motion.div>

        {/* Offerte giornaliere */}
        <div>
          <h2 className="text-stone-800 font-bold px-1 mb-3">Offerte di oggi</h2>
          <motion.div className="flex flex-col gap-3" variants={stagger}>
            {DAILY_OFFERS.map((offer, idx) => {
              const unlocked = todayCount >= offer.requiredDaily
              return (
                <motion.div
                  key={offer.id}
                  variants={fadeUp}
                  className="bg-white rounded-3xl p-4 border shadow-sm"
                  style={{ borderColor: unlocked ? offer.color + '40' : '#e7e5e4', opacity: unlocked ? 1 : 0.78 }}
                >
                  <div className="flex items-start gap-3">
                    <motion.div
                      animate={unlocked ? { rotate: [0, -10, 10, -5, 0] } : {}}
                      transition={{ duration: 0.5, delay: idx * 0.1 }}
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                      style={{ backgroundColor: offer.bgColor }}
                    >
                      {unlocked ? offer.icon : '🔒'}
                    </motion.div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-stone-800 font-bold text-sm">{offer.title}</p>
                        {unlocked && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                            className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                            style={{ backgroundColor: offer.color }}
                          >
                            SBLOCCATA
                          </motion.span>
                        )}
                      </div>
                      <p className="text-stone-500 text-xs leading-relaxed">{offer.description}</p>
                      <p className="text-stone-400 text-xs mt-1">Partner: {offer.partner}</p>
                    </div>
                  </div>

                  <div className="mt-3">
                    {unlocked ? (
                      offer.code ? (
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          onClick={() => copyCode(offer.code!)}
                          className="w-full rounded-xl py-2.5 text-sm font-bold border-2 border-dashed flex items-center justify-center gap-2"
                          style={{ borderColor: offer.color, color: offer.color, backgroundColor: offer.bgColor }}
                        >
                          {copiedCode === offer.code ? '✓ Copiato!' : `Codice: ${offer.code} — tocca per copiare`}
                        </motion.button>
                      ) : (
                        <div className="rounded-xl py-2.5 text-sm font-bold text-center" style={{ backgroundColor: offer.bgColor, color: offer.color }}>
                          Attiva automaticamente
                        </div>
                      )
                    ) : (
                      <div>
                        <div className="flex justify-between text-xs text-stone-400 mb-1.5">
                          <span>{todayCount}/{offer.requiredDaily} alberi oggi</span>
                          <span>{offer.requiredDaily - todayCount} mancanti</span>
                        </div>
                        <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                          <motion.div
                            className="h-1.5 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, Math.round((todayCount / offer.requiredDaily) * 100))}%` }}
                            transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 + idx * 0.05 }}
                            style={{ backgroundColor: offer.color }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        </div>

        {/* Link storico alberi */}
        <motion.div variants={fadeUp}>
          <Link href="/my-trees" className="bg-white border border-stone-100 rounded-3xl p-4 flex items-center gap-3 shadow-sm hover:bg-stone-50 transition-colors block">
            <div className="w-10 h-10 bg-green-50 rounded-2xl flex items-center justify-center text-xl shrink-0">🌳</div>
            <div>
              <p className="text-stone-800 font-bold text-sm">I miei alberi</p>
              <p className="text-stone-400 text-xs">Storico e dettagli di ogni albero censito</p>
            </div>
            <span className="ml-auto text-stone-300 text-lg">→</span>
          </Link>
        </motion.div>

        {/* Achievement */}
        {achStats && (
          <motion.div variants={fadeUp}>
            <div className="flex items-center justify-between px-1 mb-3">
              <h2 className="text-stone-800 font-bold">Achievement</h2>
              <span className="text-stone-400 text-xs">
                {ACHIEVEMENTS.filter(a => a.check(achStats)).length}/{ACHIEVEMENTS.length}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {ACHIEVEMENTS.map((ach, i) => {
                const unlocked = ach.check(achStats)
                return (
                  <motion.div
                    key={ach.id}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.04, type: 'spring', stiffness: 400, damping: 22 }}
                    className="flex flex-col items-center gap-1 py-3 rounded-2xl border text-center"
                    style={{
                      backgroundColor: unlocked ? ach.bgColor : '#f5f5f4',
                      borderColor: unlocked ? ach.color + '30' : '#e7e5e4',
                      opacity: unlocked ? 1 : 0.5,
                    }}
                    title={ach.description}
                  >
                    <span className="text-2xl">{unlocked ? ach.icon : '🔒'}</span>
                    <p className="text-stone-600 text-xs font-semibold leading-tight px-1" style={{ fontSize: 10 }}>
                      {ach.title}
                    </p>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}

        <motion.div variants={fadeUp} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
          <Link href="/submit" className="w-full h-14 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-bold text-lg flex items-center justify-center transition-colors shadow-md shadow-green-100">
            Fotografa un albero
          </Link>
        </motion.div>

        {streak > 0 && (
          <motion.div
            variants={fadeUp}
            className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-center"
          >
            <p className="text-amber-700 font-bold text-sm">🔥 {streak} giorni di streak!</p>
            <p className="text-amber-600 text-xs mt-0.5">Continua domani per non perdere la serie</p>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
