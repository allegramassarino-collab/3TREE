export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'
import type { Tree } from '@/lib/supabase'
import MapClient from './MapClient'

async function getTrees(): Promise<Tree[]> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  const { data } = await supabase
    .from('trees')
    .select('*')
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
  return (data as Tree[]) ?? []
}

export default async function MapPage() {
  const trees = await getTrees()

  return (
    <div className="flex flex-col h-screen bg-stone-950">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-stone-900 border-b border-stone-800">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-stone-400 hover:text-white text-xl">←</Link>
          <h1 className="text-white font-bold">Mappa 3TREE</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-green-400 font-bold text-lg">{trees.length}</span>
          <span className="text-stone-500 text-sm">alberi</span>
        </div>
      </div>

      {/* Leaflet CSS */}
      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        crossOrigin=""
      />

      {/* Map */}
      <div className="flex-1 relative">
        {trees.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-stone-500">
            <span className="text-5xl">🌱</span>
            <p>Nessun albero ancora censito.</p>
            <Link href="/submit" className="text-green-400 hover:text-green-300 font-medium">
              Aggiungi il primo →
            </Link>
          </div>
        ) : (
          <MapClient trees={trees} />
        )}
      </div>

      {/* Add button */}
      <div className="absolute bottom-6 right-4 z-[1000]">
        <Link
          href="/submit"
          className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-semibold shadow-lg transition-colors"
        >
          📷 Aggiungi albero
        </Link>
      </div>
    </div>
  )
}
