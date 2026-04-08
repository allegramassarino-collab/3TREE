'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { getRank, getNextRank, progressToNext, getTodaySubmissions } from '@/lib/game'
import ThemeToggle from '@/components/ThemeToggle'
import OnboardingTooltips from '@/components/OnboardingTooltips'
import OnboardingModal from '@/components/OnboardingModal'
import TreeAvatar from '@/components/TreeAvatar'
import type { AvatarId } from '@/components/TreeAvatar'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

function getUserId(): string {
  let id = localStorage.getItem('3tree_user_id')
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('3tree_user_id', id) }
  return id
}

function SubscribeBox() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'ok' | 'err'>('idle')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.includes('@')) { setStatus('err'); return }
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (res.ok) setStatus('ok')
      else setStatus('err')
    } catch {
      setStatus('err')
    }
  }

  return (
    <div className="bg-green-50 rounded-2xl px-4 py-4 border border-green-100">
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-base">🌿</span>
        <p className="font-black text-stone-800 text-sm">Entra nella community</p>
      </div>
      <p className="text-green-600 font-semibold text-xs mb-0.5">Oltre 200 alberi già censiti — tu puoi fare la differenza.</p>
      <p className="text-stone-400 text-xs mb-3">Unisciti alla community di censitori urbani: ricevi aggiornamenti sulle nuove specie, dati dal territorio e anteprime delle prossime funzionalità.</p>
      {status === 'ok' ? (
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2 text-green-600 text-sm font-semibold">
            <span>✓</span><span>Sei dentro! Benvenuto nella community.</span>
          </div>
          <p className="text-stone-400 text-xs">Ti aggiorneremo su ogni novità dal territorio.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="flex gap-2">
          <input
            type="email"
            value={email}
            onChange={e => { setEmail(e.target.value); setStatus('idle') }}
            placeholder="la tua email"
            className={`flex-1 h-10 rounded-xl border text-sm px-3 bg-white outline-none focus:ring-2 focus:ring-green-400 ${status === 'err' ? 'border-red-300' : 'border-stone-200'}`}
          />
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="submit"
            className="h-10 px-4 bg-green-500 text-white font-bold text-sm rounded-xl shadow-sm shadow-green-200 shrink-0"
          >
            Voglio saperne di più →
          </motion.button>
        </form>
      )}
    </div>
  )
}

