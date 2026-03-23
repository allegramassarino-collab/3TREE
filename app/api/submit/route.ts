import { NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(request: NextRequest) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  try {
    const formData = await request.formData()
    const photo = formData.get('photo') as File
    const lat = parseFloat(formData.get('lat') as string)
    const lng = parseFloat(formData.get('lng') as string)

    if (!photo || isNaN(lat) || isNaN(lng)) {
      return Response.json({ error: 'Dati mancanti' }, { status: 400 })
    }

    // 1. Upload photo to Supabase Storage
    const photoBytes = await photo.arrayBuffer()
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`

    const { error: uploadError } = await supabase.storage
      .from('tree-photos')
      .upload(fileName, photoBytes, { contentType: 'image/jpeg', upsert: false })

    if (uploadError) {
      return Response.json({ error: 'Errore upload foto' }, { status: 500 })
    }

    const { data: urlData } = supabase.storage.from('tree-photos').getPublicUrl(fileName)
    const photoUrl = urlData.publicUrl

    // 2. Identify species via PlantNet API
    const plantNetResult = await identifyWithPlantNet(photo)

    // 3. Save to database
    const { data: tree, error: dbError } = await supabase
      .from('trees')
      .insert({
        lat,
        lng,
        photo_url: photoUrl,
        species: plantNetResult?.species ?? null,
        species_confidence: plantNetResult?.confidence ?? null,
        common_name: plantNetResult?.common_name ?? null,
        status: 'approved', // auto-approve for MVP
      })
      .select()
      .single()

    if (dbError) {
      return Response.json({ error: 'Errore salvataggio dati' }, { status: 500 })
    }

    return Response.json({
      id: tree.id,
      species: tree.species ?? 'Sconosciuta',
      common_name: tree.common_name ?? 'Albero non identificato',
      confidence: tree.species_confidence ?? 0,
    })
  } catch {
    return Response.json({ error: 'Errore interno del server' }, { status: 500 })
  }
}

async function identifyWithPlantNet(photo: File) {
  const apiKey = process.env.PLANTNET_API_KEY
  if (!apiKey) return null

  try {
    const form = new FormData()
    form.append('images', photo)
    form.append('organs', 'auto')

    const res = await fetch(
      `https://my-api.plantnet.org/v2/identify/all?include-related-images=false&no-reject=false&nb-results=1&lang=it&api-key=${apiKey}`,
      { method: 'POST', body: form }
    )

    if (!res.ok) return null
    const data = await res.json()

    const best = data.results?.[0]
    if (!best) return null

    return {
      species: best.species?.scientificNameWithoutAuthor ?? null,
      common_name: best.species?.commonNames?.[0] ?? null,
      confidence: best.score ?? 0,
    }
  } catch {
    return null
  }
}
