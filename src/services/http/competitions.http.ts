import type { CompetitionsApi } from '../contracts'
import type { TR_Competition, UpcomingCompetition } from '@/types/api'
import { enc, get, list, post } from './client'

export const competitionsHttp: CompetitionsApi = {
  list: () => list<TR_Competition>('/competitions'),
  getById: (id) => get<TR_Competition>(`/competitions/${enc(id)}`),
  historyForUser: () => list<TR_Competition>('/competitions/history'),
  upcoming: () => list<UpcomingCompetition>('/competitions/mine/upcoming'),
  async canCreate() {
    const r = await get<{ allowed: boolean }>('/competitions/can-create')
    return r.success && r.data.allowed
  },
  create: (_userId, input) => post<TR_Competition>('/competitions', input),
  cancel: (_userId, id) => post<TR_Competition>(`/competitions/${enc(id)}/cancel`),
  join: (_userId, idOrCode) => post<TR_Competition>('/competitions/join', { idOrCode: idOrCode.trim() }),
  leave: (_userId, id) => post<TR_Competition>(`/competitions/${enc(id)}/leave`),
  begin: (_userId, id) => post<TR_Competition>(`/competitions/${enc(id)}/begin`),
  progress: (_userId, id, input) => post<TR_Competition>(`/competitions/${enc(id)}/progress`, input),
}