export default function Home() {
  const [treeCount, setTreeCount] = useState<number | null>(null)
  const [totalTrees, setTotalTrees] = useState(0)
  const [nickname, setNickname] = useState('')
  const [points, setPoints] = useState(0)
  const [todayCount, setTodayCount] = useState(0)
  const [avatarId, setAvatarId] = useState<AvatarId | null>(null)

  useEffect(() => {
    const userId = getUserId()
    const nick = localStorage.getItem('3tree_nickname') || ('Esploratore #' + userId.slice(0, 4).toUpperCase())
    setNickname(nick)
    setTodayCount(getTodaySubmissions())
    const av = localStorage.getItem('3tree_avatar') as AvatarId | null
    setAvatarId(av)

    fetch(`${SUPABASE_URL}/rest/v1/trees?submitted_by=eq.${userId}&select=species`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    }).then(r => r.json()).then(d => {
      setTreeCount(Array.isArray(d) ? d.length : 0)
      setPoints(Array.isArray(d) ? d.reduce((s: number, t: { species: string | null }) => s + (t.species ? 15 : 0), 0) : 0)
    }).catch(() => setTreeCount(0))

    fetch(`${SUPABASE_URL}/rest/v1/trees?select=id&status=eq.approved`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, Prefer: 'count=exact', Range: '0-0' },
    }).then(r => {
      const h = r.headers.get('content-range')
      setTotalTrees(h ? parseInt(h.split('/')[1]) || 0 : 0)
    }).catch(() => {})
  }, [])

  const count = treeCount ?? 0
  const rank = getRank(count)
  const nextRank = getNextRank(count)
  const progress = progressToNext(count)

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-stone-900">
      <OnboardingModal />
      <OnboardingTooltips />

      {/* Nav sovrapposto */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 pt-safe" style={{ paddingTop: 'max(env(safe-area-inset-top), 1rem)' }}>
        <span className="text-white font-black text-lg tracking-tight drop-shadow">3TREE</span>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <Link href="/leaderboard" className="w-9 h-9 bg-white/15 backdrop-blur rounded-full flex items-center justify-center text-white text-sm hover:bg-white/25">🏆</Link>
          <Link href="/profile" data-tip="profile" className="hover:opacity-90">
            <TreeAvatar avatarId={avatarId} size={36} className="border-2 border-white/40" />
          </Link>
        </div>
      </div>

      {/* Mappa — occupa la metà superiore dello schermo */}
      <div className="relative" style={{ height: '58vh' }}>
        <iframe src="/map" className="w-full h-full border-0 pointer-events-none" title="Mappa" />

        {/* Gradiente basso per fusione con pannello */}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-transparent to-transparent pointer-events-none" />

        {/* Badge totale alberi */}
        <div className="absolute top-14 left-4">
          <div className="bg-white/90 backdrop-blur px-2.5 py-1 rounded-xl text-xs font-bold text-stone-800 shadow">
            {totalTrees} alberi censiti
          </div>
        </div>

        {/* Bottoni sulla mappa */}
        <div className="absolute bottom-5 left-4 right-4 flex gap-2.5">
          <motion.div whileTap={{ scale: 0.96 }} className="flex-1">
            <Link href="/map" data-tip="map" className="h-11 bg-white rounded-2xl font-bold text-sm text-stone-800 flex items-center justify-center shadow-lg w-full">
              Esplora mappa
            </Link>
          </motion.div>
          <motion.div whileTap={{ scale: 0.96 }} className="flex-1">
            <Link href="/submit" data-tip="add" className="h-11 bg-green-500 rounded-2xl font-bold text-sm text-white flex items-center justify-center shadow-lg w-full">
              + Fotografa
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Pannello inferiore */}
      <div className="flex-1 bg-stone-50 rounded-t-3xl -mt-4 relative z-10 overflow-y-auto">
        <div className="px-4 pt-5 flex flex-col gap-4" style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 2rem)' }}>

          {/* Profilo rapido */}
          <div className="flex items-center gap-3">
            <Link href="/profile" className="shrink-0">
              <TreeAvatar avatarId={avatarId} size={52} className="border-2 border-stone-200" />
            </Link>
            <div className="flex-1 min-w-0">
              <p className="font-black text-stone-800 truncate">{nickname}</p>
              <p className="text-stone-400 text-xs">{rank.icon} {rank.name} · {points} pt</p>
            </div>
            <Link href="/submit" className="shrink-0 w-10 h-10 bg-green-500 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-md shadow-green-200">
              +
            </Link>
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { val: count, label: 'tuoi' },
              { val: todayCount, label: 'oggi' },
              { val: totalTrees, label: 'totale' },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-2xl py-3 text-center border border-stone-100 shadow-sm">
                <p className="text-2xl font-black text-green-600">{s.val ?? '—'}</p>
                <p className="text-stone-400 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Progress rango */}
          {nextRank && (
            <div className="bg-white rounded-2xl px-4 py-3 border border-stone-100 shadow-sm">
              <div className="flex justify-between text-xs text-stone-400 mb-2">
                <span>{rank.icon} {rank.name}</span>
                <span>{nextRank.icon} {nextRank.name} — {nextRank.minTrees - count} alberi</span>
              </div>
              <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                <motion.div
                  className="h-1.5 rounded-full bg-green-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.9, ease: 'easeOut', delay: 0.2 }}
                />
              </div>
            </div>
          )}

          {/* Link rapidi */}
          <div className="grid grid-cols-2 gap-2.5">
            <Link href="/my-trees" className="bg-white rounded-2xl p-3.5 border border-stone-100 shadow-sm flex items-center gap-3 hover:bg-stone-50">
              <span className="text-xl">🌳</span>
              <div>
                <p className="text-stone-800 font-bold text-sm">I miei alberi</p>
                <p className="text-stone-400 text-xs">storico</p>
              </div>
            </Link>
            <Link href="/tutorial" className="bg-white rounded-2xl p-3.5 border border-stone-100 shadow-sm flex items-center gap-3 hover:bg-stone-50">
              <span className="text-xl">📷</span>
              <div>
                <p className="text-stone-800 font-bold text-sm">Come fotografare</p>
                <p className="text-stone-400 text-xs">guida</p>
              </div>
            </Link>
            <Link href="/trails" className="col-span-2 bg-stone-900 rounded-2xl p-3.5 border border-stone-800 shadow-sm flex items-center gap-3 hover:bg-stone-800">
              <span className="text-xl">🥾</span>
              <div className="flex-1">
                <p className="text-white font-bold text-sm">Percorsi & Sfide</p>
                <p className="text-stone-400 text-xs">trekking con missioni di conservazione</p>
              </div>
              <span className="text-stone-400 text-sm">→</span>
            </Link>
            <Link href="/nursery/login" className="col-span-2 bg-green-700 rounded-2xl p-3.5 border border-green-600 shadow-sm flex items-center gap-3 hover:bg-green-600">
              <span className="text-xl">🌿</span>
              <div className="flex-1">
                <p className="text-white font-bold text-sm">Sei un vivaio?</p>
                <p className="text-green-200 text-xs">gestisci il tuo catalogo piante con AI</p>
              </div>
              <span className="text-green-300 text-sm">→</span>
            </Link>
          </div>

          {/* Newsletter */}
          <SubscribeBox />

          <Link href="/admin" className="text-center text-stone-300 text-xs py-1 block">
            Dashboard admin
          </Link>

        </div>
      </div>
    </div>
  )
}
