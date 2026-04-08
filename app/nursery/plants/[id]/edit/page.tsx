'use client'

import { useRouter } from 'next/navigation'
import { use, useEffect, useState } from 'react'

type Category = 'TREE' | 'SHRUB' | 'FLOWER' | 'SUCCULENT' | 'FRUIT' | 'AROMATIC' | 'OTHER'
type HealthStatus = 'EXCELLENT' | 'GOOD' | 'FAIR' | 'NEEDS_ATTENTION' | 'CRITICAL'
type AvailabilityStatus = 'AVAILABLE' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'COMING_SOON'

interface PlantFormData {
  name_common: string
  name_scientific: string
  family: string
  category: Category | ''
  description: string
  health_status: HealthStatus | ''
  health_notes: string
  price: string
  price_unit: string
  availability_status: AvailabilityStatus
  quantity_available: string
  care_instructions: string
  tags: string
}

export default function EditPlantPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()

  const [form, setForm] = useState<PlantFormData>({
    name_common: '',
    name_scientific: '',
    family: '',
    category: '',
    description: '',
    health_status: '',
    health_notes: '',
    price: '',
    price_unit: '€/pz',
    availability_status: 'AVAILABLE',
    quantity_available: '',
    care_instructions: '',
    tags: '',
  })

  const [keepImages, setKeepImages] = useState<string[]>([])
  const [newImageFiles, setNewImageFiles] = useState<FileList | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [error, setError] = useState('')
  const [submitError, setSubmitError] = useState('')

  function setField<K extends keyof PlantFormData>(key: K, value: PlantFormData[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  useEffect(() => {
    const token = localStorage.getItem('3tree_nursery_token')
    if (!token) { router.push('/nursery/login'); return }
    loadPlant(token)
  }, [id, router])

  async function loadPlant(token: string) {
    try {
      const res = await fetch(`/api/nursery/plants/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.status === 401) { router.push('/nursery/login'); return }

      if (!res.ok) {
        setError('Pianta non trovata.')
        setLoading(false)
        return
      }

      const data = await res.json()
      const plant = data.plant ?? data

      setForm({
        name_common: plant.name_common ?? '',
        name_scientific: plant.name_scientific ?? '',
        family: plant.family ?? '',
        category: plant.category ?? '',
        description: plant.description ?? '',
        health_status: plant.health_status ?? '',
        health_notes: plant.health_notes ?? '',
        price: plant.price != null ? String(plant.price) : '',
        price_unit: plant.price_unit ?? '€/pz',
        availability_status: plant.availability_status ?? 'AVAILABLE',
        quantity_available: plant.quantity_available != null ? String(plant.quantity_available) : '',
        care_instructions: plant.care_instructions ?? '',
        tags: Array.isArray(plant.tags) ? plant.tags.join(', ') : (plant.tags ?? ''),
      })
      setKeepImages(Array.isArray(plant.images) ? plant.images : [])
    } catch {
      setError('Errore nel caricamento della pianta.')
    } finally {
      setLoading(false)
    }
  }

  function removeKeepImage(url: string) {
    setKeepImages(prev => prev.filter(u => u !== url))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitError('')
    setSubmitLoading(true)

    const token = localStorage.getItem('3tree_nursery_token')
    if (!token) { router.push('/nursery/login'); return }

    const payload: Record<string, unknown> = {
      name_common: form.name_common,
      name_scientific: form.name_scientific,
      family: form.family,
      category: form.category || undefined,
      description: form.description,
      health_status: form.health_status || undefined,
      health_notes: form.health_notes,
      price: form.price ? parseFloat(form.price) : undefined,
      price_unit: form.price_unit,
      availability_status: form.availability_status,
      quantity_available: form.quantity_available ? parseInt(form.quantity_available) : undefined,
      care_instructions: form.care_instructions,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      keep_images: keepImages,
    }

    const fd = new FormData()
    fd.append('data', JSON.stringify(payload))
    if (newImageFiles) {
      Array.from(newImageFiles).forEach(file => fd.append('images', file))
    }

    try {
      const res = await fetch(`/api/nursery/plants/${id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      })

      if (res.status === 401) { router.push('/nursery/login'); return }

      if (res.ok) {
        router.push('/nursery/dashboard')
      } else {
        const data = await res.json()
        setSubmitError(data.error || data.message || 'Salvataggio fallito.')
      }
    } catch {
      setSubmitError('Errore di rete.')
    } finally {
      setSubmitLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#2d6a4f] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Caricamento pianta…</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
        <button
          onClick={() => router.push('/nursery/dashboard')}
          className="mt-4 text-sm text-[#2d6a4f] hover:underline"
        >
          ← Torna alla dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 flex items-center gap-4">
        <button
          onClick={() => router.push('/nursery/dashboard')}
          className="text-sm text-[#2d6a4f] hover:underline"
        >
          ← Dashboard
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Modifica pianta</h1>
          <p className="text-sm text-gray-500 mt-0.5">{form.name_common}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {submitError && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {submitError}
          </div>
        )}

        {/* Identità */}
        <fieldset className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <legend className="text-base font-semibold text-gray-800 px-1">Identità botanica</legend>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome comune <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.name_common}
                onChange={e => setField('name_common', e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome scientifico</label>
              <input
                type="text"
                value={form.name_scientific}
                onChange={e => setField('name_scientific', e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Famiglia botanica</label>
              <input
                type="text"
                value={form.family}
                onChange={e => setField('family', e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
              <select
                value={form.category}
                onChange={e => setField('category', e.target.value as Category | '')}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm bg-white"
              >
                <option value="">Seleziona…</option>
                <option value="TREE">Albero</option>
                <option value="SHRUB">Arbusto</option>
                <option value="FLOWER">Fiore</option>
                <option value="SUCCULENT">Succulenta</option>
                <option value="FRUIT">Frutto</option>
                <option value="AROMATIC">Aromatica</option>
                <option value="OTHER">Altro</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrizione</label>
            <textarea
              value={form.description}
              onChange={e => setField('description', e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm resize-none"
            />
          </div>
        </fieldset>

        {/* Salute */}
        <fieldset className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <legend className="text-base font-semibold text-gray-800 px-1">Stato di salute</legend>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stato salute</label>
            <select
              value={form.health_status}
              onChange={e => setField('health_status', e.target.value as HealthStatus | '')}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm bg-white"
            >
              <option value="">Seleziona…</option>
              <option value="EXCELLENT">Ottima</option>
              <option value="GOOD">Buona</option>
              <option value="FAIR">Discreta</option>
              <option value="NEEDS_ATTENTION">Necessita attenzione</option>
              <option value="CRITICAL">Critica</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Note sulla salute</label>
            <textarea
              value={form.health_notes}
              onChange={e => setField('health_notes', e.target.value)}
              rows={2}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm resize-none"
            />
          </div>
        </fieldset>

        {/* Disponibilità e prezzo */}
        <fieldset className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <legend className="text-base font-semibold text-gray-800 px-1">Disponibilità e prezzo</legend>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prezzo</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={e => setField('price', e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unità prezzo</label>
              <input
                type="text"
                value={form.price_unit}
                onChange={e => setField('price_unit', e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantità</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.quantity_available}
                onChange={e => setField('quantity_available', e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Disponibilità</label>
            <select
              value={form.availability_status}
              onChange={e => setField('availability_status', e.target.value as AvailabilityStatus)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm bg-white"
            >
              <option value="AVAILABLE">Disponibile</option>
              <option value="LOW_STOCK">Scorte basse</option>
              <option value="OUT_OF_STOCK">Esaurito</option>
              <option value="COMING_SOON">Prossimamente</option>
            </select>
          </div>
        </fieldset>

        {/* Cura e tag */}
        <fieldset className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <legend className="text-base font-semibold text-gray-800 px-1">Cura e classificazione</legend>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Istruzioni di cura</label>
            <textarea
              value={form.care_instructions}
              onChange={e => setField('care_instructions', e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tag (separati da virgola)</label>
            <input
              type="text"
              value={form.tags}
              onChange={e => setField('tags', e.target.value)}
              placeholder="Es. sole, resistente, fiorita"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm"
            />
          </div>
        </fieldset>

        {/* Immagini esistenti */}
        {keepImages.length > 0 && (
          <fieldset className="bg-white border border-gray-200 rounded-xl p-6">
            <legend className="text-base font-semibold text-gray-800 px-1">Immagini esistenti</legend>
            <p className="text-sm text-gray-500 mb-3">Clicca sulla X per rimuovere un&apos;immagine.</p>
            <div className="flex flex-wrap gap-3">
              {keepImages.map(url => (
                <div key={url} className="relative group">
                  <img
                    src={url}
                    alt="Immagine pianta"
                    className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={() => removeKeepImage(url)}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    title="Rimuovi immagine"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </fieldset>
        )}

        {/* Nuove immagini */}
        <fieldset className="bg-white border border-gray-200 rounded-xl p-6">
          <legend className="text-base font-semibold text-gray-800 px-1">Aggiungi nuove immagini</legend>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={e => setNewImageFiles(e.target.files)}
            className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#2d6a4f] file:text-white hover:file:bg-[#245a42] file:cursor-pointer"
          />
          {newImageFiles && newImageFiles.length > 0 && (
            <p className="text-xs text-gray-500 mt-2">
              {newImageFiles.length} {newImageFiles.length === 1 ? 'nuovo file selezionato' : 'nuovi file selezionati'}
            </p>
          )}
        </fieldset>

        {/* Actions */}
        <div className="flex items-center gap-4 pb-4">
          <button
            type="submit"
            disabled={submitLoading}
            className="flex-1 sm:flex-none bg-[#2d6a4f] hover:bg-[#245a42] text-white font-semibold px-8 py-3 rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitLoading ? 'Salvataggio…' : 'Salva modifiche'}
          </button>
          <button
            type="button"
            onClick={() => router.push('/nursery/dashboard')}
            className="flex-1 sm:flex-none bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-8 py-3 rounded-lg transition-colors"
          >
            Annulla
          </button>
        </div>
      </form>
    </div>
  )
}
