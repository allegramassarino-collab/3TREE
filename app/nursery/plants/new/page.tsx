'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'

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

const emptyForm: PlantFormData = {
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
}

export default function NewPlantPage() {
  const router = useRouter()

  const [form, setForm] = useState<PlantFormData>(emptyForm)
  const [imageFiles, setImageFiles] = useState<FileList | null>(null)

  const [aiImage, setAiImage] = useState<File | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiSuccess, setAiSuccess] = useState('')

  const [submitLoading, setSubmitLoading] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const aiInputRef = useRef<HTMLInputElement>(null)

  function setField<K extends keyof PlantFormData>(key: K, value: PlantFormData[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function fillForm(data: Partial<PlantFormData & Record<string, unknown>>) {
    setForm(prev => ({
      ...prev,
      name_common: (data.name_common as string) ?? prev.name_common,
      name_scientific: (data.name_scientific as string) ?? prev.name_scientific,
      family: (data.family as string) ?? prev.family,
      category: (data.category as Category) ?? prev.category,
      description: (data.description as string) ?? prev.description,
      health_status: (data.health_status as HealthStatus) ?? prev.health_status,
      health_notes: (data.health_notes as string) ?? prev.health_notes,
      price: data.price != null ? String(data.price) : prev.price,
      price_unit: (data.price_unit as string) ?? prev.price_unit,
      availability_status: (data.availability_status as AvailabilityStatus) ?? prev.availability_status,
      quantity_available: data.quantity_available != null ? String(data.quantity_available) : prev.quantity_available,
      care_instructions: (data.care_instructions as string) ?? prev.care_instructions,
      tags: Array.isArray(data.tags)
        ? (data.tags as string[]).join(', ')
        : (data.tags as string) ?? prev.tags,
    }))
  }

  async function analyzeImage() {
    if (!aiImage) return
    setAiLoading(true)
    setAiError('')
    setAiSuccess('')

    const token = localStorage.getItem('3tree_nursery_token')
    if (!token) { router.push('/nursery/login'); return }

    const formData = new FormData()
    formData.append('image', aiImage)

    try {
      const res = await fetch('/api/nursery/plants/analyze', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })

      if (res.status === 401) { router.push('/nursery/login'); return }

      const data = await res.json()

      if (!res.ok) {
        setAiError(data.error || data.message || 'Analisi fallita.')
      } else {
        fillForm(data)
        setAiSuccess('Dati rilevati dall\'AI e inseriti nel modulo.')
      }
    } catch {
      setAiError('Errore di rete durante l\'analisi.')
    } finally {
      setAiLoading(false)
    }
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
    }

    const fd = new FormData()
    fd.append('data', JSON.stringify(payload))
    if (imageFiles) {
      Array.from(imageFiles).forEach(file => fd.append('images', file))
    }

    try {
      const res = await fetch('/api/nursery/plants', {
        method: 'POST',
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

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Aggiungi nuova pianta</h1>
        <p className="text-sm text-gray-500 mt-1">Compila il modulo o usa l&apos;AI per rilevare automaticamente i dati.</p>
      </div>

      {/* AI section */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-5 mb-8">
        <h2 className="font-semibold text-[#2d6a4f] mb-1 flex items-center gap-2">
          <span>✨</span> Analisi AI
        </h2>
        <p className="text-sm text-green-700 mb-4">Carica una foto della pianta e l&apos;AI compilerà automaticamente il modulo.</p>

        <div className="flex flex-col sm:flex-row gap-3 items-start">
          <div className="flex-1">
            <input
              ref={aiInputRef}
              type="file"
              accept="image/*"
              onChange={e => setAiImage(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#2d6a4f] file:text-white hover:file:bg-[#245a42] file:cursor-pointer"
            />
            {aiImage && <p className="text-xs text-gray-500 mt-1">Selezionato: {aiImage.name}</p>}
          </div>
          <button
            type="button"
            onClick={analyzeImage}
            disabled={!aiImage || aiLoading}
            className="bg-[#2d6a4f] hover:bg-[#245a42] text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap"
          >
            {aiLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Analisi…
              </>
            ) : 'Analizza immagine'}
          </button>
        </div>

        {aiError && <p className="mt-3 text-sm text-red-600">{aiError}</p>}
        {aiSuccess && <p className="mt-3 text-sm text-green-700 font-medium">{aiSuccess}</p>}
      </div>

      {/* Form */}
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
                placeholder="Es. Rosa rampicante"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome scientifico</label>
              <input
                type="text"
                value={form.name_scientific}
                onChange={e => setField('name_scientific', e.target.value)}
                placeholder="Es. Rosa canina"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Famiglia botanica</label>
              <input
                type="text"
                value={form.family}
                onChange={e => setField('family', e.target.value)}
                placeholder="Es. Rosaceae"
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
              placeholder="Descrizione della pianta…"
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
              placeholder="Note aggiuntive sullo stato della pianta…"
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
                placeholder="0.00"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unità prezzo</label>
              <input
                type="text"
                value={form.price_unit}
                onChange={e => setField('price_unit', e.target.value)}
                placeholder="€/pz"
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
                placeholder="0"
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
              placeholder="Esposizione, irrigazione, potatura…"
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

        {/* Immagini */}
        <fieldset className="bg-white border border-gray-200 rounded-xl p-6">
          <legend className="text-base font-semibold text-gray-800 px-1">Immagini</legend>
          <p className="text-sm text-gray-500 mb-3">Puoi caricare più immagini della pianta.</p>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={e => setImageFiles(e.target.files)}
            className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#2d6a4f] file:text-white hover:file:bg-[#245a42] file:cursor-pointer"
          />
          {imageFiles && imageFiles.length > 0 && (
            <p className="text-xs text-gray-500 mt-2">
              {imageFiles.length} {imageFiles.length === 1 ? 'file selezionato' : 'file selezionati'}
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
            {submitLoading ? 'Salvataggio…' : 'Salva pianta'}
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
