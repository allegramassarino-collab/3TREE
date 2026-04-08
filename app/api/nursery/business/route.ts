import { nurseryDb } from '@/lib/nursery-db'
import { verifyToken, getTokenFromRequest } from '@/lib/nursery-auth'

async function auth(req: Request) {
  const token = getTokenFromRequest(req)
  if (!token) return null
  return verifyToken(token)
}

export async function GET(req: Request) {
  const payload = await auth(req)
  if (!payload) return Response.json({ error: 'Non autorizzato' }, { status: 401 })
  try {
    const business = await nurseryDb.business.findById(payload.businessId)
    if (!business) return Response.json({ error: 'Non trovato' }, { status: 404 })
    const { password_hash: _, ...safe } = business
    return Response.json(safe)
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Errore' }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  const payload = await auth(req)
  if (!payload) return Response.json({ error: 'Non autorizzato' }, { status: 401 })
  try {
    const { businessName, description, location, phone, website } = await req.json()
    const data: Record<string, string> = { updated_at: new Date().toISOString() }
    if (businessName) data.business_name = businessName
    if (description !== undefined) data.description = description
    if (location !== undefined) data.location = location
    if (phone !== undefined) data.phone = phone
    if (website !== undefined) data.website = website

    const updated = await nurseryDb.business.update(payload.businessId, data)
    const { password_hash: _, ...safe } = updated
    return Response.json(safe)
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Errore' }, { status: 500 })
  }
}
