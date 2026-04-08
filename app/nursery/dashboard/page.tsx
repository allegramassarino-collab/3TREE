'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

type HealthStatus = 'EXCELLENT' | 'GOOD' | 'FAIR' | 'NEEDS_ATTENTION' | 'CRITICAL'
type AvailabilityStatus = 'AVAILABLE' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'COMING_SOON'

interface Plant {
  id: string
  name_common: string
  name_scientific?: string
  category?: string
  health_status?: HealthStatus
  availability_status?: AvailabilityStatus
  price?: number
  price_unit?: string
  images?: string[]
}

interface Business {
  id: string
  business_name: string
  slug?: string
  location?: string
  phone?: string
  logo_url?: string
}

interface Stats {
  total: number
  available: number
  lowStock: number
  needsAttention: number
  critical: number
}

const HEALTH_LABEL: Record<HealthStatus, string> = {
  EXCELLENT: 'Ottima',
  GOOD: 'Buona',
  FAIR: 'Discreta',
  NEEDS_ATTENTION: 'Attenzione',
  CRITICAL: 'Critica',
}

const HEALTH_COLOR: Record<HealthStatus, string> = {
  EXCELLENT: 'bg-green-100 text-green-700 border-green-200',
  GOOD: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  FAIR: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  NEEDS_ATTENTION: 'bg-orange-100 text-orange-700 border-orange-200',
  CRITICAL: 'bg-red-100 text-red-700 border-red-200',
}

const AVAIL_LABEL: Record<AvailabilityStatus, string> = {
  AVAILABLE: 'Disponibile',
  LOW_STOCK: 'Scorte basse',
  OUT_OF_STOCK: 'Esaurito',
  COMING_SOON: 'Prossimamente',
}

const AVAIL_COLOR: Record<AvailabilityStatus, string> = {
  AVAILABLE: 'bg-green-100 text-green-700 border-green-200',
  LOW_STOCK: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  OUT_OF_STOCK: 'bg-red-100 text-red-700 border-red-200',
  COMING_SOON: 'bg-blue-100 text-blue-700 border-blue-200',
}

const CATEGORY_LABELS: Record<string, string> = {
  TREE: 'Albero',
  SHRUB: 'Arbusto',
  FLOWER: 'Fiore',
  SUCCULENT: 'Succulenta',
  FRUIT: 'Frutto',
  AROMATIC: 'Aromatica',
  OTHER: 'Altro',
}

