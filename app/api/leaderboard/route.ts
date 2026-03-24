import { NextResponse } from 'next/server'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function GET() {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/trees?select=submitted_by,species&status=eq.approved&submitted_by=not.is.null`,
    { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } }
  )

  if (!res.ok) return NextResponse.json([], { status: 200 })

  const trees: { submitted_by: string; species: string | null }[] = await res.json()

  const map = new Map<string, { trees: number; points: number }>()
  for (const t of trees) {
    const key = t.submitted_by
    const prev = map.get(key) ?? { trees: 0, points: 0 }
    map.set(key, {
      trees: prev.trees + 1,
      points: prev.points + (t.species ? 15 : 5),
    })
  }

  const leaderboard = Array.from(map.entries())
    .map(([id, stats]) => ({ id, ...stats }))
    .sort((a, b) => b.points - a.points)
    .slice(0, 20)

  return NextResponse.json(leaderboard)
}
