'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { getRank, getNextRank, progressToNext, getTodaySubmissions, DAILY_OFFERS } from '@/lib/game'
import Mascot from '@/components/Mascot'
import ThemeToggle from '@/components/ThemeToggle'
import OnboardingTooltips from '@/components/OnboardingTooltips'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

function getUserId(): string {
  let id = localStorage.getItem('3tree_user_id')
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('3tree_user_id', id) }
  return id
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 380, damping: 28 } },
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
}

export default function Home() {
  const [treeCount, setTreeCount] = useState<number | null>(null)
  const [totalTrees, setTotalTrees] = useState(0)
  const [nickname, setNickname] = useState('')
  const [points, setPoints] = useState(0)
  const [editingName, setEditingName] = useState(false)
  const [nameInput, setNameInput] = useState('')
  const [todayCount, setTodayCount] = useState(0)

  useEffect(() => {
    const userId = getUserId()
    const nick = localStorage.getItem('3tree_nickname') || ('Esploratore #' + userId.slice(0, 4).toUpperCase())
    setNickname(nick); setNameInput(nick)
    setTodayCount(getTodaySubmissions())

    fetch(`${SUPABASE_URL}/rest/v1/trees?submitted_by=eq.${userId}&select=species`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    }).then(r => r.json()).then(d => {
      setTreeCount(Array.isArray(d) ? d.length : 0)
      setPoints(Array.isArray(d) ? d.reduce((s: number, t: { species: string | null }) => s + (t.species ? 15 : 5), 0) : 0)
    }).catch(() => setTreeCount(0))

    fetch(`${SUPABASE_URL}/rest/v1/trees?select=id&status=eq.approved`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, Prefer: 'count=exact', Range: '0-0' },
    }).then(r => {
      const h = r.headers.get('content-range')
      setTotalTrees(h ? parseInt(h.split('/')[1]) || 0 : 0)
    }).catch(() => {})
  }, [])

  function saveName() {
    const userId = getUserId()
    const name = nameInput.trim() || ('Esploratore #' + userId.slice(0, 4).toUpperCase())
    localStorage.setItem('3tree_nickname', name)
    setNickname(name); setEditingName(false)
  }

  const count = treeCount ?? 0
  const rank = getRank(count)
  const nextRank = getNextRank(count)
  const progress = progressToNext(count)
  const nextOffer = DAILY_OFFERS.find(o => todayCount < o.requiredDaily)
  const unlockedOffers = DAILY_OFFERS.filter(o => todayCount >= o.requiredDaily).length

  return (
    <div className="min-h-screen bg-stone-50">
      <OnboardingTooltips />

      {/* Nav */}
      <nav className="flex items-center justify-between px-5 py-4 bg-white border-b border-stone-100 shadow-sm">
        <span className="text-green-700 font-black text-xl tracking-tight">3TREE</span>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link href="/leaderboard" className="text-stone-500 text-sm px-3 py-1.5 hover:bg-stone-50 rounded-lg">🏆</Link>
          <Link href="/profile" data-tip="profile" className="text-stone-500 text-sm px-3 py-1.5 hover:bg-stone-50 rounded-lg">👤</Link>
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}>
            <Link href="/submit" data-tip="add" className="bg-green-600 text-white text-sm font-bold px-4 py-2 rounded-xl block">
              + Albero
            </Link>
          </motion.div>
        </div>
      </nav>

      <motion.div
        className="px-4 pt-5 pb-10 flex flex-col gap-4"
        variants={stagger}
        initial="hidden"
        animate="visible"
      >
        {/* Mappa hero */}
        <motion.div variants={fadeUp} className="relative rounded-3xl overflow-hidden shadow-md bg-stone-200" style={{ height: 220 }}>
          <iframe src="/map" className="w-full h-full border-0 pointer-events-none" title="Mappa" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 flex gap-2">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }} className="flex-1">
              <Link href="/map" data-tip="map" className="h-10 bg-white rounded-xl font-bold text-sm text-stone-800 flex items-center justify-center shadow w-full">
                Esplora la mappa
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }} className="flex-1">
              <Link href="/submit" className="h-10 bg-green-600 rounded-xl font-bold text-sm text-white flex items-center justify-center shadow w-full">
                Fotografa
              </Link>
            </motion.div>
          </div>
          <div className="absolute top-3 left-4">
            <span className="bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-xs font-bold text-stone-700">{totalTrees} alberi</span>
          </div>
        </motion.div>

        {/* Rango + stats */}
        <motion.div variants={fadeUp} className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            {editingName ? (
              <div className="flex items-center gap-2">
                <input
                  className="bg-stone-50 text-stone-800 rounded-lg px-2 py-1 text-sm outline-none border border-green-300 w-32"
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && saveName()}
                  autoFocus
                />
                <button onClick={saveName} className="text-green-600 font-bold text-sm">✓</button>
              </div>
            ) : (
              <button onClick={() => setEditingName(true)} className="text-left">
                <p className="text-stone-400 text-xs">Giocatore</p>
                <p className="text-stone-800 font-bold">{nickname} <span className="text-stone-300 text-xs">✏️</span></p>
              </button>
            )}
            <Link href="/profile" className="text-right hover:opacity-80">
              <p className="text-stone-400 text-xs">Rango</p>
              <p className="text-stone-800 font-bold">{rank.icon} {rank.name}</p>
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-4">
            {[
              { val: count, label: 'Alberi tuoi' },
              { val: points, label: 'Punti' },
              { val: totalTrees, label: 'Totale' },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15 + i * 0.06, type: 'spring', stiffness: 400, damping: 25 }}
                className="bg-stone-50 rounded-xl py-2.5 text-center"
              >
                <p className="text-xl font-black text-green-600">{s.val ?? '—'}</p>
                <p className="text-stone-400 text-xs mt-0.5">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {nextRank ? (
            <>
              <div className="flex justify-between text-xs text-stone-400 mb-1.5">
                <span>{count} alberi</span>
                <span>{nextRank.icon} {nextRank.name} a {nextRank.minTrees}</span>
              </div>
              <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
                <motion.div
                  className="h-2 rounded-full bg-green-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
                />
              </div>
            </>
          ) : (
            <p className="text-amber-500 text-sm font-bold text-center">Rango massimo raggiunto!</p>
          )}
        </motion.div>

        {/* Card offerte giornaliere */}
        <motion.div variants={fadeUp}>
          <Link href="/profile" className="block">
            <div className="bg-white rounded-3xl p-4 border border-stone-100 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-stone-400 text-xs font-bold uppercase tracking-wide">Offerte di oggi</p>
                  <p className="text-stone-800 font-bold text-sm mt-0.5">
                    {unlockedOffers === 0
                      ? 'Fotografa un albero per sbloccare la prima!'
                      : `${unlockedOffers} offert${unlockedOffers === 1 ? 'a sbloccata' : 'e sbloccate'}`}
                  </p>
                </div>
                <div className="flex gap-1">
                  {DAILY_OFFERS.map(o => (
                    <motion.div
                      key={o.id}
                      animate={todayCount >= o.requiredDaily ? { scale: [1, 1.2, 1] } : {}}
                      transition={{ duration: 0.4 }}
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-base"
                      style={{ backgroundColor: todayCount >= o.requiredDaily ? o.bgColor : '#f5f5f4' }}
                    >
                      {todayCount >= o.requiredDaily ? o.icon : '🔒'}
                    </motion.div>
                  ))}
                </div>
              </div>

              {nextOffer && (
                <div>
                  <div className="flex justify-between text-xs text-stone-400 mb-1.5">
                    <span>Prossima: {nextOffer.icon} {nextOffer.title}</span>
                    <span>{todayCount}/{nextOffer.requiredDaily}</span>
                  </div>
                  <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
                    <motion.div
                      className="h-2 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, Math.round((todayCount / nextOffer.requiredDaily) * 100))}%` }}
                      transition={{ duration: 0.7, ease: 'easeOut', delay: 0.4 }}
                      style={{ backgroundColor: nextOffer.color }}
                    />
                  </div>
                </div>
              )}
            </div>
          </Link>
        </motion.div>

        {/* Mascotte + missione */}
        <motion.div variants={fadeUp} className="bg-white rounded-3xl border border-stone-100 shadow-sm flex items-center gap-4 px-4 py-3">
          <Mascot pose={count > 0 ? 'happy' : 'wave'} size={70} />
          <div className="flex-1">
            <p className="text-green-600 text-xs font-bold uppercase tracking-wide">Missione del giorno</p>
            <p className="text-stone-800 font-bold text-sm mt-0.5">Fotografa un albero vicino a te</p>
            <p className="text-stone-400 text-xs mt-0.5">+15 punti se l&apos;AI riconosce la specie</p>
          </div>
          <motion.div whileHover={{ scale: 1.1, rotate: 5 }} whileTap={{ scale: 0.9 }}>
            <Link href="/submit" className="shrink-0 w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white text-xl">
              →
            </Link>
          </motion.div>
        </motion.div>

        {/* Tutorial link */}
        <motion.div variants={fadeUp}>
          <Link href="/tutorial" className="bg-blue-50 border border-blue-100 rounded-3xl p-4 flex items-center gap-3 block hover:bg-blue-100 transition-colors">
            <div className="w-10 h-10 bg-blue-100 rounded-2xl flex items-center justify-center text-xl shrink-0">📷</div>
            <div>
              <p className="text-blue-800 font-bold text-sm">Come fotografare gli alberi?</p>
              <p className="text-blue-500 text-xs">Guida alle foto perfette per l'AI</p>
            </div>
            <span className="ml-auto text-blue-300 text-lg">→</span>
          </Link>
        </motion.div>

        <motion.div variants={fadeUp}>
          <Link href="/admin" className="text-center text-stone-300 text-xs py-2 block">Dashboard admin</Link>
        </motion.div>
      </motion.div>
    </div>
  )
}
