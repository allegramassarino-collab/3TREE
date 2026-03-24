export type Rank = {
  name: string
  icon: string
  minTrees: number
  color: string
}

export const RANKS: Rank[] = [
  { name: 'Germoglio',           icon: '🌱', minTrees: 0,  color: '#86efac' },
  { name: 'Virgulto',            icon: '🌿', minTrees: 3,  color: '#4ade80' },
  { name: 'Arboricoltore',       icon: '🌳', minTrees: 10, color: '#22c55e' },
  { name: 'Guardiano del Bosco', icon: '🏕️', minTrees: 25, color: '#16a34a' },
  { name: 'Custode della Foresta', icon: '🏆', minTrees: 50, color: '#fbbf24' },
]

export function getRank(treeCount: number): Rank {
  let rank = RANKS[0]
  for (const r of RANKS) {
    if (treeCount >= r.minTrees) rank = r
  }
  return rank
}

export function getNextRank(treeCount: number): Rank | null {
  for (const r of RANKS) {
    if (treeCount < r.minTrees) return r
  }
  return null
}

export function calcPoints(trees: { species: string | null }[]): number {
  return trees.reduce((sum, t) => sum + (t.species ? 15 : 5), 0)
}

export function pointsForSubmission(species: string | null): number {
  return species ? 15 : 5
}

export function progressToNext(treeCount: number): number {
  const next = getNextRank(treeCount)
  if (!next) return 100
  const current = getRank(treeCount)
  const range = next.minTrees - current.minTrees
  const progress = treeCount - current.minTrees
  return Math.round((progress / range) * 100)
}

// ── OFFERTE GIORNALIERE ──────────────────────────────────────────────────────

export type DailyOffer = {
  id: string
  title: string
  description: string
  partner: string
  icon: string
  requiredDaily: number
  code?: string
  color: string
  bgColor: string
}

export const DAILY_OFFERS: DailyOffer[] = [
  {
    id: 'vivaio10',
    title: '10% al Vivaio',
    description: 'Sconto del 10% su piante e accessori nei vivai partner di 3TREE',
    partner: 'Vivai GreenLife',
    icon: '🌿',
    requiredDaily: 1,
    code: 'TREE10',
    color: '#16a34a',
    bgColor: '#f0fdf4',
  },
  {
    id: 'guide30',
    title: 'Visita guidata -30%',
    description: 'Sconto del 30% sulle visite guidate ai parchi botanici e riserve naturali partner',
    partner: 'Parks & Nature Italia',
    icon: '🏕️',
    requiredDaily: 3,
    code: 'FOREST30',
    color: '#d97706',
    bgColor: '#fffbeb',
  },
  {
    id: 'adopt',
    title: 'Adotta un Albero',
    description: 'Dai un nome personalizzato a uno degli alberi che hai censito oggi sulla mappa pubblica',
    partner: '3TREE',
    icon: '🌳',
    requiredDaily: 5,
    color: '#7c3aed',
    bgColor: '#f5f3ff',
  },
  {
    id: 'badge',
    title: 'Badge Guardiano del Giorno',
    description: 'Ottieni il badge esclusivo "Guardiano della Giornata" visibile in classifica',
    partner: '3TREE',
    icon: '🏆',
    requiredDaily: 7,
    color: '#b45309',
    bgColor: '#fef3c7',
  },
]

// ── TRACKING GIORNALIERO (localStorage) ─────────────────────────────────────

export function getTodaySubmissions(): number {
  if (typeof window === 'undefined') return 0
  const log: string[] = JSON.parse(localStorage.getItem('3tree_daily_log') || '[]')
  const today = new Date().toDateString()
  return log.filter(ts => new Date(ts).toDateString() === today).length
}

export function recordSubmission(): void {
  if (typeof window === 'undefined') return
  const log: string[] = JSON.parse(localStorage.getItem('3tree_daily_log') || '[]')
  log.push(new Date().toISOString())
  // Tieni solo gli ultimi 30 giorni
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000
  const filtered = log.filter(ts => new Date(ts).getTime() > cutoff)
  localStorage.setItem('3tree_daily_log', JSON.stringify(filtered))
}

export function getStreak(): number {
  if (typeof window === 'undefined') return 0
  const log: string[] = JSON.parse(localStorage.getItem('3tree_daily_log') || '[]')
  if (log.length === 0) return 0

  const days = new Set(log.map(ts => new Date(ts).toDateString()))
  let streak = 0
  const today = new Date()

  for (let i = 0; i < 365; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    if (days.has(d.toDateString())) {
      streak++
    } else if (i === 0) {
      // oggi non ancora inviato, conta da ieri
      continue
    } else {
      break
    }
  }

  return streak
}

export function getDailyGoal(): number {
  return 5 // obiettivo standard alberi al giorno
}
