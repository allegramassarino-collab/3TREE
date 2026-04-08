'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

interface BusinessProfile {
  id?: string
  business_name: string
  description: string
  location: string
  phone: string
  website: string
  logo_url?: string
  cover_url?: string
  slug?: string
}

export default function EditBusinessPage() {
  const router = useRouter()

  const [form, setForm] = useState<BusinessProfile>({
    business_name: '',
    description: '',
    location: '',
    phone: '',
    website: '',
    logo_url: '',
    cover_url: '',
    slug: '',
  })
  const [loading, setLoading] = useState(true)
  const [saveLoading, setSaveLoading] = useState(false)
  const [logoLoading, setLogoLoading] = useState(false)
  const [coverLoading, setCoverLoading] = useState(false)
  const [error, setError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saveSuccess, setSaveSuccess] = useState('')
  const [logoSuccess, setLogoSuccess] = useState('')
  const [coverSuccess, setCoverSuccess] = useState('')
  const [logoError, setLogoError] = useState('')
  const [coverError, setCoverError] = useState('')

  const logoInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)

  function setField<K extends keyof BusinessProfile>(key: K, value: BusinessProfile[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  useEffect(() => {
    const token = localStorage.getItem('3tree_nursery_token')
    if (!token) { router.push('/nursery/login'); return }
    loadBusiness(token)
  }, [router])

  async function loadBusiness(token: string) {
    try {
      const res = await fetch('/api/nursery/business', {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.status === 401) { router.push('/nursery/login'); return }

      if (!res.ok) {
        setError('Impossibile caricare il profilo.')
        setLoading(false)
        return
      }

      const data = await res.json()
      const biz = data.business ?? data

      setForm({
        business_name: biz.business_name ?? '',
        description: biz.description ?? '',
        location: biz.location ?? '',
        phone: biz.phone ?? '',
        website: biz.website ?? '',
        logo_url: biz.logo_url ?? '',
        cover_url: biz.cover_url ?? '',
        slug: biz.slug ?? '',
      })
    } catch {
      setError('Errore di rete.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaveError('')
    setSaveSuccess('')
    setSaveLoading(true)

    const token = localStorage.getItem('3tree_nursery_token')
    if (!token) { router.push('/nursery/login'); return }

    try {
      const res = await fetch('/api/nursery/business', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          business_name: form.business_name,
          description: form.description,
          location: form.location,
          phone: form.phone,
          website: form.website,
        }),
      })

      if (res.status === 401) { router.push('/nursery/login'); return }

      if (res.ok) {
        setSaveSuccess('Profilo aggiornato con successo.')
      } else {
        const data = await res.json()
        setSaveError(data.error || data.message || 'Salvataggio fallito.')
      }
    } catch {
      setSaveError('Errore di rete.')
    } finally {
      setSaveLoading(false)
    }
  }

  async function uploadImage(
    endpoint: string,
    file: File,
    onStart: () => void,
    onSuccess: (url: string) => void,
    onError: (msg: string) => void,
    onDone: () => void
  ) {
    const token = localStorage.getItem('3tree_nursery_token')
    if (!token) { router.push('/nursery/login'); return }

    onStart()
    const fd = new FormData()
    fd.append('image', file)

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      })

      if (res.status === 401) { router.push('/nursery/login'); return }

      const data = await res.json()

      if (res.ok) {
        const url = data.url ?? data.logo_url ?? data.cover_url ?? ''
        onSuccess(url)
      } else {
        onError(data.error || data.message || 'Upload fallito.')
      }
    } catch {
      onError('Errore di rete.')
    } finally {
      onDone()
    }
  }

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setLogoError('')
    setLogoSuccess('')

    uploadImage(
      '/api/nursery/business/logo',
      file,
      () => setLogoLoading(true),
      url => { setForm(prev => ({ ...prev, logo_url: url })); setLogoSuccess('Logo caricato con successo.') },
      msg => setLogoError(msg),
      () => setLogoLoading(false)
    )
  }

  function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setCoverError('')
    setCoverSuccess('')

    uploadImage(
      '/api/nursery/business/cover',
      file,
      () => setCoverLoading(true),
      url => { setForm(prev => ({ ...prev, cover_url: url })); setCoverSuccess('Cover caricata con successo.') },
      msg => setCoverError(msg),
      () => setCoverLoading(false)
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#2d6a4f] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Caricamento profilo…</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
        <button onClick={() => router.push('/nursery/dashboard')} className="mt-4 text-sm text-[#2d6a4f] hover:underline">
          ← Torna alla dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 flex items-center gap-4">
        <button onClick={() => router.push('/nursery/dashboard')} className="text-sm text-[#2d6a4f] hover:underline">
          ← Dashboard
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Modifica profilo vivaio</h1>
      </div>

      {/* Info profilo */}
      <form onSubmit={handleSave} className="space-y-6 mb-8">
        <fieldset className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <legend className="text-base font-semibold text-gray-800 px-1">Informazioni generali</legend>

          {saveError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{saveError}</div>
          )}
          {saveSuccess && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">{saveSuccess}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome vivaio <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.business_name}
              onChange={e => setField('business_name', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm"
            />
          </div>

          {form.slug && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Slug catalogo</label>
              <input
                type="text"
                value={form.slug}
                disabled
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
              />
              <p className="text-xs text-gray-400 mt-1">
                Il catalogo è visibile su{' '}
                <a href={`/catalog/${form.slug}`} target="_blank" className="text-[#2d6a4f] hover:underline">
                  /catalog/{form.slug}
                </a>
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrizione</label>
            <textarea
              value={form.description}
              onChange={e => setField('description', e.target.value)}
              rows={3}
              placeholder="Descrivi il tuo vivaio…"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Posizione</label>
              <input
                type="text"
                value={form.location}
                onChange={e => setField('location', e.target.value)}
                placeholder="Es. Milano, MI"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefono</label>
              <input
                type="tel"
                value={form.phone}
                onChange={e => setField('phone', e.target.value)}
                placeholder="+39 02 1234567"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sito web</label>
            <input
              type="url"
              value={form.website}
              onChange={e => setField('website', e.target.value)}
              placeholder="https://www.esempio.it"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d6a4f] text-sm"
            />
          </div>
        </fieldset>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={saveLoading}
            className="bg-[#2d6a4f] hover:bg-[#245a42] text-white font-semibold px-8 py-3 rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saveLoading ? 'Salvataggio…' : 'Salva modifiche'}
          </button>
          <button
            type="button"
            onClick={() => router.push('/nursery/dashboard')}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-8 py-3 rounded-lg transition-colors"
          >
            Annulla
          </button>
        </div>
      </form>

      {/* Logo */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
        <h2 className="text-base font-semibold text-gray-800 mb-4">Logo vivaio</h2>

        {form.logo_url && (
          <div className="mb-4">
            <img
              src={form.logo_url}
              alt="Logo attuale"
              className="w-24 h-24 rounded-full object-cover border-2 border-gray-200"
            />
            <p className="text-xs text-gray-400 mt-1">Logo attuale</p>
          </div>
        )}

        {logoSuccess && (
          <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">{logoSuccess}</div>
        )}
        {logoError && (
          <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{logoError}</div>
        )}

        <input
          ref={logoInputRef}
          type="file"
          accept="image/*"
          onChange={handleLogoUpload}
          disabled={logoLoading}
          className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#2d6a4f] file:text-white hover:file:bg-[#245a42] file:cursor-pointer disabled:opacity-60"
        />
        {logoLoading && (
          <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
            <span className="w-4 h-4 border-2 border-[#2d6a4f] border-t-transparent rounded-full animate-spin" />
            Caricamento logo…
          </div>
        )}
      </div>

      {/* Cover */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-base font-semibold text-gray-800 mb-4">Immagine di copertina</h2>

        {form.cover_url && (
          <div className="mb-4">
            <img
              src={form.cover_url}
              alt="Cover attuale"
              className="w-full h-32 object-cover rounded-lg border border-gray-200"
            />
            <p className="text-xs text-gray-400 mt-1">Cover attuale</p>
          </div>
        )}

        {coverSuccess && (
          <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">{coverSuccess}</div>
        )}
        {coverError && (
          <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{coverError}</div>
        )}

        <input
          ref={coverInputRef}
          type="file"
          accept="image/*"
          onChange={handleCoverUpload}
          disabled={coverLoading}
          className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#2d6a4f] file:text-white hover:file:bg-[#245a42] file:cursor-pointer disabled:opacity-60"
        />
        {coverLoading && (
          <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
            <span className="w-4 h-4 border-2 border-[#2d6a4f] border-t-transparent rounded-full animate-spin" />
            Caricamento cover…
          </div>
        )}
      </div>
    </div>
  )
}
