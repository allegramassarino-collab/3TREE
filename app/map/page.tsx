export const dynamic = 'force-dynamic'

import Link from 'next/link'
import type { Tree } from '@/lib/supabase'
import MapClient from './MapClient'

async function getTrees(): Promise<Tree[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  const res = await fetch(
    `${url}/rest/v1/trees?status=eq.approved&order=created_at.desc`,
    { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: 'no-store' }
  )
  if (!res.ok) return []
  return res.json()
}

export default async function MapPage() {
  const trees = await getTrees()

  return (
    <div className="flex flex-col h-screen bg-stone-100 overflow-hidden">

      {/* Header sovrapposto alla mappa — stile Google Maps */}
      <div className="absolute top-0 left-0 right-0 z-[999] px-4 pt-4 pb-2 pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto">
          <Link
            href="/"
            className="w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center text-stone-500 hover:bg-stone-50 transition-colors shrink-0"
          >
            ←
          </Link>
          <div className="flex-1 bg-white rounded-2xl shadow-md px-4 py-2.5 flex items-center justify-between">
            <div>
              <p className="text-stone-800 font-bold text-sm leading-none">Mappa Arborea</p>
              <p className="text-stone-400 text-xs mt-0.5">{trees.length} alberi censiti</p>
            </div>
            <Link href="/leaderboard" className="text-stone-400 hover:text-stone-700 text-lg">🏆</Link>
          </div>
        </div>

      </div>

      {/* Leaflet CSS */}
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossOrigin="" />

      {/* Mappa full-screen */}
      <div className="flex-1 relative">
        {trees.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-stone-400 bg-stone-50">
            <span className="text-5xl">🌲</span>
            <p className="font-medium">Nessun albero ancora censito.</p>
            <Link href="/submit" className="bg-green-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm">
              Aggiungi il primo
            </Link>
          </div>
        ) : (
          <MapClient trees={trees} />
        )}
      </div>

      {/* FAB — aggiungi albero */}
      <Link
        href="/submit"
        className="absolute bottom-6 right-4 z-[1000] w-14 h-14 bg-green-600 hover:bg-green-500 text-white rounded-full shadow-xl flex items-center justify-center text-2xl transition-colors"
        title="Aggiungi albero"
      >
        +
      </Link>
    </div>
  )
}