export default function NurseryDashboardPage() {
  const router = useRouter()

  const [business, setBusiness] = useState<Business | null>(null)
  const [stats, setStats] = useState<Stats | null>(null)
  const [plants, setPlants] = useState<Plant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('3tree_nursery_token')
    if (!token) {
      router.push('/nursery/login')
      return
    }
    loadData(token)
  }, [router])

  async function loadData(token: string) {
    const authHeaders = { Authorization: `Bearer ${token}` }

    try {
      const [bizRes, statsRes, plantsRes] = await Promise.all([
        fetch('/api/nursery/business', { headers: authHeaders }),
        fetch('/api/nursery/business/stats', { headers: authHeaders }),
        fetch('/api/nursery/plants', { headers: authHeaders }),
      ])

      if (bizRes.status === 401 || statsRes.status === 401 || plantsRes.status === 401) {
        router.push('/nursery/login')
        return
      }

      if (bizRes.ok) setBusiness(await bizRes.json())
      if (statsRes.ok) setStats(await statsRes.json())
      if (plantsRes.ok) {
        const data = await plantsRes.json()
        setPlants(Array.isArray(data) ? data : data.plants ?? [])
      }
    } catch {
      setError('Errore nel caricamento dei dati.')
    } finally {
      setLoading(false)
    }
  }

  async function deletePlant(id: string, name: string) {
    if (!confirm(`Eliminare "${name}"? L'operazione non può essere annullata.`)) return

    const token = localStorage.getItem('3tree_nursery_token')
    if (!token) { router.push('/nursery/login'); return }

    try {
      const res = await fetch(`/api/nursery/plants/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.status === 401) { router.push('/nursery/login'); return }

      if (res.ok) {
        setPlants(prev => prev.filter(p => p.id !== id))
        if (stats) setStats({ ...stats, total: stats.total - 1 })
      } else {
        alert('Impossibile eliminare la pianta.')
      }
    } catch {
      alert('Errore di rete.')
    }
  }

  const filteredPlants = plants.filter(p => {
    const matchesSearch =
      !search ||
      p.name_common.toLowerCase().includes(search.toLowerCase()) ||
      (p.name_scientific?.toLowerCase() ?? '').includes(search.toLowerCase())
    const matchesCategory = !categoryFilter || p.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#2d6a4f] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Caricamento…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Stats row */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {[
            { label: 'Totale piante', value: stats.total, color: 'text-[#2d6a4f]', bg: 'bg-green-50 border-green-200' },
            { label: 'Disponibili', value: stats.available, color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
            { label: 'Scorte basse', value: stats.lowStock, color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200' },
            { label: 'Attenzione', value: stats.needsAttention, color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200' },
            { label: 'Critiche', value: stats.critical, color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
          ].map(stat => (
            <div key={stat.label} className={`rounded-xl border p-4 ${stat.bg}`}>
              <p className="text-xs font-medium text-gray-500 mb-1">{stat.label}</p>
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Business info strip */}
      {business && (
        <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-5 py-4 mb-6 shadow-sm">
          <div className="flex items-center gap-3">
            {business.logo_url && (
              <img src={business.logo_url} alt="Logo" className="w-10 h-10 rounded-full object-cover border border-gray-200" />
            )}
            <div>
              <h2 className="font-semibold text-gray-900 text-lg leading-tight">{business.business_name}</h2>
              {business.location && <p className="text-xs text-gray-500">{business.location}</p>}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {business.slug && (
              <Link
                href={`/catalog/${business.slug}`}
                target="_blank"
                className="text-xs text-[#2d6a4f] hover:underline font-medium"
              >
                Vedi catalogo pubblico ↗
              </Link>
            )}
            <Link
              href="/nursery/business/edit"
              className="text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg transition-colors"
            >
              Modifica profilo
            </Link>
          </div>
        </div>
      )}

      {/* Header + controls */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Le tue piante</h1>
          <p className="text-sm text-gray-500">{filteredPlants.length} piante trovate</p>
        </div>
        <Link
          href="/nursery/plants/new"
          className="inline-flex items-center gap-2 bg-[#2d6a4f] hover:bg-[#245a42] text-white font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
        >
          + Aggiungi pianta
        </Link>
      </div>

      {/* Search + filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          placeholder="Cerca per nome…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] focus:border-transparent text-sm"
        />
        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] focus:border-transparent text-sm bg-white min-w-[180px]"
        >
          <option value="">Tutte le categorie</option>
          {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
      </div>

      {/* Plant grid */}
      {filteredPlants.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-6xl mb-4">🌱</div>
          <p className="text-lg font-medium">Nessuna pianta trovata</p>
          <p className="text-sm mt-1">
            {plants.length === 0
              ? 'Inizia aggiungendo la tua prima pianta.'
              : 'Prova a modificare i filtri di ricerca.'}
          </p>
          {plants.length === 0 && (
            <Link
              href="/nursery/plants/new"
              className="mt-4 inline-block bg-[#2d6a4f] text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-[#245a42] transition-colors"
            >
              Aggiungi la prima pianta
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPlants.map(plant => (
            <div key={plant.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              {/* Image */}
              <div className="aspect-[4/3] bg-gray-100 relative">
                {plant.images && plant.images.length > 0 ? (
                  <img
                    src={plant.images[0]}
                    alt={plant.name_common}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl text-gray-300">
                    🌿
                  </div>
                )}
                {plant.category && (
                  <span className="absolute top-2 left-2 bg-black/50 text-white text-xs font-medium px-2 py-0.5 rounded-full">
                    {CATEGORY_LABELS[plant.category] ?? plant.category}
                  </span>
                )}
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 text-base leading-tight">{plant.name_common}</h3>
                {plant.name_scientific && (
                  <p className="text-xs text-gray-400 italic mt-0.5">{plant.name_scientific}</p>
                )}

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {plant.health_status && (
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${HEALTH_COLOR[plant.health_status] ?? 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                      {HEALTH_LABEL[plant.health_status] ?? plant.health_status}
                    </span>
                  )}
                  {plant.availability_status && (
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${AVAIL_COLOR[plant.availability_status] ?? 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                      {AVAIL_LABEL[plant.availability_status] ?? plant.availability_status}
                    </span>
                  )}
                </div>

                {plant.price != null && (
                  <p className="text-[#2d6a4f] font-bold text-lg mt-2">
                    {Number(plant.price).toFixed(2)} <span className="text-sm font-normal text-gray-500">{plant.price_unit ?? '€/pz'}</span>
                  </p>
                )}

                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100">
                  <Link
                    href={`/nursery/plants/${plant.id}/edit`}
                    className="flex-1 text-center text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 py-1.5 rounded-lg transition-colors"
                  >
                    Modifica
                  </Link>
                  <button
                    onClick={() => deletePlant(plant.id, plant.name_common)}
                    className="flex-1 text-center text-sm font-medium bg-red-50 hover:bg-red-100 text-red-600 py-1.5 rounded-lg transition-colors"
                  >
                    Elimina
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
