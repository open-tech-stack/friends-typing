import type { TR_Certificate, TR_Competition, TR_Duel, TR_Notification, TR_User } from '@/types/users'
import { readJson, writeJson } from './storage'
import { seedDb } from './seed'

export interface StoredUser extends TR_User {
  passwordHash: string
  salt: string
  /** Les adversaires simulés ne peuvent pas se connecter. */
  isBot?: boolean
  /** Vitesse habituelle (MPM) utilisée pour simuler un adversaire. */
  botWpm?: number
}

export interface Db {
  users: StoredUser[]
  duels: TR_Duel[]
  competitions: TR_Competition[]
  notifications: TR_Notification[]
  certificates: TR_Certificate[]
}

const DB_KEY = 'ft:db:v2'
export const SESSION_KEY = 'ft:session'

let cache: Db | null = null

export function loadDb(): Db {
  if (cache) return cache
  const stored = readJson<Db>(DB_KEY)
  cache = stored ?? seedDb()
  if (!stored) writeJson(DB_KEY, cache)
  return cache
}

export function saveDb(db: Db) {
  cache = db
  writeJson(DB_KEY, db)
}

/** Modifie la base et la persiste. */
export function mutate<T>(fn: (db: Db) => T): T {
  const db = loadDb()
  const out = fn(db)
  saveDb(db)
  return out
}

/** Retire les champs sensibles avant de renvoyer un utilisateur à l'interface. */
export function publicUser(u: StoredUser): TR_User {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, salt, isBot, botWpm, ...rest } = u
  return { ...rest, role: roleOf(u) }
}

/** Admin (propriétaire) ou expert (certification Or / Platine). */
export function roleOf(u: StoredUser): TR_User['role'] {
  if (u.role === 'admin') return 'admin'
  const certs = loadDb().certificates
  return certs.some((c) => c.userId === u.id && (c.levelId === 'gold' || c.levelId === 'platinum')) ? 'expert' : 'user'
}
