import type { CompetitionsApi } from '../contracts'
import { fail, ok } from '@/types/api'
import type { TR_Competition } from '@/types/users'
import { loadDb, mutate } from './db'
import { uid } from './storage'
import { usersLocal } from './users.local'

const TEXT_IDS = ['technologie/ia', 'culture/cinema', 'science/astronomie', 'technologie/cloud']

/** Le statut découle toujours de l'heure courante (sauf annulation). */
function withStatus(c: TR_Competition): TR_Competition {
  if (c.status === 'cancelled') return c
  const now = Date.now()
  const status = now < +c.startTime ? 'upcoming' : now < +c.endTime ? 'in-progress' : 'completed'
  return { ...c, status }
}

const code = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('')

export const competitionsLocal: CompetitionsApi = {
  async list() {
    return loadDb().competitions.map(withStatus).filter((c) => c.settings.isPublic).sort((a, b) => +a.startTime - +b.startTime)
  },

  async getById(id) {
    const c = loadDb().competitions.find((x) => x.id === id)
    return c ? ok(withStatus(c)) : fail('Compétition introuvable')
  },

  async historyForUser(userId) {
    return loadDb()
      .competitions.map(withStatus)
      .filter((c) => c.status === 'completed' && (c.participants.includes(userId) || c.creator === userId))
      .sort((a, b) => +b.endTime - +a.endTime)
  },

  async create(userId, i) {
    if (i.name.trim().length < 3) return fail('Donne un titre à ta compétition (3 caractères minimum)')
    const start = new Date(i.startTime)
    if (Number.isNaN(+start)) return fail('Date de début invalide')
    if (+start < Date.now() - 60_000) return fail('La date de début doit être dans le futur')
    const c = mutate((db) => {
      const created: TR_Competition = {
        id: uid('c_'), name: i.name.trim(), description: i.description?.trim(), creator: userId, participants: [userId], status: 'upcoming',
        startTime: start, endTime: new Date(+start + i.durationSec * 1000), textId: TEXT_IDS[Math.floor(Math.random() * TEXT_IDS.length)], results: [],
        settings: { isPublic: !i.isPrivate, maxParticipants: i.maxParticipants || undefined }, categories: [i.category], tags: i.prize ? [i.prize] : [], code: code(),
      }
      db.competitions.push(created)
      return created
    })
    return ok(c)
  },

  async join(userId, idOrCode) {
    const key = idOrCode.trim()
    const c = loadDb().competitions.find((x) => x.id === key || x.code === key.toUpperCase())
    if (!c) return fail('Compétition introuvable')
    const cur = withStatus(c)
    if (cur.status === 'completed' || cur.status === 'cancelled') return fail('Cette compétition est terminée')
    if (c.participants.includes(userId)) return ok(cur)
    const max = c.settings.maxParticipants
    if (max && c.participants.length >= max) return fail('Cette compétition est complète')
    mutate(() => c.participants.push(userId))
    return ok(withStatus(c))
  },

  async submitResult(id, userId, { wpm, accuracy }) {
    const c = loadDb().competitions.find((x) => x.id === id)
    if (!c) return fail('Compétition introuvable')
    if (!c.participants.includes(userId)) return fail("Tu n'es pas inscrit à cette compétition")
    mutate(() => {
      c.results = c.results.filter((r) => r.userId !== userId)
      c.results.push({ userId, wpm, accuracy, position: 0 })
      c.results.sort((a, b) => b.wpm - a.wpm).forEach((r, i) => (r.position = i + 1))
    })
    await usersLocal.recordTest(userId, { wpm, accuracy, mode: 'competition' })
    return ok(withStatus(c))
  },
}
