import type { PresenceApi } from '../contracts'
import type { OnlineUser } from '@/types/api'
import { loadDb } from './db'
import { readJson, writeJson } from './storage'

const KEY = 'ft:presence'
/** Un joueur est « en ligne » s'il a émis un signal il y a moins de 45 s. */
const TTL = 45_000

type Map = Record<string, number>
const read = () => readJson<Map>(KEY) ?? {}

export const presenceLocal: PresenceApi = {
  async heartbeat(userId) {
    const m = read()
    const now = Date.now()
    for (const k of Object.keys(m)) if (now - m[k] > TTL * 4) delete m[k]
    m[userId] = now
    writeJson(KEY, m)
  },

  async leave(userId) {
    const m = read()
    delete m[userId]
    writeJson(KEY, m)
  },

  async listOnline(excludeUserId) {
    const m = read()
    const now = Date.now()
    return loadDb()
      .users.filter((u) => u.id !== excludeUserId && (u.isBot || (m[u.id] && now - m[u.id] < TTL)))
      .map((u): OnlineUser => ({
        id: u.id, username: u.username, playerCode: u.playerCode, fullName: u.fullName, rank: u.stats.rank, bestWpm: u.stats.bestWpm, simulated: !!u.isBot,
      }))
      .sort((a, b) => Number(a.simulated) - Number(b.simulated) || b.bestWpm - a.bestWpm)
  },
}
