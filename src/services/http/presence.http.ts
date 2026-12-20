import type { PresenceApi } from '../contracts'
import type { OnlineUser } from '@/types/api'
import { del, list, post } from './client'

export const presenceHttp: PresenceApi = {
  async heartbeat() { await post('/presence/heartbeat') },
  async leave() { await del('/presence') },
  listOnline: () => list<OnlineUser>('/presence/online'),
}
