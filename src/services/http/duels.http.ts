import type { DuelsApi } from '../contracts'
import type { DuelView, MatchStatus } from '@/types/api'
import { enc, get, list, post } from './client'

export const duelsHttp: DuelsApi = {
  listLive: () => list<DuelView>('/duels/live'),
  listForUser: () => list<DuelView>('/duels'),
  incoming: () => list<DuelView>('/duels/incoming'),
  getById: (id) => get<DuelView>(`/duels/${enc(id)}`),
  challenge: (_userId, input) => post<DuelView>('/duels', input),
  respond: (duelId, _userId, accept) => post<DuelView>(`/duels/${enc(duelId)}/respond`, { accept }),
  cancel: (duelId) => post<DuelView>(`/duels/${enc(duelId)}/cancel`),
  queueJoin: (input) => post<MatchStatus>('/duels/matchmaking', input),
  queueStatus: () => get<MatchStatus>('/duels/matchmaking/status'),
  queueCancel: () => post<{ cancelled: true }>('/duels/matchmaking/cancel'),
  progress: (duelId, _userId, input) => post<DuelView>(`/duels/${enc(duelId)}/progress`, input),
}
