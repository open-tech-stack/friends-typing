import type { Services } from './contracts'
import { authLocal } from './local/auth.local'
import { certificationsLocal } from './local/certifications.local'
import { competitionsLocal } from './local/competitions.local'
import { duelsLocal } from './local/duels.local'
import { presenceLocal } from './local/presence.local'
import { leaderboardLocal } from './local/leaderboard.local'
import { usersLocal } from './local/users.local'

/**
 * Point d'entrée unique des services. Pour brancher le backend NestJS,
 * remplacer ces implémentations locales par des clients HTTP respectant ./contracts.
 */
export const services: Services = {
  auth: authLocal,
  users: usersLocal,
  presence: presenceLocal,
  duels: duelsLocal,
  competitions: competitionsLocal,
  leaderboard: leaderboardLocal,
  certifications: certificationsLocal,
}

export type { Services } from './contracts'
