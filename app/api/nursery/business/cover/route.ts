import { verifyToken, getTokenFromRequest } from '@/lib/nursery-auth'
import { nurseryDb } from '@/lib/nursery-db'
import { uploadImage } from '@/lib/nursery-storage'

export async function POST(req: Request) {
  const token = getTokenFromRequest(req)
  const payload = token ? await verifyToken(token) : null
  if (!payload) return Response.json({ error: 'Non autorizzato' }, { status: 401 })
  try {
    const form = await req.formData()
    const file = form.get('image') as File | null
    if (!file) return Response.json({ error: 'Nessuna immagine' }, { status: 400 })
    const buffer = Buffer.from(await file.arrayBuffer())
    const url = await uploadImage(buffer, 'covers')
    await nurseryDb.business.update(payload.businessId, { cover_image_url: url })
    return Response.json({ url })
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Upload fallito' }, { status: 500 })
  }
}
