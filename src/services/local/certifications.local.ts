import type { CertificationsApi } from '../contracts'
import type { CertificationProgress, TR_Certificate } from '@/types/api'
import { fail, ok } from '@/types/api'
import { CERTIFICATION_LEVELS, levelById } from '@/lib/certifications'
import { loadDb, mutate } from './db'
import { sha256Hex, uid } from './storage'

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

async function makeCode(userId: string, levelId: string, issuedAt: Date) {
  const hex = await sha256Hex(`${userId}|${levelId}|${issuedAt.toISOString()}`)
  let out = ''
  for (let i = 0; i < 10; i++) out += ALPHABET[parseInt(hex.slice(i * 2, i * 2 + 2), 16) % ALPHABET.length]
  return `FT-${out}`
}

export const certificationsLocal: CertificationsApi = {
  async progress(userId) {
    const db = loadDb()
    const user = db.users.find((u) => u.id === userId)
    if (!user) return []
    const s = user.stats
    return CERTIFICATION_LEVELS.map((level): CertificationProgress => {
      const r = level.requirement
      const criteria = [
        { label: 'Vitesse (meilleur score)', current: s.bestWpm, target: r.wpm, unit: 'mots/min', done: s.bestWpm >= r.wpm },
        { label: 'Précision (meilleur score)', current: s.bestAccuracy, target: r.accuracy, unit: '%', done: s.bestAccuracy >= r.accuracy },
        { label: 'Tests réalisés', current: s.testsCompleted, target: r.tests, unit: 'tests', done: s.testsCompleted >= r.tests },
      ]
      const percent = Math.round((criteria.reduce((a, c) => a + Math.min(1, c.current / c.target), 0) / criteria.length) * 100)
      return {
        level, percent, criteria, eligible: criteria.every((c) => c.done),
        certificate: db.certificates.find((c) => c.userId === userId && c.levelId === level.id),
      }
    })
  },

  async claim(userId, levelId) {
    const level = levelById(levelId)
    if (!level) return fail('Niveau inconnu')
    const existing = loadDb().certificates.find((c) => c.userId === userId && c.levelId === level.id)
    if (existing) return ok(existing)
    const p = (await this.progress(userId)).find((x) => x.level.id === level.id)
    if (!p?.eligible) return fail("Les conditions de ce niveau ne sont pas encore remplies")
    const user = loadDb().users.find((u) => u.id === userId)!
    const issuedAt = new Date()
    const cert: TR_Certificate = {
      id: uid('cert_'), userId, userName: user.fullName, levelId: level.id, wpm: user.stats.bestWpm,
      accuracy: user.stats.bestAccuracy, testsCompleted: user.stats.testsCompleted, issuedAt, code: await makeCode(userId, level.id, issuedAt),
    }
    mutate((db) => db.certificates.push(cert))
    return ok(cert)
  },

  async listForUser(userId) {
    return loadDb().certificates.filter((c) => c.userId === userId).sort((a, b) => +b.issuedAt - +a.issuedAt)
  },

  async getById(id) {
    const c = loadDb().certificates.find((x) => x.id === id)
    return c ? ok(c) : fail('Certificat introuvable')
  },

  async verify(code) {
    const c = loadDb().certificates.find((x) => x.code === code.trim().toUpperCase())
    return c ? ok(c) : fail('Aucun certificat ne correspond à ce code')
  },
}
