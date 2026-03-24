'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import type { Tree } from '@/lib/supabase'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

function getUserId(): string {
  let id = localStorage.getItem('3tree_user_id')
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('3tree_user_id', id) }
  return id
}

function healthColor(score: number | null | undefined): string {
  if (score == null) return '#a8a29e'
  if (score >= 8) return '#16a34a'
  if (score >= 5) return '#f59e0b'
  return '#ef4444'
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' })
}

const rowVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 340, damping: 26, delay: i * 0.05 },
  }),
}

type Stats = { total: number; identified: number; avgHealth: number | null }

export default function MyTreesPage() {
  const [trees, setTrees] = useState<Tree[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<Stats>({ total: 0, identified: 0, avgHealth: null })
  const [sortBy, setSortBy] = useState<'date' | 'health' | 'species'>('date')

  useEffect(() => {
    const userId = getUserId()
    fetch(`${SUPABASE_URL}/rest/v1/trees?submitted_by=eq.${userId}&order=created_at.desc&select=*`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    })
      .then(r => r.json())
      .then((data: Tree[]) => {
        if (!Array.isArray(data)) { setLoading(false); return }
        setTrees(data)
        const identified = data.filter(t => t.species).length
        const scores = data
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map(t => (t.details as any)?.health_score as number | null)
          .filter((s): s is number => s != null)
        const avgHealth = scores.length > 0
          ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
          : null
        setStats({ total: data.length, identified, avgHealth })
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const sorted = [...trees].sort((a, b) => {
    if (sortBy === 'date') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    if (sortBy === 'species') return (a.common_name ?? 'z').localeCompare(b.common_name ?? 'z')
    if (sortBy === 'health') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sa = (a.details as any)?.health_score ?? -1
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sb = (b.details as any)?.health_score ?? -1
      return sb - sa
    }
    return 0
  })

  return (
    <div className="min-h-screen bg-stone-50">
      <nav className="flex items-center justify-between px-5 py-4 bg-white border-b border-stone-100 shadow-sm sticky top-0 z-10">
        <Link href="/profile" className="text-stone-400 text-2xl">←</Link>
        <span className="text-stone-800 font-bold">I miei alberi</span>
        <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}>
          <Link href="/submit" className="bg-green-600 text-white text-sm font-bold px-4 py-2 rounded-xl block">
            + Albero
          </Link>
        </motion.div>
      </nav>

      <div className="px-4 pt-5 pb-10 flex flex-col gap-4">

        {/* Stats riassuntive */}
        {!loading && stats.total > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 320 }}
            className="grid grid-cols-3 gap-2"
          >
            {[
              { val: stats.total, label: 'Totale', icon: '🌳' },
              { val: `${Math.round((stats.identified / stats.total) * 100)}%`, label: 'Identificati', icon: '🔬' },
              { val: stats.avgHealth != null ? `${stats.avgHealth}/10` : '—', label: 'Salute media', icon: '💚' },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.07, type: 'spring', stiffness: 380 }}
                className="bg-white rounded-2xl py-3 text-center border border-stone-100 shadow-sm"
              >
                <p className="text-lg">{s.icon}</p>
                <p className="text-xl font-black text-green-600 mt-0.5">{s.val}</p>
                <p className="text-stone-400 text-xs">{s.label}</p>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Ordinamento */}
        {!loading && stats.total > 0 && (
          <div className="flex gap-2">
            {(['date', 'health', 'species'] as const).map(opt => (
              <motion.button
                key={opt}
                whileTap={{ scale: 0.93 }}
                onClick={() => setSortBy(opt)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
                  sortBy === opt
                    ? 'bg-stone-800 text-white border-transparent'
                    : 'bg-white text-stone-500 border-stone-200'
                }`}
              >
                {opt === 'date' ? '🕐 Data' : opt === 'health' ? '💚 Salute' : '🔬 Specie'}
              </motion.button>
            ))}
          </div>
        )}

        {/* Lista alberi */}
        {loading ? (
          <div className="flex justify-center py-16">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.1, ease: 'linear' }}
              className="w-8 h-8 rounded-full border-green-500"
              style={{ borderWidth: 3, borderStyle: 'solid', borderTopColor: 'transparent' }}
            />
          </div>
        ) : sorted.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-4 py-16 text-stone-400"
          >
            <span className="text-5xl">🌱</span>
            <p className="font-medium">Non hai ancora censito nessun albero</p>
            <Link href="/submit" className="bg-green-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm">
              Fotografa il primo!
            </Link>
          </motion.div>
        ) : (
          <div className="flex flex-col gap-3">
            {sorted.map((tree, i) => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const d = tree.details as any
              const hs: number | null = d?.health_score ?? null
              const hColor = healthColor(hs)

              return (
                <motion.div
                  key={tree.id}
                  custom={i}
                  variants={rowVariants}
                  initial="hidden"
                  animate="visible"
                  className="bg-white rounded-3xl border border-stone-100 shadow-sm overflow-hidden"
                >
                  <div className="flex items-start gap-3 p-4">
                    {/* Indicatore colore salute */}
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                      style={{ backgroundColor: hColor + '18' }}
                    >
                      🌲
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-stone-800 font-bold text-sm truncate">
                        {tree.common_name ?? tree.species ?? 'Albero sconosciuto'}
                      </p>
                      {tree.species && tree.common_name && (
                        <p className="text-stone-400 text-xs italic truncate">{tree.species}</p>
                      )}
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-stone-400 text-xs">{formatDate(tree.created_at)}</span>
                        {d?.environment && (
                          <span className="text-xs bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full capitalize">
                            {d.environment}
                          </span>
                        )}
                        {d?.estimated_age && (
                          <span className="text-xs bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full capitalize">
                            {d.estimated_age}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Salute badge */}
                    {hs != null && (
                      <div
                        className="shrink-0 w-10 h-10 rounded-xl flex flex-col items-center justify-center"
                        style={{ backgroundColor: hColor + '18' }}
                      >
                        <span className="text-xs font-black" style={{ color: hColor }}>{hs}</span>
                        <span className="text-xs" style={{ color: hColor, fontSize: 9 }}>/10</span>
                      </div>
                    )}
                  </div>

                  {/* Barra salute */}
                  {hs != null && (
                    <div className="px-4 pb-3">
                      <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                        <motion.div
                          className="h-1.5 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${hs * 10}%` }}
                          transition={{ duration: 0.6, ease: 'easeOut', delay: i * 0.04 }}
                          style={{ backgroundColor: hColor }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Curiosità se presente */}
                  {d?.interesting_fact && (
                    <div className="px-4 pb-3">
                      <p className="text-blue-600 text-xs bg-blue-50 rounded-xl px-3 py-1.5">
                        💡 {d.interesting_fact}
                      </p>
                    </div>
                  )}
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
