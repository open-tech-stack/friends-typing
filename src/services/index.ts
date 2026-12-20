import type { Services } from './contracts'
import { authHttp } from './http/auth.http'
import { API_URL } from './http/client'
import { certificationsHttp } from './http/certifications.http'
import { competitionsHttp } from './http/competitions.http'
import { duelsHttp } from './http/duels.http'
import { leaderboardHttp } from './http/leaderboard.http'
import { presenceHttp } from './http/presence.http'
import { usersHttp } from './http/users.http'
import { authLocal } from './local/auth.local'
import { certificationsLocal } from './local/certifications.local'
import { competitionsLocal } from './local/competitions.local'
import { duelsLocal } from './local/duels.local'
import { leaderboardLocal } from './local/leaderboard.local'
import { presenceLocal } from './local/presence.local'
import { usersLocal } from './local/users.local'

/** Vrai quand `NEXT_PUBLIC_API_URL` est défini : les services appellent l'API NestJS (typerace-api). */
export const isRemote = API_URL !== ''

const local: Services = {
  auth: authLocal,
  users: usersLocal,
  presence: presenceLocal,
  duels: duelsLocal,
  competitions: competitionsLocal,
  leaderboard: leaderboardLocal,
  certifications: certificationsLocal,
}

const remote: Services = {
  auth: authHttp,
  users: usersHttp,
  presence: presenceHttp,
  duels: duelsHttp,
  competitions: competitionsHttp,
  leaderboard: leaderboardHttp,
  certifications: certificationsHttp,
}

/**
 * Point d'entrée unique des services : API NestJS si `NEXT_PUBLIC_API_URL` est défini,
 * sinon implémentation locale (localStorage) — pratique pour développer sans backend.
 */
export const services: Services = isRemote ? remote : local

/** Fréquences de rafraîchissement (ms) : plus espacées avec un serveur distant pour ménager le réseau et la base. */
export const POLL_MS = isRemote ? { live: 1000, send: 500, invites: 4000 } : { live: 500, send: 300, invites: 2000 }

export type { Services } from './contracts'
