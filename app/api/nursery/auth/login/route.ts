import bcrypt from 'bcryptjs'
import { nurseryDb } from '@/lib/nursery-db'
import { signToken } from '@/lib/nursery-auth'

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()
    if (!email || !password) return Response.json({ error: 'Email e password obbligatorie' }, { status: 400 })

    const business = await nurseryDb.business.findByEmail(email)
    if (!business) return Response.json({ error: 'Credenziali non valide' }, { status: 401 })

    const valid = await bcrypt.compare(password, business.password_hash)
    if (!valid) return Response.json({ error: 'Credenziali non valide' }, { status: 401 })

    const token = await signToken({ businessId: business.id, email: business.email })
    const { password_hash: _, ...safe } = business
    return Response.json({ token, business: safe })
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Errore server' }, { status: 500 })
  }
}
