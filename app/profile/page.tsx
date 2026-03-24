'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getRank, getNextRank, progressToNext, DAILY_OFFERS, getTodaySubmissions, getStreak, getDailyGoal } from '@/lib/game'
import Mascot from '@/components/Mascot'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

function getUserId(): string {
  let id = localStorage.getItem('3tree_user_id')
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('3tree_user_id', id) }
  return id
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

  useEffect(() => {
    const userId = getUserId()
    const nick = localStorage.getItem('3tree_nickname') || ('Esploratore #' + userId.slice(0, 4).toUpperCase())
    setNickname(nick)
    setNameInput(nick)
    setTodayCount(getTodaySubmissions())
    setStreak(getStreak())

    fetch(`${SUPABASE_URL}/rest/v1/trees?submitted_by=eq.${userId}&select=species`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    })
      .then(r => r.json())
      .then(d => {
        if (!Array.isArray(d)) return
        setTreeCount(d.length)
        setPoints(d.reduce((s: number, t: { species: string | null }) => s + (t.species ? 15 : 5), 0))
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

  const count = treeCount ?? 0
  const rank = getRank(count)
  const nextRank = getNextRank(count)
  const progress = progressToNext(count)
  const dailyGoal = getDailyGoal()

  return (
    <div className="min-h-screen bg-stone-50">

      {/* Nav */}
      <nav className="flex items-center justify-between px-5 py-4 bg-white border-b border-stone-100 shadow-sm sticky top-0 z-10">
        <Link href="/" className="text-stone-400 text-2xl">←</Link>
        <span className="text-stone-800 font-bold">Il mio profilo</span>
        <Link href="/submit" className="bg-green-600 text-white text-sm font-bold px-4 py-2 rounded-xl">
          + Albero
        </Link>
      </nav>

      <div className="px-4 pt-5 pb-10 flex flex-col gap-4">

        {/* Header profilo */}
        <div className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm flex items-center gap-4">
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
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { val: count, label: 'Alberi', icon: '🌳' },
            { val: points, label: 'Punti', icon: '⭐' },
            { val: streak, label: 'Giorni', icon: '🔥' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl py-3 text-center border border-stone-100 shadow-sm">
              <p className="text-xl">{s.icon}</p>
              <p className="text-2xl font-black text-stone-800 mt-0.5">{s.val ?? '—'}</p>
              <p className="text-stone-400 text-xs">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Progress rango */}
        {nextRank && (
          <div className="bg-white rounded-3xl p-4 border border-stone-100 shadow-sm">
            <div className="flex justify-between text-xs text-stone-400 mb-2">
              <span>{rank.icon} {rank.name}</span>
              <span>{nextRank.icon} {nextRank.name} a {nextRank.minTrees} alberi</span>
            </div>
            <div className="w-full bg-stone-100 rounded-full h-2.5">
              <div className="h-2.5 rounded-full bg-green-500 transition-all duration-700" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-stone-400 text-xs mt-2 text-center">
              {nextRank.minTrees - count} alberi al prossimo rango
            </p>
          </div>
        )}

        {/* Sfida del giorno */}
        <div className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm">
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
            <div className="flex-1 bg-stone-100 rounded-full h-3">
              <div
                className="h-3 rounded-full bg-green-500 transition-all duration-500"
                style={{ width: `${Math.min(100, Math.round((todayCount / dailyGoal) * 100))}%` }}
              />
            </div>
            <span className="text-stone-600 font-bold text-sm shrink-0">{todayCount}/{dailyGoal}</span>
          </div>

          <div className="flex gap-1.5 mt-3">
            {Array.from({ length: dailyGoal }).map((_, i) => (
              <div
                key={i}
                className="flex-1 h-1.5 rounded-full transition-colors"
                style={{ backgroundColor: i < todayCount ? '#22c55e' : '#e7e5e4' }}
              />
            ))}
          </div>

          {todayCount === 0 && (
            <p className="text-stone-400 text-xs mt-2 text-center">
              Inizia oggi per sbloccare le offerte!
            </p>
          )}
          {todayCount >= dailyGoal && (
            <p className="text-green-600 text-xs font-bold mt-2 text-center">
              Sfida completata! Tutte le offerte sbloccate
            </p>
          )}
        </div>

        {/* Offerte giornaliere */}
        <div>
          <h2 className="text-stone-800 font-bold px-1 mb-3">Offerte di oggi</h2>
          <div className="flex flex-col gap-3">
            {DAILY_OFFERS.map(offer => {
              const unlocked = todayCount >= offer.requiredDaily
              return (
                <div
                  key={offer.id}
                  className="bg-white rounded-3xl p-4 border shadow-sm transition-all"
                  style={{ borderColor: unlocked ? offer.color + '40' : '#e7e5e4', opacity: unlocked ? 1 : 0.75 }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                      style={{ backgroundColor: offer.bgColor }}
                    >
                      {unlocked ? offer.icon : '🔒'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-stone-800 font-bold text-sm">{offer.title}</p>
                        {unlocked && (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: offer.color }}>
                            SBLOCCATA
                          </span>
                        )}
                      </div>
                      <p className="text-stone-500 text-xs leading-relaxed">{offer.description}</p>
                      <p className="text-stone-400 text-xs mt-1">Partner: {offer.partner}</p>
                    </div>
                  </div>

                  {/* Progress o codice */}
                  <div className="mt-3">
                    {unlocked ? (
                      offer.code ? (
                        <button
                          onClick={() => copyCode(offer.code!)}
                          className="w-full rounded-xl py-2.5 text-sm font-bold border-2 border-dashed transition-colors flex items-center justify-center gap-2"
                          style={{ borderColor: offer.color, color: offer.color, backgroundColor: offer.bgColor }}
                        >
                          {copiedCode === offer.code ? '✓ Copiato!' : `Codice: ${offer.code} — tocca per copiare`}
                        </button>
                      ) : (
                        <div className="rounded-xl py-2.5 text-sm font-bold text-center" style={{ backgroundColor: offer.bgColor, color: offer.color }}>
                          Attiva automaticamente — complimenti!
                        </div>
                      )
                    ) : (
                      <div>
                        <div className="flex justify-between text-xs text-stone-400 mb-1.5">
                          <span>{todayCount}/{offer.requiredDaily} alberi oggi</span>
                          <span>{offer.requiredDaily - todayCount} mancanti</span>
                        </div>
                        <div className="w-full bg-stone-100 rounded-full h-1.5">
                          <div
                            className="h-1.5 rounded-full transition-all"
                            style={{
                              width: `${Math.min(100, Math.round((todayCount / offer.requiredDaily) * 100))}%`,
                              backgroundColor: offer.color,
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* CTA */}
        <Link
          href="/submit"
          className="w-full h-14 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-bold text-lg flex items-center justify-center transition-colors shadow-md shadow-green-100"
        >
          Fotografa un albero
        </Link>

        {streak > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-center">
            <p className="text-amber-700 font-bold text-sm">🔥 {streak} giorni di streak!</p>
            <p className="text-amber-600 text-xs mt-0.5">Continua domani per non perdere la serie</p>
          </div>
        )}
      </div>
    </div>
  )
}
