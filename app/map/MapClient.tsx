'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Tree } from '@/lib/supabase'

type Props = { trees: Tree[] }
type FilterType = 'all' | 'healthy' | 'needs-care' | 'identified'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Details = any

function healthScore(d: Details): number | null {
  return d?.health_score ?? null
}

function healthColor(d: Details): string {
  const s = healthScore(d)
  if (s == null) return '#22c55e'
  if (s >= 8) return '#16a34a'
  if (s >= 5) return '#f59e0b'
  return '#ef4444'
}

function healthLabel(d: Details): string {
  return d?.health ?? ''
}

function matchesFilter(tree: Tree, filter: FilterType): boolean {
  const d = (tree as { details?: Details }).details
  const score = healthScore(d)
  switch (filter) {
    case 'all': return true
    case 'healthy': return score != null && score >= 8
    case 'needs-care': return score != null && score < 6
    case 'identified': return !!tree.species
  }
}

const FILTERS: { id: FilterType; label: string; activeClass: string }[] = [
  { id: 'all',        label: 'Tutti',         activeClass: 'bg-stone-700 text-white' },
  { id: 'healthy',    label: 'Ottima salute',  activeClass: 'bg-green-600 text-white' },
  { id: 'needs-care', label: 'Necessita cura', activeClass: 'bg-red-500 text-white' },
  { id: 'identified', label: 'Identificati',   activeClass: 'bg-blue-600 text-white' },
]

