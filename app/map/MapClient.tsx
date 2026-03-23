'use client'

import { useEffect, useRef } from 'react'
import type { Tree } from '@/lib/supabase'

type Props = { trees: Tree[] }

export default function MapClient({ trees }: Props) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<unknown>(null)

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    // Dynamically import Leaflet (client-only)
    import('leaflet').then((L) => {
      // Fix default marker icons
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      const map = L.map(mapRef.current!).setView([41.9, 12.5], 6)
      mapInstanceRef.current = map

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map)

      trees.forEach((tree) => {
        const popup = `
          <div style="text-align:center; min-width:140px">
            <img src="${tree.photo_url}" style="width:120px;height:80px;object-fit:cover;border-radius:8px;margin-bottom:6px" />
            <div style="font-weight:600">${tree.common_name ?? tree.species ?? 'Albero'}</div>
            ${tree.species ? `<div style="font-style:italic;font-size:11px;color:#666">${tree.species}</div>` : ''}
            ${tree.species_confidence ? `<div style="color:#2d7a27;font-size:11px">${Math.round(tree.species_confidence * 100)}% confidenza</div>` : ''}
            <div style="font-size:10px;color:#999;margin-top:4px">${new Date(tree.created_at).toLocaleDateString('it-IT')}</div>
          </div>
        `
        L.marker([tree.lat, tree.lng])
          .addTo(map)
          .bindPopup(popup)
      })

      // Fit map to markers if any
      if (trees.length > 0) {
        const bounds = L.latLngBounds(trees.map((t) => [t.lat, t.lng]))
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 })
      }
    })

    return () => {
      if (mapInstanceRef.current) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(mapInstanceRef.current as any).remove()
        mapInstanceRef.current = null
      }
    }
  }, [trees])

  return <div ref={mapRef} className="w-full h-full" />
}
