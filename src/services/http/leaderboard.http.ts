import type { LeaderboardApi } from '../contracts'
import type { TR_LeaderboardEntry } from '@/types/api'
import { get, list } from './client'

export const leaderboardHttp: LeaderboardApi = {
  top: (limit = 10) => list<TR_LeaderboardEntry>(`/leaderboard?limit=${limit}`),
  async positionOf() {
    const r = await get<{ position: number }>('/leaderboard/me/position')
    return r.success ? r.data.position : 0
  },
}
