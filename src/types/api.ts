import type { CertificationLevelId, DuelMode, TR_Certificate, TR_CompEntry, TR_Competition, TR_Duel, TR_LeaderboardEntry, TR_User } from './users'

/** Réponse uniforme des services (identique à ce que renverra l'API NestJS). */
export type Result<T> = { success: true; data: T } | { success: false; error: string }

export const ok = <T,>(data: T): Result<T> => ({ success: true, data })
export const fail = <T = never,>(error: string): Result<T> => ({ success: false, error })

export interface RegisterInput {
  email: string
  password: string
  fullName: string
  /** Optionnel : généré automatiquement s'il est vide. */
  username?: string
}
export interface LoginInput {
  /** Nom d'utilisateur ou email. */
  identifier: string
  password: string
}

/** Données brutes d'un test solo : le serveur calcule lui-même vitesse, précision et points. */
export interface TestResultInput {
  typed: number
  correct: number
  errors: number
  durationMs: number
  textId?: string
  lang?: Lang
  paragraphs?: number
  mode: 'solo'
}

export type ProfilePatch = Partial<Pick<TR_User, 'fullName' | 'bio' | 'avatar'>>
export type PreferencesPatch = Partial<TR_User['preferences']>
export type PrivacyPatch = Partial<TR_User['privacy']>

export type Lang = 'fr' | 'en'

export interface DuelSettings {
  textId: string
  lang: Lang
  /** 0 = texte complet */
  paragraphs: number
  mode: DuelMode
  /** secondes (mode minuteur) */
  timeLimit: number
  musicId?: string
}

export interface ChallengeInput extends DuelSettings {
  /** Identifiant, nom d'utilisateur ou code joueur de l'adversaire. */
  target: string
}

export interface ProgressInput {
  typed: number
  correct: number
  errors: number
  finished?: boolean
}

export interface DuelView extends TR_Duel {
  player1Name: string
  player2Name: string
  player1Username: string
  player2Username: string
  /** Heure serveur (ms) au moment de la lecture, pour synchroniser le compte à rebours. */
  serverNow: number
}

export interface OnlineUser {
  id: string
  username: string
  playerCode: string
  fullName: string
  rank: TR_User['stats']['rank']
  bestWpm: number
  /** Joueur simulé (toujours disponible). */
  simulated: boolean
}

/** Profil minimal visible par les autres joueurs (jamais d'email). */
export interface PublicProfile {
  id: string
  username: string
  playerCode: string
  fullName: string
  rank: TR_User['stats']['rank']
  bestWpm: number
  bestAccuracy: number
}

export interface CreateCompetitionInput {
  name: string
  description?: string
  textId: string
  lang: Lang
  paragraphs: number
  mode: DuelMode
  durationSec: number
  registrationStart: string
  registrationEnd: string
  startTime: string
  endTime?: string
  isPrivate: boolean
  prize?: string
  maxParticipants?: number
  musicId?: string
}

export interface CompetitionProgressInput extends ProgressInput {}

export interface CertificationRequirement {
  wpm: number
  accuracy: number
  tests: number
  wins: number
  competitionsWon: number
  points: number
}
export interface CertificationLevel {
  id: CertificationLevelId
  title: string
  description: string
  requirement: CertificationRequirement
}
export interface CertificationProgress {
  level: CertificationLevel
  /** 0-100 : moyenne des critères */
  percent: number
  eligible: boolean
  criteria: { label: string; current: number; target: number; unit: string; done: boolean }[]
  certificate?: TR_Certificate
}

export type { DuelMode, TR_CompEntry, TR_Certificate, TR_Competition, TR_Duel, TR_LeaderboardEntry, TR_User }


export type MatchStatus =
  | { status: 'idle' }
  | { status: 'waiting'; waitedMs: number; botOfferAfterMs: number; maxWaitMs: number }
  | { status: 'expired' }
  | { status: 'matched'; duelId: string }

export interface RandomDuelInput {
  lang: Lang
  mode: DuelMode
  paragraphs?: number
  timeLimit?: number
  textId?: string
}

/** Rappel d'une compétition à venir ou en cours à laquelle le joueur est inscrit. */
export interface UpcomingCompetition {
  id: string
  name: string
  startTime: Date
  endTime: Date
  status: TR_Competition['status']
  startsInMs: number
  /** À afficher : moins de 5 minutes avant le départ, ou épreuve en cours à commencer/reprendre. */
  notify: boolean
  started: boolean
  finished: boolean
  left: boolean
  mode: DuelMode
  durationSec: number
}
