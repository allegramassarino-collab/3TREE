'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function NurseryLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [hasToken, setHasToken] = useState(false)

  useEffect(() => {
    const token = typeof window !== 'undefined' && localStorage.getItem('3tree_nursery_token')
    setHasToken(!!token)
  }, [])

  function handleLogout() {
    localStorage.removeItem('3tree_nursery_token')
    router.push('/nursery/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-[#2d6a4f] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link
                href="/nursery/dashboard"
                className="text-xl font-bold tracking-tight hover:text-green-200 transition-colors"
              >
                🌿 3TREE Vivaio
              </Link>
              <div className="hidden sm:flex items-center gap-6">
                <Link
                  href="/nursery/dashboard"
                  className="text-sm font-medium text-green-100 hover:text-white transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href="/nursery/plants/new"
                  className="text-sm font-medium text-green-100 hover:text-white transition-colors"
                >
                  Aggiungi pianta
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="sm:hidden flex items-center gap-4">
                <Link
                  href="/nursery/dashboard"
                  className="text-sm font-medium text-green-100 hover:text-white"
                >
                  Dashboard
                </Link>
                <Link
                  href="/nursery/plants/new"
                  className="text-sm font-medium text-green-100 hover:text-white"
                >
                  Aggiungi
                </Link>
              </div>
              {hasToken && (
                <button
                  onClick={handleLogout}
                  className="text-sm font-medium bg-green-700 hover:bg-green-800 px-4 py-2 rounded-md transition-colors"
                >
                  Esci
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>
      <main className="flex-1">
        {children}
      </main>
      <footer className="bg-[#2d6a4f] text-green-200 text-center text-xs py-3 mt-auto">
        © {new Date().getFullYear()} 3TREE Vivaio — Gestione catalogo piante
      </footer>
    </div>
  )
}
