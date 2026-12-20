import type { AuthApi } from '../contracts'
import { fail, ok } from '@/types/api'
import { loadDb, mutate, publicUser, SESSION_KEY } from './db'
import { emptyUser } from './seed'
import { randomCode, readJson, removeKey, sha256Hex, slugifyUsername, uid, writeJson } from './storage'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_RE = /^[a-z0-9_]{3,20}$/
const ADMIN_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? 'tech00.02in@gmail.com').split(',').map((e) => e.trim().toLowerCase())

const usernameTaken = (u: string) => loadDb().users.some((x) => x.username === u)

function freeUsername(fullName: string) {
  const base = slugifyUsername(fullName)
  if (!usernameTaken(base) && base.length >= 3) return base
  for (let i = 0; i < 50; i++) {
    const c = `${base}${Math.floor(100 + Math.random() * 9000)}`.slice(0, 20)
    if (!usernameTaken(c)) return c
  }
  return `joueur${Date.now()}`.slice(0, 20)
}

function freeCode() {
  for (;;) {
    const c = randomCode(6, 'TR-')
    if (!loadDb().users.some((x) => x.playerCode === c)) return c
  }
}

export const authLocal: AuthApi = {
  async register({ email, password, fullName, username }) {
    const mail = email.trim().toLowerCase()
    if (!EMAIL_RE.test(mail)) return fail('Email invalide')
    if (password.length < 6) return fail('Le mot de passe doit contenir au moins 6 caractères')
    if (fullName.trim().length < 2) return fail('Indique ton nom complet')
    if (loadDb().users.some((u) => u.email === mail)) return fail('Cet email est déjà utilisé')

    let handle = (username ?? '').trim().toLowerCase().replace(/^@/, '')
    if (handle) {
      if (!USERNAME_RE.test(handle)) return fail("Nom d'utilisateur : 3 à 20 caractères (lettres minuscules, chiffres, _)")
      if (usernameTaken(handle)) return fail("Ce nom d'utilisateur est déjà pris")
    } else handle = freeUsername(fullName)

    const salt = uid('s')
    const passwordHash = await sha256Hex(salt + password)
    const user = mutate((db) => {
      const created = { ...emptyUser(uid('u_'), mail, fullName.trim(), handle, freeCode()), passwordHash, salt }
      if (ADMIN_EMAILS.includes(mail)) created.role = 'admin'
      db.users.push(created)
      return created
    })
    writeJson(SESSION_KEY, { userId: user.id })
    return ok(publicUser(user))
  },

  async login({ identifier, password }) {
    const id = identifier.trim().toLowerCase().replace(/^@/, '')
    if (!id) return fail("Saisis ton nom d'utilisateur ou ton email")
    const user = loadDb().users.find((u) => !u.isBot && (u.email === id || u.username === id))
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
    return ok({ sent: true as const })
  },

  async checkUsername(username) {
    const u = username.trim().toLowerCase()
    if (!USERNAME_RE.test(u)) return fail("3 à 20 caractères : lettres minuscules, chiffres, _")
    return ok({ available: !usernameTaken(u) })
  },
}
