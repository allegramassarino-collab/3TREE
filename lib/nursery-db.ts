// Supabase queries per la sezione vivaio
const URL  = process.env.NEXT_PUBLIC_SUPABASE_URL!
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const SVC  = process.env.SUPABASE_SERVICE_ROLE_KEY!

function headers(role: 'anon' | 'service' = 'service') {
  const key = role === 'service' ? SVC : ANON
  return { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=representation' }
}

async function q<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${URL}/rest/v1/${path}`, { ...options, headers: { ...headers(), ...(options.headers as Record<string,string> ?? {}) } })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message ?? data.error ?? 'DB error')
  return data as T
}

export type NurseryBusiness = {
  id: string; email: string; password_hash: string
  business_name: string; slug: string; description?: string
  location?: string; phone?: string; website?: string
  logo_url?: string; cover_image_url?: string
  is_verified: boolean; created_at: string; updated_at: string
}

export type NurseryPlant = {
  id: string; business_id: string
  name_common: string; name_scientific?: string; description?: string
  family?: string; category: string; health_status: string; health_notes?: string
  price?: number; price_unit: string; availability_status: string
  quantity_available?: number; images: string[]; care_instructions?: string
  tags: string[]; ai_confidence?: number; created_at: string; updated_at: string
}

// Business
export const nurseryDb = {
  business: {
    findByEmail: (email: string) =>
      q<NurseryBusiness[]>(`nursery_businesses?email=eq.${encodeURIComponent(email)}&limit=1`)
        .then(r => r[0] ?? null),
    findBySlug: (slug: string) =>
      q<NurseryBusiness[]>(`nursery_businesses?slug=eq.${encodeURIComponent(slug)}&limit=1`)
        .then(r => r[0] ?? null),
    findById: (id: string) =>
      q<NurseryBusiness[]>(`nursery_businesses?id=eq.${id}&limit=1`)
        .then(r => r[0] ?? null),
    create: (data: Partial<NurseryBusiness>) =>
      q<NurseryBusiness[]>('nursery_businesses', { method: 'POST', body: JSON.stringify(data) })
        .then(r => r[0]),
    update: (id: string, data: Partial<NurseryBusiness>) =>
      q<NurseryBusiness[]>(`nursery_businesses?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify(data) })
        .then(r => r[0]),
  },
  plants: {
    list: (businessId: string, filters: Record<string, string> = {}) => {
      let qs = `nursery_plants?business_id=eq.${businessId}&order=created_at.desc`
      if (filters.category) qs += `&category=eq.${filters.category}`
      if (filters.health_status) qs += `&health_status=eq.${filters.health_status}`
      if (filters.availability_status) qs += `&availability_status=eq.${filters.availability_status}`
      return q<NurseryPlant[]>(qs)
    },
    findById: (id: string) =>
      q<NurseryPlant[]>(`nursery_plants?id=eq.${id}&limit=1`).then(r => r[0] ?? null),
    publicList: (businessId: string) =>
      q<NurseryPlant[]>(`nursery_plants?business_id=eq.${businessId}&availability_status=neq.OUT_OF_STOCK&order=created_at.desc`),
    create: (data: Partial<NurseryPlant>) =>
      q<NurseryPlant[]>('nursery_plants', { method: 'POST', body: JSON.stringify(data) }).then(r => r[0]),
    update: (id: string, data: Partial<NurseryPlant>) =>
      q<NurseryPlant[]>(`nursery_plants?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify(data) }).then(r => r[0]),
    delete: (id: string) =>
      q<void>(`nursery_plants?id=eq.${id}`, { method: 'DELETE' }),
    stats: async (businessId: string) => {
      const plants = await q<NurseryPlant[]>(`nursery_plants?business_id=eq.${businessId}&select=health_status,availability_status`)
      return {
        total: plants.length,
        available: plants.filter(p => p.availability_status === 'AVAILABLE').length,
        lowStock: plants.filter(p => p.availability_status === 'LOW_STOCK').length,
        needsAttention: plants.filter(p => p.health_status === 'NEEDS_ATTENTION').length,
        critical: plants.filter(p => p.health_status === 'CRITICAL').length,
      }
    },
  },
}
