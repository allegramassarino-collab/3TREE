'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getRank } from '@/lib/game'
import Mascot from '@/components/Mascot'

type Entry = { id: string; trees: number; points: number }

const MEDALS = ['🥇', '🥈', '🥉']

const rowVariants = {
  hidden: { opacity: 0, x: 40 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { type: 'spring' as const, stiffness: 340, damping: 26, delay: i * 0.055 },
  }),
}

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

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Mascot pose="cheering" size={90} speech="Chi protegge più alberi?" className="mb-6" />
      </motion.div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
            className="w-8 h-8 rounded-full border-3 border-stone-200 border-t-green-500"
            style={{ borderWidth: 3 }}
          />
        </div>
      ) : entries.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-stone-400">
          <span className="text-5xl">🌱</span>
          <p>Nessun partecipante ancora.</p>
          <Link href="/submit" className="text-green-600 font-medium">Sii il primo!</Link>
        </div>
      ) : (
        <AnimatePresence>
          <div className="flex flex-col gap-3">
            {entries.map((entry, i) => {
              const rank = getRank(entry.trees)
              const isMe = entry.id === myId
              return (
                <motion.div
                  key={entry.id}
                  custom={i}
                  variants={rowVariants}
                  initial="hidden"
                  animate="visible"
                  whileHover={{ scale: 1.015 }}
                  className={`flex items-center gap-4 p-4 rounded-2xl border transition-colors ${
                    isMe ? 'bg-green-50 border-green-200' : 'bg-white border-stone-100 shadow-sm'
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
                </motion.div>
              )
            })}
          </div>
        </AnimatePresence>
      )}

      <motion.div
        className="mt-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, type: 'spring', stiffness: 300 }}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.97 }}
      >
        <Link
          href="/submit"
          className="flex items-center justify-center h-14 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-bold text-lg transition-colors shadow-md shadow-green-100"
        >
          Scala la classifica
        </Link>
      </motion.div>
    </div>
  )
}
