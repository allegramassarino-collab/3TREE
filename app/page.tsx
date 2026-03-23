import Link from 'next/link'

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 bg-stone-950">
      <div className="flex flex-col items-center gap-2 mb-12">
        <span className="text-6xl">🌳</span>
        <h1 className="text-4xl font-bold text-green-400 tracking-tight">3TREE</h1>
        <p className="text-stone-400 text-center text-sm max-w-xs">
          Censimento arboreo collettivo. Fotografa un albero, geolocalizzalo, contribuisci alla mappa.
        </p>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-xs">
        <Link
          href="/submit"
          className="flex items-center justify-center gap-3 h-14 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-semibold text-lg transition-colors"
        >
          📷 Fotografa un albero
        </Link>

        <Link
          href="/map"
          className="flex items-center justify-center gap-3 h-14 rounded-2xl bg-stone-800 hover:bg-stone-700 text-white font-semibold text-lg transition-colors"
        >
          🗺️ Mappa pubblica
        </Link>

        <Link
          href="/admin"
          className="flex items-center justify-center gap-3 h-12 rounded-2xl border border-stone-700 hover:border-stone-500 text-stone-400 hover:text-white font-medium transition-colors"
        >
          Dashboard admin
        </Link>
      </div>
    </div>
  )
}
