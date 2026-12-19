import type { LeaderboardApi } from '../contracts'
import type { TR_LeaderboardEntry } from '@/types/users'
import { loadDb } from './db'

function ranked(): TR_LeaderboardEntry[] {
  return loadDb()
    .users.filter((u) => u.stats.testsCompleted > 0)
    .sort((a, b) => b.stats.bestWpm - a.stats.bestWpm || b.stats.bestAccuracy - a.stats.bestAccuracy)
    .map((u, i) => ({ userId: u.id, wpm: u.stats.bestWpm, accuracy: u.stats.bestAccuracy, rank: i + 1, lastUpdated: u.lastLogin, avatar: u.avatar, fullName: u.fullName }))
}

export const leaderboardLocal: LeaderboardApi = {
  async top(limit = 10) {
    return ranked().slice(0, limit)
  },
  async positionOf(userId) {
    return ranked().find((e) => e.userId === userId)?.rank ?? 0
  },
}
