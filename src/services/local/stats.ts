import type { StoredUser } from './db'
import { rankForPoints } from './seed'

/** Met à jour les statistiques d'un joueur après une partie (solo, duel ou compétition). */
export function applyResult(u: StoredUser, wpm: number, accuracy: number, bonusPoints = 0) {
  const s = u.stats
  const n = s.testsCompleted
  s.wpm = Math.round((s.wpm * n + wpm) / (n + 1))
  s.accuracy = Math.round((s.accuracy * n + accuracy) / (n + 1))
  s.testsCompleted = n + 1
  s.bestWpm = Math.max(s.bestWpm, wpm)
  s.bestAccuracy = Math.max(s.bestAccuracy, accuracy)
  s.points += Math.round((wpm * accuracy) / 100) + bonusPoints
  s.rank = rankForPoints(s.points)
}
