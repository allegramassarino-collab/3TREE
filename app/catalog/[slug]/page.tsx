'use client'

import { use, useEffect, useState } from 'react'

type Category = 'TREE' | 'SHRUB' | 'FLOWER' | 'SUCCULENT' | 'FRUIT' | 'AROMATIC' | 'OTHER'
type HealthStatus = 'EXCELLENT' | 'GOOD' | 'FAIR' | 'NEEDS_ATTENTION' | 'CRITICAL'
type AvailabilityStatus = 'AVAILABLE' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'COMING_SOON'

interface Plant {
  id: string
  name_common: string
  name_scientific?: string
  family?: string
  category?: Category
  description?: string
  health_status?: HealthStatus
  health_notes?: string
  price?: number
  price_unit?: string
  availability_status?: AvailabilityStatus
  quantity_available?: number
  care_instructions?: string
  tags?: string[]
  images?: string[]
}

interface Business {
  business_name: string
  description?: string
  location?: string
  phone?: string
  website?: string
  logo_url?: string
  cover_url?: string
  slug: string
}

const CATEGORY_LABELS: Record<string, string> = {
  TREE: 'Alberi',
  SHRUB: 'Arbusti',
  FLOWER: 'Fiori',
  SUCCULENT: 'Succulente',
  FRUIT: 'Fruttiferi',
  AROMATIC: 'Aromatiche',
  OTHER: 'Altro',
}

const HEALTH_LABEL: Record<HealthStatus, string> = {
  EXCELLENT: 'Ottima',
  GOOD: 'Buona',
  FAIR: 'Discreta',
  NEEDS_ATTENTION: 'Attenzione',
  CRITICAL: 'Critica',
}

const HEALTH_COLOR: Record<HealthStatus, string> = {
  EXCELLENT: 'bg-green-100 text-green-700',
  GOOD: 'bg-emerald-100 text-emerald-700',
  FAIR: 'bg-yellow-100 text-yellow-700',
  NEEDS_ATTENTION: 'bg-orange-100 text-orange-700',
  CRITICAL: 'bg-red-100 text-red-700',
}

const AVAIL_LABEL: Record<AvailabilityStatus, string> = {
  AVAILABLE: 'Disponibile',
  LOW_STOCK: 'Scorte basse',
  OUT_OF_STOCK: 'Esaurito',
  COMING_SOON: 'Prossimamente',
}

const AVAIL_COLOR: Record<AvailabilityStatus, string> = {
  AVAILABLE: 'bg-green-100 text-green-700',
  LOW_STOCK: 'bg-yellow-100 text-yellow-700',
  OUT_OF_STOCK: 'bg-red-100 text-red-700',
  COMING_SOON: 'bg-blue-100 text-blue-700',
}

