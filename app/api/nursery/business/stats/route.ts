import { nurseryDb } from '@/lib/nursery-db'
import { verifyToken, getTokenFromRequest } from '@/lib/nursery-auth'

export async function GET(req: Request) {
  const token = getTokenFromRequest(req)
  if (!token) return Response.json({ error: 'Non autorizzato' }, { status: 401 })
  const payload = await verifyToken(token)
  if (!payload) return Response.json({ error: 'Token non valido' }, { status: 401 })
  try {
    const stats = await nurseryDb.plants.stats(payload.businessId)
    return Response.json(stats)
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Errore' }, { status: 500 })
  }
}
