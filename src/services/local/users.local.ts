import type { UsersApi } from '../contracts'
import { fail, ok } from '@/types/api'
import { mutate, publicUser, loadDb, SESSION_KEY } from './db'
import { rankForPoints } from './seed'
import { removeKey } from './storage'

const find = (id: string) => loadDb().users.find((u) => u.id === id && !u.isBot)

export const usersLocal: UsersApi = {
  async getById(userId) {
    const u = loadDb().users.find((x) => x.id === userId)
    return u ? ok(publicUser(u)) : fail('Utilisateur introuvable')
  },

  async updateProfile(userId, patch) {
    const u = find(userId)
    if (!u) return fail('Utilisateur introuvable')
    if (patch.fullName !== undefined && patch.fullName.trim().length < 2) return fail('Nom trop court')
    mutate(() => Object.assign(u, { ...patch, fullName: patch.fullName?.trim() ?? u.fullName, bio: (patch.bio ?? u.bio)?.slice(0, 280) }))
    return ok(publicUser(u))
  },

  async updatePreferences(userId, patch) {
    const u = find(userId)
    if (!u) return fail('Utilisateur introuvable')
    mutate(() => Object.assign(u.preferences, patch))
    return ok(publicUser(u))
  },

  async updatePrivacy(userId, patch) {
    const u = find(userId)
    if (!u) return fail('Utilisateur introuvable')
    mutate(() => Object.assign(u.privacy, patch))
    return ok(publicUser(u))
  },

  async recordTest(userId, { wpm, accuracy, mode }) {
    const u = find(userId)
    if (!u) return fail('Utilisateur introuvable')
    if (!Number.isFinite(wpm) || wpm < 0 || wpm > 400 || accuracy < 0 || accuracy > 100) return fail('Résultat invalide')
    mutate(() => {
      const s = u.stats
      const n = s.testsCompleted
      s.wpm = Math.round((s.wpm * n + wpm) / (n + 1))
      s.accuracy = Math.round((s.accuracy * n + accuracy) / (n + 1))
      s.testsCompleted = n + 1
      s.bestWpm = Math.max(s.bestWpm, wpm)
      s.bestAccuracy = Math.max(s.bestAccuracy, accuracy)
      // points : vitesse pondérée par la précision, bonus en duel/compétition
      s.points += Math.round((wpm * accuracy) / 100) * (mode === 'solo' ? 1 : 2)
      s.rank = rankForPoints(s.points)
    })
    return ok(publicUser(u))
  },

  async deleteAccount(userId) {
    if (!find(userId)) return fail('Utilisateur introuvable')
    mutate((db) => {
      db.users = db.users.filter((u) => u.id !== userId)
      db.certificates = db.certificates.filter((c) => c.userId !== userId)
      db.duels = db.duels.filter((d) => d.player1 !== userId && d.player2 !== userId)
    })
    removeKey(SESSION_KEY)
    return ok({ deleted: true as const })
  },
}
