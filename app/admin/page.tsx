export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'
import type { Tree } from '@/lib/supabase'
import ModerationPanel from './ModerationPanel'

async function getAllTrees(): Promise<Tree[]> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  const { data } = await supabase
    .from('trees')
    .select('*')
    .order('created_at', { ascending: false })
  return (data as Tree[]) ?? []
}

function getTopSpecies(trees: Tree[]) {
  const counts: Record<string, number> = {}
  trees.forEach((t) => {
    const key = t.common_name ?? t.species ?? 'Sconosciuta'
    counts[key] = (counts[key] ?? 0) + 1
  })
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
}

export default async function AdminPage() {
  const trees = await getAllTrees()

  const total = trees.length
  const approved = trees.filter((t) => t.status === 'approved').length
  const pending = trees.filter((t) => t.status === 'pending').length
  const topSpecies = getTopSpecies(trees.filter((t) => t.status === 'approved'))

  return (
    <div className="min-h-screen bg-stone-950 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link href="/" className="text-stone-400 hover:text-white text-xl">←</Link>
          <h1 className="text-xl font-bold text-white">Dashboard Admin</h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          <div className="bg-stone-800 rounded-2xl p-4 text-center">
            <p className="text-3xl font-bold text-green-400">{total}</p>
            <p className="text-stone-500 text-xs mt-1">Totale</p>
          </div>
          <div className="bg-stone-800 rounded-2xl p-4 text-center">
            <p className="text-3xl font-bold text-blue-400">{approved}</p>
            <p className="text-stone-500 text-xs mt-1">Approvati</p>
          </div>
          <div className="bg-stone-800 rounded-2xl p-4 text-center">
            <p className="text-3xl font-bold text-yellow-400">{pending}</p>
            <p className="text-stone-500 text-xs mt-1">In attesa</p>
          </div>
        </div>

        {/* Top species */}
        {topSpecies.length > 0 && (
          <div className="bg-stone-800 rounded-2xl p-4 mb-8">
            <h2 className="text-white font-semibold mb-3">Specie piu&#768; censite</h2>
            <div className="flex flex-col gap-2">
              {topSpecies.map(([name, count]) => (
                <div key={name} className="flex items-center justify-between">
                  <span className="text-stone-300 text-sm">{name}</span>
                  <span className="text-green-400 font-bold text-sm">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Moderation panel (client component) */}
        <ModerationPanel trees={trees.filter((t) => t.status === 'pending')} />

        {/* Recent approved */}
        <div className="mt-8">
          <h2 className="text-white font-semibold mb-3">Ultimi approvati</h2>
          <div className="flex flex-col gap-3">
            {trees.filter((t) => t.status === 'approved').slice(0, 10).map((tree) => (
              <div key={tree.id} className="flex items-center gap-3 bg-stone-800 rounded-2xl p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={tree.photo_url} alt="" className="w-14 h-14 object-cover rounded-xl flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm truncate">{tree.common_name ?? tree.species ?? 'Albero'}</p>
                  <p className="text-stone-500 text-xs italic truncate">{tree.species}</p>
                  <p className="text-stone-600 text-xs">{tree.lat.toFixed(4)}, {tree.lng.toFixed(4)}</p>
                </div>
                <span className="text-xs text-stone-600 flex-shrink-0">
                  {new Date(tree.created_at).toLocaleDateString('it-IT')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
