import { NextRequest } from 'next/server'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const photo = formData.get('photo') as File
    const lat = parseFloat(formData.get('lat') as string)
    const lng = parseFloat(formData.get('lng') as string)
    const userId = (formData.get('user_id') as string) || null
    const nickname = (formData.get('nickname') as string) || null

    if (!photo || isNaN(lat) || isNaN(lng)) {
      return Response.json({ error: 'Dati mancanti' }, { status: 400 })
    }

    const analysis = await analyzeTree(photo)

    const dbRes = await fetch(`${SUPABASE_URL}/rest/v1/trees`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'apikey': SUPABASE_KEY,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation',
      },
      body: JSON.stringify({
        lat,
        lng,
        photo_url: '',
        species: analysis?.species ?? null,
        species_confidence: analysis?.confidence ?? null,
        common_name: analysis?.common_name ?? null,
        status: 'approved',
        submitted_by: userId ?? nickname ?? null,
        details: analysis?.details ?? null,
      }),
    })

    if (!dbRes.ok) {
      const err = await dbRes.text()
      return Response.json({ error: `Errore salvataggio dati: ${err}` }, { status: 500 })
    }

    const [tree] = await dbRes.json()

    return Response.json({
      id: tree.id,
      species: tree.species ?? 'Sconosciuta',
      common_name: tree.common_name ?? 'Albero non identificato',
      confidence: tree.species_confidence ?? 0,
      details: tree.details ?? null,
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return Response.json({ error: `Errore interno: ${msg}` }, { status: 500 })
  }
}

async function analyzeTree(photo: File) {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return null

  try {
    const photoBytes = await photo.arrayBuffer()
    const base64 = Buffer.from(photoBytes).toString('base64')
    const supported = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    const mediaType = (supported.includes(photo.type) ? photo.type : 'image/jpeg') as 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif'

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1500,
        system: 'Sei un arboricoltore esperto e botanico con 20 anni di esperienza nel riconoscimento, classificazione e cura degli alberi in Italia ed Europa. Le tue analisi sono precise, dettagliate e praticamente utili. Rispondi sempre in italiano.',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
              {
                type: 'text',
                text: `Analizza questa immagine come arboricoltore esperto. Estrai il massimo di informazioni botaniche e ecologiche possibile. Rispondi con SOLO un oggetto JSON valido (senza markdown, senza testo aggiuntivo):
{
  "species": "nome scientifico completo (Genere specie) o null se non identificabile",
  "common_name": "nome comune in italiano o null",
  "confidence": 0.0-1.0,
  "details": {
    "family": "famiglia botanica (es. Pinaceae, Fagaceae) o null",
    "leaf_type": "descrizione foglie (forma, colore, disposizione) o null",
    "bark_type": "descrizione corteccia (texture, colore, pattern) o null",
    "shape": "portamento dell'albero (colonnare|espanso|piramidale|piangente|globoso) o null",
    "health": "ottimo|buono|discreto|scarso o null",
    "health_score": numero 1-10 o null,
    "health_notes": "problemi visibili (malattie, parassiti, stress idrico, danni) o null",
    "recommendations": ["consiglio pratico 1", "consiglio pratico 2"],
    "estimated_age": "giovane (0-15 anni)|adulto (15-50 anni)|maturo (50-150 anni)|secolare (>150 anni) o null",
    "environment": "urbano|boschivo|rurale|costiero|montano|ripario o null",
    "height_estimate": "stima altezza in metri (es. '8-12 metri') o null",
    "fruits_flowers": "descrizione frutti o fiori visibili o null",
    "ecological_role": "ruolo ecologico breve (es. 'Specie chiave per fauna locale, sequestra circa X kg CO2/anno') o null",
    "interesting_fact": "curiosità interessante sull'albero in 1-2 frasi o null",
    "protection_status": "comune|protetto|raro|endemico|invasivo|null",
    "wood_type": "tenero|semiduro|duro|molto duro o null",
    "similar_species": ["specie simile 1 con cui può essere confusa", "specie simile 2"] o [],
    "carbon_capture": "stima sequestro CO2 (es. 'circa 22 kg/anno') o null"
  }
}
Se nell'immagine non è visibile un albero: species null, common_name null, confidence 0, tutti i details null.`,
              },
            ],
          },
        ],
      }),
    })

    if (!res.ok) {
      console.error('Claude API error:', await res.text())
      return null
    }
    const data = await res.json()
    const text = data.content?.[0]?.text ?? ''
    const match = text.match(/\{[\s\S]*\}/)
    if (!match) return null
    const parsed = JSON.parse(match[0])
    return {
      species: parsed.species ?? null,
      common_name: parsed.common_name ?? null,
      confidence: parsed.confidence ?? 0,
      details: parsed.details ?? null,
    }
  } catch {
    return null
  }
}
