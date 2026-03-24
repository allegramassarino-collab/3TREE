'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { getRank, getNextRank, pointsForSubmission, recordSubmission } from '@/lib/game'

type TreeDetails = {
  family?: string | null
  leaf_type?: string | null
  bark_type?: string | null
  shape?: string | null
  health?: string | null
  health_score?: number | null
  health_notes?: string | null
  recommendations?: string[] | null
  estimated_age?: string | null
  environment?: string | null
  height_estimate?: string | null
  fruits_flowers?: string | null
  ecological_role?: string | null
  interesting_fact?: string | null
  protection_status?: string | null
  wood_type?: string | null
  similar_species?: string[] | null
  carbon_capture?: string | null
}

type SubmitState = 'idle' | 'analyzing' | 'done' | 'error'

function getUserId(): string {
  let id = localStorage.getItem('3tree_user_id')
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('3tree_user_id', id) }
  return id
}

export default function SubmitPage() {
  const [state, setState] = useState<SubmitState>('idle')
  const [photo, setPhoto] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [gpsError, setGpsError] = useState(false)
  const [result, setResult] = useState<{ species: string; confidence: number; common_name: string; details?: TreeDetails | null } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pointsEarned, setPointsEarned] = useState(0)
  const [prevTreeCount, setPrevTreeCount] = useState(0)
  const [showDetails, setShowDetails] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // GPS parte subito al mount — non aspetta la foto
  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      pos => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setGpsError(true),
      { enableHighAccuracy: true, timeout: 10000 }
    )
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    const userId = getUserId()
    fetch(`${url}/rest/v1/trees?submitted_by=eq.${userId}&select=id`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    }).then(r => r.json()).then(d => setPrevTreeCount(Array.isArray(d) ? d.length : 0)).catch(() => {})
  }, [])

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
  }

  async function handleSubmit() {
    if (!photo || !coords) return
    setState('analyzing')
    setError(null)

    const userId = getUserId()
    const nickname = localStorage.getItem('3tree_nickname') || ('Esploratore #' + userId.slice(0, 4).toUpperCase())
    const formData = new FormData()
    formData.append('photo', photo)
    formData.append('lat', String(coords.lat))
    formData.append('lng', String(coords.lng))
    formData.append('user_id', userId)
    formData.append('nickname', nickname)

    try {
      const res = await fetch('/api/submit', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Errore')
      setPointsEarned(pointsForSubmission(data.species !== 'Sconosciuta' ? data.species : null))
      setResult(data)
      recordSubmission()
      setState('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Errore sconosciuto')
      setState('error')
    }
  }

  function reset() {
    setState('idle'); setPhoto(null); setPreview(null)
    setResult(null); setError(null); setShowDetails(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // ── SCHERMATA SUCCESSO ──────────────────────────────────────────────────────
  if (state === 'done' && result) {
    const newCount = prevTreeCount + 1
    const rank = getRank(newCount)
    const prevRank = getRank(prevTreeCount)
    const rankUp = rank.name !== prevRank.name
    const nextRank = getNextRank(newCount)
    const d = result.details
    const hs = d?.health_score ?? null

    return (
      <div className="flex flex-col min-h-screen bg-stone-50">
        <div className="flex items-center px-5 pt-6 pb-2">
          <Link href="/map" className="text-stone-400 text-2xl">←</Link>
        </div>

        <motion.div
          className="flex flex-col items-center px-6 pt-4 pb-10 gap-5"
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.09 } } }}
        >
          {/* Rank up */}
          {rankUp && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              className="bg-amber-50 border border-amber-300 rounded-2xl px-5 py-3 text-center w-full"
            >
              <p className="text-amber-600 font-bold text-xs uppercase tracking-wide">Nuovo rango!</p>
              <p className="text-stone-800 text-lg font-black mt-0.5">{rank.icon} {rank.name}</p>
            </motion.div>
          )}

          {/* Risultato principale */}
          <motion.div
            variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 360, damping: 26 } } }}
            className="w-full bg-white rounded-3xl shadow-sm border border-stone-100 overflow-hidden"
          >
            {preview && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Albero" className="w-full h-48 object-cover" />
            )}
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xl font-black text-stone-800">
                    {result.common_name || result.species || 'Albero registrato'}
                  </p>
                  {result.species && result.species !== 'Sconosciuta' && (
                    <p className="text-stone-400 text-xs italic">{result.species}</p>
                  )}
                </div>
                <motion.div
                  initial={{ scale: 0, rotate: -15 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18, delay: 0.2 }}
                  className="bg-green-50 border border-green-200 rounded-xl px-3 py-1.5 text-right shrink-0 ml-3"
                >
                  <p className="text-green-700 font-black text-xl">+{pointsEarned}</p>
                  <p className="text-green-500 text-xs">punti</p>
                </motion.div>
              </div>

              {hs != null && (
                <div className="mt-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-stone-400">Salute</span>
                    <span className={`font-bold ${hs >= 8 ? 'text-green-600' : hs >= 5 ? 'text-amber-500' : 'text-red-500'}`}>{hs}/10</span>
                  </div>
                  <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
                    <motion.div
                      className={`h-2 rounded-full ${hs >= 8 ? 'bg-green-500' : hs >= 5 ? 'bg-amber-400' : 'bg-red-400'}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${hs * 10}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
                    />
                  </div>
                  {d?.health_notes && <p className="text-amber-600 text-xs mt-1.5">⚠️ {d.health_notes}</p>}
                </div>
              )}

              {nextRank && (
                <div className="mt-4 pt-4 border-t border-stone-100">
                  <div className="flex justify-between text-xs text-stone-400 mb-1">
                    <span>{rank.icon} {rank.name}</span>
                    <span>→ {nextRank.icon} {nextRank.name} a {nextRank.minTrees}</span>
                  </div>
                  <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                    <motion.div
                      className="h-1.5 rounded-full bg-green-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, Math.round((newCount / nextRank.minTrees) * 100))}%` }}
                      transition={{ duration: 0.9, ease: 'easeOut', delay: 0.5 }}
                    />
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Dettagli collassabili */}
          {d && (
            <button
              onClick={() => setShowDetails(v => !v)}
              className="w-full text-sm text-stone-400 hover:text-stone-600 flex items-center justify-center gap-1"
            >
              {showDetails ? '▲ Nascondi scheda tecnica' : '▼ Vedi scheda tecnica completa'}
            </button>
          )}
          {showDetails && d && (
            <div className="w-full bg-white rounded-2xl border border-stone-100 shadow-sm p-4 text-sm">
              <div className="grid grid-cols-2 gap-2">
                {[
                  ['Famiglia', d.family], ['Età', d.estimated_age],
                  ['Altezza', d.height_estimate], ['Ambiente', d.environment],
                  ['Portamento', d.shape], ['Foglie', d.leaf_type],
                  ['Corteccia', d.bark_type], ['Frutti/Fiori', d.fruits_flowers],
                  ['Legno', d.wood_type], ['Protezione', d.protection_status],
                  ['CO₂ catturata', d.carbon_capture],
                  ['Confidenza AI', result.confidence > 0 ? `${Math.round(result.confidence * 100)}%` : null],
                ].filter(([, v]) => v).map(([label, val]) => (
                  <div key={label} className="bg-stone-50 rounded-xl px-3 py-2">
                    <p className="text-stone-400 text-xs">{label}</p>
                    <p className="text-stone-700 text-xs font-semibold capitalize mt-0.5">{val}</p>
                  </div>
                ))}
              </div>
              {d.ecological_role && (
                <div className="mt-3 pt-3 border-t border-stone-100">
                  <p className="text-stone-400 text-xs font-bold uppercase mb-1">Ruolo ecologico</p>
                  <p className="text-stone-600 text-xs">{d.ecological_role}</p>
                </div>
              )}
              {d.interesting_fact && (
                <div className="mt-2 bg-blue-50 rounded-xl px-3 py-2">
                  <p className="text-blue-700 text-xs">💡 {d.interesting_fact}</p>
                </div>
              )}
              {d.similar_species && d.similar_species.length > 0 && (
                <div className="mt-3 pt-3 border-t border-stone-100">
                  <p className="text-stone-400 text-xs font-bold uppercase mb-2">Specie simili</p>
                  {d.similar_species.map((s: string, i: number) => (
                    <p key={i} className="text-stone-600 text-xs flex gap-1.5 mb-1"><span className="text-amber-400">≈</span>{s}</p>
                  ))}
                </div>
              )}
              {d.recommendations && d.recommendations.length > 0 && (
                <div className="mt-3 pt-3 border-t border-stone-100">
                  <p className="text-stone-400 text-xs font-bold uppercase mb-2">Raccomandazioni</p>
                  {d.recommendations.map((r: string, i: number) => (
                    <p key={i} className="text-stone-600 text-xs flex gap-1.5 mb-1"><span className="text-green-500">•</span>{r}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Azioni — 2 bottoni */}
          <motion.div
            variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 340, damping: 26 } } }}
            className="flex gap-3 w-full"
          >
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }} className="flex-1">
              <Link href="/map" className="h-12 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-bold flex items-center justify-center transition-colors w-full block">
                Vedi sulla mappa
              </Link>
            </motion.div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={reset}
              className="flex-1 h-12 rounded-2xl bg-white border border-stone-200 hover:bg-stone-50 text-stone-700 font-semibold transition-colors"
            >
              Nuovo albero
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    )
  }

  // ── FORM DI INVIO ───────────────────────────────────────────────────────────
  const canSubmit = !!photo && !!coords && state === 'idle'
  const isAnalyzing = state === 'analyzing'

  return (
    <div className="flex flex-col h-screen bg-stone-900">
      {/* Header minimo sovrapposto */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 pt-5">
        <Link href="/map" className="w-9 h-9 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-stone-600 shadow">
          ←
        </Link>
        {/* GPS pill */}
        <div className={`px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur flex items-center gap-1.5 ${
          gpsError ? 'bg-red-50/90 text-red-600' : coords ? 'bg-green-50/90 text-green-700' : 'bg-white/90 text-stone-500'
        }`}>
          {coords ? '📍 GPS rilevato' : gpsError ? '⚠️ GPS non disponibile' : '⏳ GPS…'}
        </div>
      </div>

      {/* Zona foto — occupa tutto lo schermo */}
      <div
        className="flex-1 flex items-center justify-center cursor-pointer relative"
        onClick={() => !photo && fileInputRef.current?.click()}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Anteprima" className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-3 text-white/80">
            <span className="text-7xl">📷</span>
            <p className="font-semibold text-lg">Tocca per fotografare</p>
            <p className="text-sm text-white/50">Inquadra l&apos;albero</p>
          </div>
        )}
        <input ref={fileInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhotoChange} />

        {/* Overlay scuro sopra la foto per leggibilità bottone */}
        {preview && <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />}
      </div>

      {/* Barra inferiore */}
      <div className="p-4 pb-8 flex flex-col gap-3">
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-600 text-sm text-center"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {!photo && (
          <Link href="/tutorial" className="text-white/50 text-xs text-center">
            Come fotografare per l&apos;AI →
          </Link>
        )}

        {photo && (
          <button onClick={() => fileInputRef.current?.click()} className="text-white/70 text-sm text-center">
            Rifai la foto
          </button>
        )}

        <motion.button
          onClick={handleSubmit}
          disabled={!canSubmit || isAnalyzing}
          whileTap={canSubmit ? { scale: 0.95 } : {}}
          animate={isAnalyzing ? { opacity: [1, 0.6, 1] } : {}}
          transition={isAnalyzing ? { repeat: Infinity, duration: 1.2 } : {}}
          className={`w-full h-14 rounded-2xl font-bold text-lg transition-colors ${
            canSubmit ? 'bg-green-500 text-white shadow-lg shadow-green-900/40' :
            isAnalyzing ? 'bg-green-700 text-white/70' :
            'bg-white/10 text-white/30'
          }`}
        >
          {isAnalyzing ? '🤖 Analisi AI in corso…' : !photo ? 'Scatta una foto' : !coords ? 'Attendendo GPS…' : 'Analizza e salva'}
        </motion.button>
      </div>
    </div>
  )
}
