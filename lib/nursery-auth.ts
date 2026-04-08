import { SignJWT, jwtVerify } from 'jose'

const SECRET = new TextEncoder().encode(process.env.NURSERY_JWT_SECRET ?? 'fallback-secret')

export async function signToken(payload: { businessId: string; email: string }): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(SECRET)
}

export async function verifyToken(token: string): Promise<{ businessId: string; email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET)
    return payload as { businessId: string; email: string }
  } catch {
    return null
  }
}

export function getTokenFromRequest(req: Request): string | null {
  const auth = req.headers.get('Authorization')
  return auth?.startsWith('Bearer ') ? auth.slice(7) : null
}
