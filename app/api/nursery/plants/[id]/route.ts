import { verifyToken, getTokenFromRequest } from '@/lib/nursery-auth'
import { nurseryDb } from '@/lib/nursery-db'
import { uploadImage, deleteImage } from '@/lib/nursery-storage'

async function auth(req: Request) {
  const token = getTokenFromRequest(req)
  if (!token) return null
  return verifyToken(token)
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    const plant = await nurseryDb.plants.findById(id)
    if (!plant) return Response.json({ error: 'Pianta non trovata' }, { status: 404 })
    return Response.json(plant)
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Errore' }, { status: 500 })
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await auth(req)
  if (!payload) return Response.json({ error: 'Non autorizzato' }, { status: 401 })
  try {
    const existing = await nurseryDb.plants.findById(id)
    if (!existing) return Response.json({ error: 'Pianta non trovata' }, { status: 404 })
    if (existing.business_id !== payload.businessId) return Response.json({ error: 'Non autorizzato' }, { status: 403 })

    const form = await req.formData()
    const dataStr = form.get('data') as string
    const data = dataStr ? JSON.parse(dataStr) : {}

    const newImageUrls: string[] = []
    const files = form.getAll('images') as File[]
    for (const file of files) {
      if (file.size > 0) {
        const url = await uploadImage(Buffer.from(await file.arrayBuffer()), `plants/${payload.businessId}`)
        newImageUrls.push(url)
      }
    }

    const keepImages = data.keep_images ?? existing.images ?? []
    const allImages = [...keepImages, ...newImageUrls]

    const updated = await nurseryDb.plants.update(id, {
      ...data,
      images: allImages,
      tags: data.tags ?? existing.tags ?? [],
    })
    return Response.json(updated)
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Errore' }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await auth(req)
  if (!payload) return Response.json({ error: 'Non autorizzato' }, { status: 401 })
  try {
    const existing = await nurseryDb.plants.findById(id)
    if (!existing) return Response.json({ error: 'Pianta non trovata' }, { status: 404 })
    if (existing.business_id !== payload.businessId) return Response.json({ error: 'Non autorizzato' }, { status: 403 })

    if (existing.images?.length) {
      for (const url of existing.images) {
        try { await deleteImage(url) } catch {}
      }
    }

    await nurseryDb.plants.delete(id)
    return Response.json({ success: true })
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Errore' }, { status: 500 })
  }
}