export default function MapClient({ trees }: Props) {
  const mapRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstanceRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const allMarkersRef = useRef<Array<{ marker: any; tree: Tree }>>([])
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const clusterGroupRef = useRef<any>(null)
  const [selected, setSelected] = useState<Tree | null>(null)
  const [locating, setLocating] = useState(false)
  const [activeFilter, setActiveFilter] = useState<FilterType>('all')
  const [visibleCount, setVisibleCount] = useState(trees.length)

  const selectTree = useCallback((tree: Tree) => setSelected(tree), [])

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    import('leaflet').then(async (L) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl

      // Carica markercluster
      await import('leaflet.markercluster')

      const map = L.map(mapRef.current!, {
        zoomControl: false,
        attributionControl: false,
      }).setView([42.5, 12.5], 6)

      mapInstanceRef.current = map

      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        { maxZoom: 19, subdomains: 'abcd' }
      ).addTo(map)

      L.control.attribution({ prefix: false, position: 'bottomleft' }).addTo(map)
      L.control.zoom({ position: 'bottomright' }).addTo(map)

      // Cluster group
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const cluster = (L as any).markerClusterGroup({
        maxClusterRadius: 50,
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
        iconCreateFunction: (c: { getChildCount: () => number }) => {
          const count = c.getChildCount()
          return L.divIcon({
            html: `<div style="
              width:44px;height:44px;
              background:rgba(22,163,74,0.85);
              border:3px solid white;
              border-radius:50%;
              display:flex;align-items:center;justify-content:center;
              font-size:13px;font-weight:bold;color:white;
              box-shadow:0 2px 10px rgba(0,0,0,0.2);
            ">${count}</div>`,
            className: '',
            iconSize: [44, 44],
            iconAnchor: [22, 22],
          })
        },
      })
      clusterGroupRef.current = cluster
      map.addLayer(cluster)

      trees.forEach((tree) => {
        const d = (tree as { details?: Details }).details
        const color = healthColor(d)
        const score = healthScore(d)

        const icon = L.divIcon({
          className: '',
          html: `<div style="
            width:36px;height:36px;
            background:${color};
            border:3px solid white;
            border-radius:50%;
            box-shadow:0 2px 8px rgba(0,0,0,0.25);
            display:flex;align-items:center;justify-content:center;
            font-size:16px;cursor:pointer;
          ">🌲</div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        })

        const marker = L.marker([tree.lat, tree.lng], { icon })
        marker.on('click', () => selectTree(tree))
        marker.bindTooltip(
          `<div style="font-weight:600;font-size:13px">${tree.common_name ?? tree.species ?? 'Albero'}</div>${score != null ? `<div style="font-size:11px;color:${color}">Salute: ${score}/10</div>` : ''}`,
          { direction: 'top', offset: [0, -20], className: 'tree-tooltip' }
        )

        cluster.addLayer(marker)
        allMarkersRef.current.push({ marker, tree })
      })

      if (trees.length > 0) {
        const bounds = L.latLngBounds(trees.map((t) => [t.lat, t.lng]))
        map.fitBounds(bounds, { padding: [80, 80], maxZoom: 14 })
      }
    })

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
        clusterGroupRef.current = null
        allMarkersRef.current = []
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Applica filtro — mostra/nascondi markers nel cluster
  useEffect(() => {
    const cluster = clusterGroupRef.current
    if (!cluster) return

    cluster.clearLayers()
    let count = 0
    allMarkersRef.current.forEach(({ marker, tree }) => {
      if (matchesFilter(tree, activeFilter)) {
        cluster.addLayer(marker)
        count++
      }
    })
    setVisibleCount(count)
    setSelected(prev => prev && !matchesFilter(prev, activeFilter) ? null : prev)
  }, [activeFilter])

  function locateMe() {
    if (!navigator.geolocation || !mapInstanceRef.current) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        mapInstanceRef.current.setView([pos.coords.latitude, pos.coords.longitude], 15, { animate: true })
        setLocating(false)
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }

  const d = (selected as { details?: Details } | null)?.details

  return (
    <div className="relative w-full h-full">
      <style>{`
        .tree-tooltip {
          background: white !important;
          border: 1px solid #e7e5e4 !important;
          border-radius: 10px !important;
          padding: 6px 10px !important;
          box-shadow: 0 2px 12px rgba(0,0,0,0.12) !important;
          color: #292524 !important;
        }
        .tree-tooltip::before { display: none !important; }
        .leaflet-popup-content-wrapper {
          border-radius: 16px !important;
          box-shadow: 0 4px 24px rgba(0,0,0,0.13) !important;
        }
        .marker-cluster { background-clip: padding-box; border-radius: 50%; }
        .marker-cluster div { border-radius: 50%; }
      `}</style>

      <div ref={mapRef} className="w-full h-full" />

      {/* Filtri */}
      <div className="absolute top-[100px] left-0 right-0 z-[998] px-4 pointer-events-none">
        <div className="flex gap-2 overflow-x-auto pb-1 pointer-events-auto">
          {FILTERS.map(f => (
            <motion.button
              key={f.id}
              whileTap={{ scale: 0.94 }}
              onClick={() => setActiveFilter(f.id)}
              className={`rounded-full px-3 py-1.5 shadow text-xs font-medium whitespace-nowrap border transition-colors ${
                activeFilter === f.id
                  ? f.activeClass + ' border-transparent'
                  : 'bg-white text-stone-600 border-stone-100'
              }`}
            >
              {f.label}
              {activeFilter === f.id && f.id !== 'all' && (
                <span className="ml-1.5 opacity-80">({visibleCount})</span>
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Pulsante posizione */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={locateMe}
        animate={locating ? { scale: [1, 1.1, 1] } : {}}
        transition={locating ? { repeat: Infinity, duration: 0.8 } : {}}
        className="absolute bottom-24 right-4 z-[1000] w-11 h-11 bg-white rounded-full shadow-lg flex items-center justify-center text-xl border border-stone-100"
        title="La mia posizione"
      >
        {locating ? '⏳' : '📍'}
      </motion.button>

      {/* Bottom sheet con AnimatePresence */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key={selected.id}
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 340, damping: 32 }}
            className="absolute bottom-0 left-0 right-0 z-[1000] bg-white rounded-t-3xl shadow-2xl p-5 max-h-[75vh] overflow-y-auto"
          >
            <div className="w-10 h-1 bg-stone-200 rounded-full mx-auto mb-4" />

            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-xl font-black text-stone-800">
                  {selected.common_name ?? selected.species ?? 'Albero sconosciuto'}
                </h2>
                {selected.species && (
                  <p className="text-stone-400 text-sm italic">{selected.species}</p>
                )}
                {d?.family && <p className="text-stone-400 text-xs mt-0.5">{d.family}</p>}
              </div>
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={() => setSelected(null)}
                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 text-lg hover:bg-stone-200 shrink-0"
              >
                ×
              </motion.button>
            </div>

            {/* Salute */}
            {d?.health_score != null && (
              <div className="mb-4 bg-stone-50 rounded-2xl p-3">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-stone-500 font-medium">Stato di salute</span>
                  <span className="font-bold" style={{ color: healthColor(d) }}>
                    {d.health_score}/10 — {healthLabel(d)}
                  </span>
                </div>
                <div className="w-full bg-stone-200 rounded-full h-2.5 overflow-hidden">
                  <motion.div
                    className="h-2.5 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${d.health_score * 10}%` }}
                    transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 }}
                    style={{ backgroundColor: healthColor(d) }}
                  />
                </div>
              </div>
            )}

            {/* Curiosità */}
            {d?.interesting_fact && (
              <div className="mb-4 bg-blue-50 border border-blue-100 rounded-2xl px-3 py-2.5">
                <p className="text-blue-700 text-xs">💡 {d.interesting_fact}</p>
              </div>
            )}

            {/* Dettagli griglia */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {[
                { label: 'Età', value: d?.estimated_age },
                { label: 'Altezza', value: d?.height_estimate },
                { label: 'Ambiente', value: d?.environment },
                { label: 'Portamento', value: d?.shape },
                { label: 'Foglie', value: d?.leaf_type },
                { label: 'Corteccia', value: d?.bark_type },
                { label: 'Legno', value: d?.wood_type },
                { label: 'Protezione', value: d?.protection_status },
                { label: 'CO₂/anno', value: d?.carbon_capture },
                { label: 'Frutti/Fiori', value: d?.fruits_flowers },
                { label: 'Confidenza AI', value: selected.species_confidence ? `${Math.round(selected.species_confidence * 100)}%` : null },
              ].filter(item => item.value).map(item => (
                <div key={item.label} className="bg-stone-50 rounded-xl px-3 py-2">
                  <p className="text-stone-400 text-xs">{item.label}</p>
                  <p className="text-stone-700 text-xs font-semibold capitalize mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>

            {/* Ruolo ecologico */}
            {d?.ecological_role && (
              <div className="mb-4 bg-green-50 border border-green-100 rounded-2xl px-3 py-2.5">
                <p className="text-green-700 text-xs font-bold mb-1">Ruolo ecologico</p>
                <p className="text-green-700 text-xs">{d.ecological_role}</p>
              </div>
            )}

            {/* Specie simili */}
            {d?.similar_species?.length > 0 && (
              <div className="mb-4">
                <p className="text-stone-500 text-xs font-bold uppercase tracking-wide mb-2">Specie simili</p>
                {d.similar_species.map((s: string, i: number) => (
                  <p key={i} className="text-stone-600 text-xs flex gap-2 mb-1">
                    <span className="text-amber-400 shrink-0">≈</span>{s}
                  </p>
                ))}
              </div>
            )}

            {/* Note salute */}
            {d?.health_notes && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mb-4">
                <p className="text-amber-700 text-xs">⚠️ {d.health_notes}</p>
              </div>
            )}

            {/* Raccomandazioni */}
            {d?.recommendations?.length > 0 && (
              <div className="mb-4">
                <p className="text-stone-500 text-xs font-bold uppercase tracking-wide mb-2">Raccomandazioni</p>
                {d.recommendations.map((r: string, i: number) => (
                  <p key={i} className="text-stone-600 text-xs flex gap-2 mb-1">
                    <span className="text-green-500 shrink-0">•</span>{r}
                  </p>
                ))}
              </div>
            )}

            <p className="text-stone-300 text-xs text-center">
              Registrato il {new Date(selected.created_at).toLocaleDateString('it-IT')}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