function PlantModal({ plant, onClose }: { plant: Plant; onClose: () => void }) {
  const [imgIndex, setImgIndex] = useState(0)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Images */}
        {plant.images && plant.images.length > 0 ? (
          <div className="relative aspect-[16/9] bg-gray-100 rounded-t-2xl overflow-hidden">
            <img
              src={plant.images[imgIndex]}
              alt={plant.name_common}
              className="w-full h-full object-cover"
            />
            {plant.images.length > 1 && (
              <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
                {plant.images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setImgIndex(i)}
                    className={`w-2 h-2 rounded-full transition-colors ${i === imgIndex ? 'bg-white' : 'bg-white/50'}`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="aspect-[16/9] bg-gradient-to-br from-green-100 to-emerald-200 rounded-t-2xl flex items-center justify-center">
            <span className="text-6xl">🌿</span>
          </div>
        )}

        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{plant.name_common}</h2>
              {plant.name_scientific && (
                <p className="text-sm text-gray-400 italic">{plant.name_scientific}</p>
              )}
              {plant.family && <p className="text-xs text-gray-400 mt-0.5">Famiglia: {plant.family}</p>}
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl leading-none ml-4 flex-shrink-0"
            >
              ×
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {plant.availability_status && (
              <span className={`text-sm font-medium px-3 py-1 rounded-full ${AVAIL_COLOR[plant.availability_status] ?? 'bg-gray-100 text-gray-700'}`}>
                {AVAIL_LABEL[plant.availability_status] ?? plant.availability_status}
              </span>
            )}
            {plant.health_status && (
              <span className={`text-sm font-medium px-3 py-1 rounded-full ${HEALTH_COLOR[plant.health_status] ?? 'bg-gray-100 text-gray-700'}`}>
                Salute: {HEALTH_LABEL[plant.health_status] ?? plant.health_status}
              </span>
            )}
            {plant.category && (
              <span className="text-sm font-medium px-3 py-1 rounded-full bg-gray-100 text-gray-700">
                {CATEGORY_LABELS[plant.category] ?? plant.category}
              </span>
            )}
          </div>

          {plant.price != null && (
            <p className="text-2xl font-bold text-[#2d6a4f] mb-4">
              {Number(plant.price).toFixed(2)} <span className="text-base font-normal text-gray-500">{plant.price_unit ?? '€/pz'}</span>
            </p>
          )}

          {plant.description && (
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-1">Descrizione</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{plant.description}</p>
            </div>
          )}

          {plant.care_instructions && (
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-1">Istruzioni di cura</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{plant.care_instructions}</p>
            </div>
          )}

          {plant.health_notes && (
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-1">Note sulla salute</h3>
              <p className="text-sm text-gray-600">{plant.health_notes}</p>
            </div>
          )}

          {plant.quantity_available != null && (
            <p className="text-sm text-gray-500 mb-4">
              Quantità disponibile: <span className="font-medium text-gray-700">{plant.quantity_available}</span>
            </p>
          )}

          {plant.tags && plant.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {plant.tags.map(tag => (
                <span key={tag} className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full border border-green-200">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function PublicCatalogPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)

  const [business, setBusiness] = useState<Business | null>(null)
  const [plants, setPlants] = useState<Plant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeCategory, setActiveCategory] = useState<string>('ALL')
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null)

  useEffect(() => {
    async function loadCatalog() {
      try {
        const res = await fetch(`/api/nursery/public/catalog/${slug}`)

        if (res.status === 404) {
          setError('Catalogo non trovato.')
          setLoading(false)
          return
        }

        if (!res.ok) {
          setError('Impossibile caricare il catalogo.')
          setLoading(false)
          return
        }

        const data = await res.json()
        setBusiness(data.business ?? null)
        setPlants(Array.isArray(data.plants) ? data.plants : [])
      } catch {
        setError('Errore di rete.')
      } finally {
        setLoading(false)
      }
    }

    loadCatalog()
  }, [slug])

  const categories = ['ALL', ...Array.from(new Set(plants.map(p => p.category).filter(Boolean) as string[]))]

  const filteredPlants = activeCategory === 'ALL'
    ? plants
    : plants.filter(p => p.category === activeCategory)

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#2d6a4f] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Caricamento catalogo…</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">🍃</div>
          <h1 className="text-xl font-bold text-gray-800 mb-2">{error}</h1>
          <p className="text-gray-500 text-sm">Controlla l&apos;URL e riprova.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      {/* Cover banner */}
      {business?.cover_url ? (
        <div className="relative h-56 sm:h-72 overflow-hidden">
          <img
            src={business.cover_url}
            alt={`Cover di ${business.business_name}`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/50" />
        </div>
      ) : (
        <div className="h-40 bg-gradient-to-br from-[#2d6a4f] to-emerald-600" />
      )}

      {/* Business header */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-16 sm:-mt-20 mb-8 flex flex-col sm:flex-row sm:items-end gap-4">
          {/* Logo */}
          <div className="flex-shrink-0">
            {business?.logo_url ? (
              <img
                src={business.logo_url}
                alt={`Logo di ${business?.business_name}`}
                className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl object-cover border-4 border-white shadow-lg bg-white"
              />
            ) : (
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-[#2d6a4f] border-4 border-white shadow-lg flex items-center justify-center">
                <span className="text-4xl">🌿</span>
              </div>
            )}
          </div>

          <div className="pb-1">
            <h1 className="text-3xl font-bold text-gray-900">{business?.business_name}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-1">
              {business?.location && (
                <span className="text-sm text-gray-500 flex items-center gap-1">
                  📍 {business.location}
                </span>
              )}
              {business?.phone && (
                <a href={`tel:${business.phone}`} className="text-sm text-[#2d6a4f] hover:underline flex items-center gap-1">
                  📞 {business.phone}
                </a>
              )}
              {business?.website && (
                <a href={business.website} target="_blank" rel="noopener noreferrer" className="text-sm text-[#2d6a4f] hover:underline">
                  🌐 Sito web
                </a>
              )}
            </div>
          </div>
        </div>

        {business?.description && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-6 py-4 mb-8">
            <p className="text-gray-600 leading-relaxed">{business.description}</p>
          </div>
        )}

        {/* Category tabs */}
        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeCategory === cat
                    ? 'bg-[#2d6a4f] text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-[#2d6a4f] hover:text-[#2d6a4f]'
                }`}
              >
                {cat === 'ALL' ? `Tutte (${plants.length})` : `${CATEGORY_LABELS[cat] ?? cat} (${plants.filter(p => p.category === cat).length})`}
              </button>
            ))}
          </div>
        )}

        {/* Plants grid */}
        {filteredPlants.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <div className="text-6xl mb-4">🌱</div>
            <p className="text-lg font-medium">Nessuna pianta disponibile</p>
            <p className="text-sm mt-1">Il catalogo è momentaneamente vuoto.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 pb-16">
            {filteredPlants.map(plant => (
              <button
                key={plant.id}
                onClick={() => setSelectedPlant(plant)}
                className="text-left bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
              >
                {/* Image */}
                <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
                  {plant.images && plant.images.length > 0 ? (
                    <img
                      src={plant.images[0]}
                      alt={plant.name_common}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100">
                      <span className="text-4xl">🌿</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 text-base leading-tight">{plant.name_common}</h3>
                  {plant.name_scientific && (
                    <p className="text-xs text-gray-400 italic mt-0.5 truncate">{plant.name_scientific}</p>
                  )}

                  <div className="flex flex-wrap gap-1 mt-2">
                    {plant.availability_status && (
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${AVAIL_COLOR[plant.availability_status] ?? 'bg-gray-100 text-gray-600'}`}>
                        {AVAIL_LABEL[plant.availability_status] ?? plant.availability_status}
                      </span>
                    )}
                  </div>

                  {plant.price != null && (
                    <p className="text-[#2d6a4f] font-bold text-lg mt-2">
                      {Number(plant.price).toFixed(2)}{' '}
                      <span className="text-sm font-normal text-gray-400">{plant.price_unit ?? '€/pz'}</span>
                    </p>
                  )}

                  {plant.description && (
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2">{plant.description}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-4">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between text-xs text-gray-400">
          <span>Catalogo di {business?.business_name}</span>
          <span>Powered by 🌿 3TREE</span>
        </div>
      </footer>

      {/* Modal */}
      {selectedPlant && (
        <PlantModal
          plant={selectedPlant}
          onClose={() => setSelectedPlant(null)}
        />
      )}
    </div>
  )
}
