import { nurseryDb } from '@/lib/nursery-db'

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  try {
    const business = await nurseryDb.business.findBySlug(slug)
    if (!business) return Response.json({ error: 'Vivaio non trovato' }, { status: 404 })

    const plants = await nurseryDb.plants.list(business.id, { availability_status: 'AVAILABLE' })
    return Response.json({ business, plants })
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Errore' }, { status: 500 })
  }
}
