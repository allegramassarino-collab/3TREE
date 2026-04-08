import bcrypt from 'bcryptjs'
import { nurseryDb } from '@/lib/nursery-db'
import { signToken } from '@/lib/nursery-auth'

function slugify(text: string): string {
  return text.toLowerCase().trim()
    .replace(/[àáâãäå]/g, 'a').replace(/[èéêë]/g, 'e')
    .replace(/[ìíîï]/g, 'i').replace(/[òóôõö]/g, 'o').replace(/[ùúûü]/g, 'u')
    .replace(/ç/g, 'c').replace(/ñ/g, 'n')
    .replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-')
}

export async function POST(req: Request) {
  try {
    const { email, password, businessName, description, location, phone, website } = await req.json()
    if (!email || !password || !businessName) return Response.json({ error: 'Campi obbligatori mancanti' }, { status: 400 })
    if (password.length < 8) return Response.json({ error: 'Password minimo 8 caratteri' }, { status: 400 })

    const existing = await nurseryDb.business.findByEmail(email)
    if (existing) return Response.json({ error: 'Email già registrata' }, { status: 400 })

    const passwordHash = await bcrypt.hash(password, 12)
    let slug = slugify(businessName)
    const taken = await nurseryDb.business.findBySlug(slug)
    if (taken) slug = `${slug}-${Date.now().toString(36)}`

    const business = await nurseryDb.business.create({
      email, password_hash: passwordHash, business_name: businessName,
      slug, description, location, phone, website,
    })
    const token = await signToken({ businessId: business.id, email: business.email })
    const { password_hash: _, ...safe } = business
    return Response.json({ token, business: safe }, { status: 201 })
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : 'Errore server' }, { status: 500 })
  }
}
