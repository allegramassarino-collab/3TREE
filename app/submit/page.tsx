'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'

type SubmitState = 'idle' | 'capturing' | 'locating' | 'uploading' | 'analyzing' | 'done' | 'error'

export default function SubmitPage() {
  const [state, setState] = useState<SubmitState>('idle')
  const [photo, setPhoto] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [result, setResult] = useState<{ species: string; confidence: number; common_name: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
    setState('locating')
    getLocation()
  }

  function getLocation() {
    if (!navigator.geolocation) {
      setError('Geolocalizzazione non supportata da questo browser.')
      setState('error')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setState('idle')
      },
      () => {
        setError('Impossibile ottenere la posizione. Controlla i permessi GPS.')
        setState('error')
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  async function handleSubmit() {
    if (!photo || !coords) return
    setState('uploading')
    setError(null)

    const formData = new FormData()
    formData.append('photo', photo)
    formData.append('lat', String(coords.lat))
    formData.append('lng', String(coords.lng))

    try {
      setState('analyzing')
      const res = await fetch('/api/submit', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Errore durante l\'invio')
      setResult(data)
      setState('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore sconosciuto')
      setState('error')
    }
  }

  function reset() {
    setState('idle')
    setPhoto(null)
    setPreview(null)
    setCoords(null)
    setResult(null)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  if (state === 'done' && result) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-6 bg-stone-950 gap-6">
        <div className="text-5xl">✅</div>
        <h2 className="text-2xl font-bold text-green-400">Albero registrato!</h2>
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Albero" className="w-48 h-48 object-cover rounded-2xl" />
        )}
        <div className="bg-stone-800 rounded-2xl p-4 w-full max-w-xs text-center">
          <p className="text-stone-400 text-xs mb-1">Specie identificata</p>
          <p className="text-white font-semibold text-lg">{result.common_name || result.species}</p>
          <p className="text-stone-500 text-xs italic">{result.species}</p>
          <p className="text-green-400 text-sm mt-1">Confidenza: {Math.round(result.confidence * 100)}%</p>
        </div>
        <div className="flex gap-3 w-full max-w-xs">
          <button onClick={reset} className="flex-1 h-12 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-semibold transition-colors">
            Aggiungi un altro
          </button>
          <Link href="/map" className="flex-1 h-12 rounded-2xl bg-stone-800 hover:bg-stone-700 text-white font-semibold flex items-center justify-center transition-colors">
            Vedi mappa
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-stone-950 px-6 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/" className="text-stone-400 hover:text-white text-2xl">←</Link>
        <h1 className="text-xl font-bold text-white">Fotografa un albero</h1>
      </div>

      <div className="flex flex-col gap-6 flex-1">
        {/* Photo capture */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="relative flex items-center justify-center w-full aspect-square rounded-3xl bg-stone-800 border-2 border-dashed border-stone-600 cursor-pointer hover:border-green-500 transition-colors overflow-hidden"
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Anteprima" className="w-full h-full object-cover" />
          ) : (
            <div className="flex flex-col items-center gap-2 text-stone-500">
              <span className="text-5xl">📷</span>
              <span className="text-sm">Tocca per scattare una foto</span>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handlePhotoChange}
          />
        </div>

        {/* GPS status */}
        <div className="flex items-center gap-3 bg-stone-800 rounded-2xl px-4 py-3">
          <span className="text-xl">{coords ? '📍' : state === 'locating' ? '⏳' : '⚪'}</span>
          <div>
            {coords ? (
              <>
                <p className="text-white text-sm font-medium">Posizione rilevata</p>
                <p className="text-stone-500 text-xs">{coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}</p>
              </>
            ) : state === 'locating' ? (
              <p className="text-stone-400 text-sm">Rilevamento GPS in corso...</p>
            ) : (
              <p className="text-stone-500 text-sm">GPS non ancora rilevato</p>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-900/40 border border-red-700 rounded-2xl px-4 py-3 text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!photo || !coords || state === 'uploading' || state === 'analyzing'}
          className="w-full h-14 rounded-2xl bg-green-600 hover:bg-green-500 disabled:bg-stone-700 disabled:text-stone-500 text-white font-semibold text-lg transition-colors"
        >
          {state === 'uploading' ? 'Caricamento...' : state === 'analyzing' ? 'Analisi AI in corso...' : 'Invia albero'}
        </button>
      </div>
    </div>
  )
}
