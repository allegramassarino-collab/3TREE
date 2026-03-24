import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type TreeDetails = {
  family?: string | null
  leaf_type?: string | null
  bark_type?: string | null
  shape?: string | null
  health?: string | null
  health_score?: number | null
  health_notes?: string | null
  recommendations?: string[] | null
  estimated_age?: string | null
  environment?: string | null
  height_estimate?: string | null
  fruits_flowers?: string | null
  // Campi estesi
  ecological_role?: string | null
  interesting_fact?: string | null
  protection_status?: string | null
  wood_type?: string | null
  similar_species?: string[] | null
  carbon_capture?: string | null
}

export type Tree = {
  id: string
  lat: number
  lng: number
  photo_url: string
  species: string | null
  species_confidence: number | null
  common_name: string | null
  status: 'pending' | 'approved' | 'rejected'
  submitted_by: string | null
  created_at: string
  details?: TreeDetails | null
}
