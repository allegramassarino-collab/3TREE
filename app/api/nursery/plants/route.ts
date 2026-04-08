import { verifyToken, getTokenFromRequest } from '@/lib/nursery-auth'
import { nurseryDb } from '@/lib/nursery-db'
import { uploadImage } from '@/lib/nursery-storage'

async function auth(req: Request) {
  const token = getTokenFromRequest(req)
  if (!token) return null
  return verifyToken(token)
}

export async function GET(req: Request) {
  const payload = await auth(req)
  if (!payload) return Response.json({ error: 'Non autorizzato' }, { status: 401 })
  try {
    const { searchParams } = new URL(req.url)
    const filters: Record<string, string> = {}
    if (searchParams.get('category')) filters.category = searchParams.get('category')!
    if (searchParams.get('health_status')) filters.health_status = searchParams.get('health_status')!
    if (searchParams.get('availability_status')) filters.availability_status = searchParams.get('availability_status')!

    let plants = await nurseryDb.plants.list(payload.businessId, filters)
    const q = searchParams.get('q')?.toLowerCase()
    if (q) plants = plants.filter(p => p.name_common.toLowerCase().includes(q) || (p.name_scientific ?? '').toLowerCase().includes(q))
    return Response.json(plants)
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Errore' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const payload = await auth(req)
  if (!payload) return Response.json({ error: 'Non autorizzato' }, { status: 401 })
  try {
    const form = await req.formData()
    const dataStr = form.get('data') as string
    const data = dataStr ? JSON.parse(dataStr) : {}

    const imageUrls: string[] = []
    const files = form.getAll('images') as File[]
    for (const file of files) {
      if (file.size > 0) {
        const url = await uploadImage(Buffer.from(await file.arrayBuffer()), `plants/${payload.businessId}`)
        imageUrls.push(url)
      }
    }

    const plant = await nurseryDb.plants.create({
      ...data,
      business_id: payload.businessId,
      images: imageUrls,
      tags: data.tags ?? [],
    })
    return Response.json(plant, { status: 201 })
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Errore' }, { status: 500 })
  }
}
