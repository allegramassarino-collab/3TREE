import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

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
}
