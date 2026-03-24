'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getRank } from '@/lib/game'
import Mascot from '@/components/Mascot'

type Entry = { id: string; trees: number; points: number }

const MEDALS = ['🥇', '🥈', '🥉']

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [loading, setLoading] = useState(true)
  const [myId, setMyId] = useState('')

  useEffect(() => {
    const id = localStorage.getItem('3tree_user_id') || ''
    setMyId(id)
    fetch('/api/leaderboard')
      .then(r => r.json())
      .then(d => { setEntries(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  function displayName(id: string): string {
    if (id === myId) {
      return localStorage.getItem('3tree_nickname') || ('Esploratore #' + id.slice(0, 4).toUpperCase())
    }
    if (id.length === 36 && id.includes('-')) {
      return 'Esploratore #' + id.slice(0, 4).toUpperCase()
    }
    return id
  }

  return (
    <div className="flex flex-col min-h-screen bg-stone-50 px-5 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="text-stone-400 hover:text-stone-600 text-2xl">←</Link>
        <h1 className="text-xl font-bold text-stone-800">Classifica</h1>
      </div>
      <Mascot pose="cheering" size={90} speech="Chi protegge più alberi?" className="mb-6" />

      {loading ? (
        <div className="flex-1 flex items-center justify-center text-stone-400">Caricamento...</div>
      ) : entries.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-stone-400">
          <span className="text-5xl">🌱</span>
          <p>Nessun partecipante ancora.</p>
          <Link href="/submit" className="text-green-600 font-medium">Sii il primo!</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {entries.map((entry, i) => {
            const rank = getRank(entry.trees)
            const isMe = entry.id === myId
            return (
              <div
                key={entry.id}
                className={`flex items-center gap-4 p-4 rounded-2xl border transition-colors ${
                  isMe
                    ? 'bg-green-50 border-green-200'
                    : 'bg-white border-stone-100 shadow-sm'
                }`}
              >
                <span className="text-2xl w-8 text-center">
                  {i < 3 ? MEDALS[i] : <span className="text-stone-400 text-base font-bold">#{i + 1}</span>}
                </span>
                <div className="flex-1 min-w-0">
                  <p className={`font-semibold truncate ${isMe ? 'text-green-700' : 'text-stone-800'}`}>
                    {displayName(entry.id)} {isMe && '(tu)'}
                  </p>
                  <p className="text-stone-400 text-xs">{rank.icon} {rank.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-stone-800 font-bold">{entry.points} pt</p>
                  <p className="text-stone-400 text-xs">{entry.trees} alberi</p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-8">
        <Link
          href="/submit"
          className="flex items-center justify-center h-14 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-bold text-lg transition-colors shadow-md shadow-green-100"
        >
          📷 Scala la classifica
        </Link>
      </div>
    </div>
  )
}
