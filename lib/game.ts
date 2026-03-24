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

// ── ACHIEVEMENT SYSTEM ───────────────────────────────────────────────────────

export type Achievement = {
  id: string
  icon: string
  title: string
  description: string
  color: string
  bgColor: string
  // Funzione che ritorna true se sbloccato, data le stats utente
  check: (stats: AchievementStats) => boolean
}

export type AchievementStats = {
  totalTrees: number
  identifiedTrees: number   // con species non null
  streak: number
  maxDailyTrees: number     // massimo alberi in un singolo giorno
  maxHealthScore: number    // punteggio salute massimo trovato
  todayTrees: number
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_tree',
    icon: '🌱',
    title: 'Primo Passo',
    description: 'Hai censito il tuo primo albero!',
    color: '#16a34a',
    bgColor: '#f0fdf4',
    check: s => s.totalTrees >= 1,
  },
  {
    id: 'five_trees',
    icon: '🌿',
    title: 'Mano Verde',
    description: '5 alberi censiti',
    color: '#15803d',
    bgColor: '#dcfce7',
    check: s => s.totalTrees >= 5,
  },
  {
    id: 'ten_trees',
    icon: '🌳',
    title: 'Arboricoltore',
    description: '10 alberi censiti',
    color: '#166534',
    bgColor: '#bbf7d0',
    check: s => s.totalTrees >= 10,
  },
  {
    id: 'twenty_five_trees',
    icon: '🏕️',
    title: 'Guardiano del Bosco',
    description: '25 alberi censiti',
    color: '#14532d',
    bgColor: '#86efac',
    check: s => s.totalTrees >= 25,
  },
  {
    id: 'fifty_trees',
    icon: '🏆',
    title: 'Custode della Foresta',
    description: '50 alberi censiti — sei leggendario!',
    color: '#b45309',
    bgColor: '#fef3c7',
    check: s => s.totalTrees >= 50,
  },
  {
    id: 'first_species',
    icon: '🔬',
    title: 'Naturalista',
    description: 'L\'AI ha identificato la specie di un tuo albero',
    color: '#0369a1',
    bgColor: '#e0f2fe',
    check: s => s.identifiedTrees >= 1,
  },
  {
    id: 'ten_species',
    icon: '📚',
    title: 'Botanico',
    description: '10 alberi con specie identificata',
    color: '#1d4ed8',
    bgColor: '#dbeafe',
    check: s => s.identifiedTrees >= 10,
  },
  {
    id: 'streak_3',
    icon: '🔥',
    title: 'Costante',
    description: '3 giorni di attività consecutivi',
    color: '#dc2626',
    bgColor: '#fee2e2',
    check: s => s.streak >= 3,
  },
  {
    id: 'streak_7',
    icon: '⚡',
    title: 'Instancabile',
    description: '7 giorni di attività consecutivi',
    color: '#7c3aed',
    bgColor: '#ede9fe',
    check: s => s.streak >= 7,
  },
  {
    id: 'daily_5',
    icon: '🚀',
    title: 'Maratoneta',
    description: '5 alberi in un solo giorno',
    color: '#0891b2',
    bgColor: '#cffafe',
    check: s => s.maxDailyTrees >= 5,
  },
  {
    id: 'health_champion',
    icon: '💚',
    title: 'Guardiano della Salute',
    description: 'Trovato un albero in perfetta salute (9+/10)',
    color: '#047857',
    bgColor: '#d1fae5',
    check: s => s.maxHealthScore >= 9,
  },
  {
    id: 'daily_goal',
    icon: '🎯',
    title: 'Obiettivo Centrato',
    description: 'Raggiunto l\'obiettivo giornaliero di 5 alberi',
    color: '#9333ea',
    bgColor: '#faf5ff',
    check: s => s.todayTrees >= 5,
  },
]

export function computeAchievementStats(
  trees: { species: string | null; details?: { health_score?: number | null } | null }[],
): AchievementStats {
  const streak = getStreak()
  const todayTrees = getTodaySubmissions()

  // Max alberi in un singolo giorno dalla daily_log
  let maxDailyTrees = todayTrees
  if (typeof window !== 'undefined') {
    const log: string[] = JSON.parse(localStorage.getItem('3tree_daily_log') || '[]')
    const byDay: Record<string, number> = {}
    for (const ts of log) {
      const day = new Date(ts).toDateString()
      byDay[day] = (byDay[day] ?? 0) + 1
    }
    maxDailyTrees = Math.max(todayTrees, ...Object.values(byDay), 0)
  }

  const maxHealthScore = trees.reduce((max, t) => {
    const hs = t.details?.health_score ?? 0
    return hs > max ? hs : max
  }, 0)

  return {
    totalTrees: trees.length,
    identifiedTrees: trees.filter(t => t.species).length,
    streak,
    maxDailyTrees,
    maxHealthScore,
    todayTrees,
  }
}

export function getUnlockedAchievements(stats: AchievementStats): Achievement[] {
  return ACHIEVEMENTS.filter(a => a.check(stats))
}

export function getLockedAchievements(stats: AchievementStats): Achievement[] {
  return ACHIEVEMENTS.filter(a => !a.check(stats))
}
