import type { AuthApi } from '../contracts'
import { fail, ok } from '@/types/api'
import { loadDb, mutate, publicUser, SESSION_KEY } from './db'
import { emptyUser } from './seed'
import { readJson, removeKey, sha256Hex, uid, writeJson } from './storage'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const authLocal: AuthApi = {
  async register({ email, password, fullName }) {
    const mail = email.trim().toLowerCase()
    if (!EMAIL_RE.test(mail)) return fail('Email invalide')
    if (password.length < 6) return fail('Le mot de passe doit contenir au moins 6 caractères')
    if (fullName.trim().length < 2) return fail('Indique ton nom complet')
    if (loadDb().users.some((u) => u.email === mail)) return fail('Cet email est déjà utilisé')

    const salt = uid('s')
    const passwordHash = await sha256Hex(salt + password)
    const user = mutate((db) => {
      const created = { ...emptyUser(uid('u_'), mail, fullName.trim()), passwordHash, salt }
      db.users.push(created)
      return created
    })
    writeJson(SESSION_KEY, { userId: user.id })
    return ok(publicUser(user))
  },

  async login({ email, password }) {
    const mail = email.trim().toLowerCase()
    if (!EMAIL_RE.test(mail)) return fail('Email invalide')
    const user = loadDb().users.find((u) => u.email === mail && !u.isBot)
    if (!user) return fail('Utilisateur non trouvé')
    if ((await sha256Hex(user.salt + password)) !== user.passwordHash) return fail('Mot de passe incorrect')
    mutate(() => {
      user.lastLogin = new Date()
    })
    writeJson(SESSION_KEY, { userId: user.id })
    return ok(publicUser(user))
  },

  async logout() {
    removeKey(SESSION_KEY)
  },

  async getSession() {
    const s = readJson<{ userId: string }>(SESSION_KEY)
    const user = s && loadDb().users.find((u) => u.id === s.userId)
    return user ? publicUser(user) : null
  },

  async requestPasswordReset(email) {
    if (!EMAIL_RE.test(email.trim())) return fail('Email invalide')
    // Réponse identique que le compte existe ou non (pas de fuite d'information). L'envoi réel viendra avec le backend.
    return ok({ sent: true as const })
  },
}
