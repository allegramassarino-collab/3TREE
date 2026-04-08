import Anthropic from '@anthropic-ai/sdk'
import { verifyToken, getTokenFromRequest } from '@/lib/nursery-auth'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: Request) {
  const token = getTokenFromRequest(req)
  const payload = token ? await verifyToken(token) : null
  if (!payload) return Response.json({ error: 'Non autorizzato' }, { status: 401 })
  try {
    const form = await req.formData()
    const file = form.get('image') as File | null
    if (!file) return Response.json({ error: 'Nessuna immagine' }, { status: 400 })

    const buffer = Buffer.from(await file.arrayBuffer())
    const base64 = buffer.toString('base64')
    const mediaType = (file.type || 'image/jpeg') as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp'

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
          { type: 'text', text: `Analyze this plant photo. Return ONLY a JSON object with these fields:
name_common, name_scientific, family, category (one of: TREE/SHRUB/FLOWER/SUCCULENT/FRUIT/AROMATIC/OTHER),
description (2-3 sentences in Italian), health_status (EXCELLENT/GOOD/FAIR/NEEDS_ATTENTION/CRITICAL),
health_notes (what you observe about the plant health from the photo, in Italian),
care_instructions (brief, 2-3 sentences in Italian), confidence_score (0 to 1).
No markdown, no explanation, only valid JSON.` },
        ],
      }],
    })
    const text = message.content[0].type === 'text' ? message.content[0].text : ''
    const match = text.match(/\{[\s\S]*\}/)
    if (!match) return Response.json({ error: 'AI non ha restituito JSON valido' }, { status: 500 })
    return Response.json(JSON.parse(match[0]))
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Analisi AI fallita' }, { status: 500 })
  }
}
