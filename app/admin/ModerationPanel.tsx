'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Tree } from '@/lib/supabase'

export default function ModerationPanel({ trees: initial }: { trees: Tree[] }) {
  const [trees, setTrees] = useState(initial)
  const [loading, setLoading] = useState<string | null>(null)

  async function updateStatus(id: string, status: 'approved' | 'rejected') {
    setLoading(id)
    await supabase.from('trees').update({ status }).eq('id', id)
    setTrees((prev) => prev.filter((t) => t.id !== id))
    setLoading(null)
  }

  if (trees.length === 0) return null

  return (
    <div>
      <h2 className="text-white font-semibold mb-3">
        Da moderare
        <span className="ml-2 bg-yellow-500 text-black text-xs font-bold rounded-full px-2 py-0.5">{trees.length}</span>
      </h2>
      <div className="flex flex-col gap-3">
        {trees.map((tree) => (
          <div key={tree.id} className="flex items-center gap-3 bg-stone-800 border border-yellow-700/40 rounded-2xl p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tree.photo_url} alt="" className="w-16 h-16 object-cover rounded-xl flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium text-sm truncate">{tree.common_name ?? tree.species ?? 'Sconosciuta'}</p>
              <p className="text-stone-500 text-xs italic truncate">{tree.species}</p>
              <p className="text-stone-600 text-xs">{tree.lat.toFixed(4)}, {tree.lng.toFixed(4)}</p>
            </div>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => updateStatus(tree.id, 'approved')}
                disabled={loading === tree.id}
                className="px-3 py-1.5 rounded-xl bg-green-600 hover:bg-green-500 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
              >
                ✓ Approva
              </button>
              <button
                onClick={() => updateStatus(tree.id, 'rejected')}
                disabled={loading === tree.id}
                className="px-3 py-1.5 rounded-xl bg-red-800 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
              >
                ✗ Rifiuta
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
