import type { Services } from './contracts'
import { authHttp } from './http/auth.http'
import { certificationsHttp } from './http/certifications.http'
import { competitionsHttp } from './http/competitions.http'
import { duelsHttp } from './http/duels.http'
import { leaderboardHttp } from './http/leaderboard.http'
import { presenceHttp } from './http/presence.http'
import { usersHttp } from './http/users.http'

/** Point d'entrée unique des services : clients HTTP de l'API NestJS (typerace-api). */
export const services: Services = {
  auth: authHttp,
  users: usersHttp,
  presence: presenceHttp,
  duels: duelsHttp,
  competitions: competitionsHttp,
  leaderboard: leaderboardHttp,
  certifications: certificationsHttp,
}

/** Fréquences de rafraîchissement (ms). */
export const POLL_MS = { live: 1000, send: 500, invites: 4000 }

export type { Services } from './contracts'
