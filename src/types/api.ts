import type { CertificationLevelId, TR_Certificate, TR_Competition, TR_Duel, TR_LeaderboardEntry, TR_User } from './users'

/** Réponse uniforme des services (identique à ce que renverra l'API NestJS). */
export type Result<T> = { success: true; data: T } | { success: false; error: string }

export const ok = <T,>(data: T): Result<T> => ({ success: true, data })
export const fail = <T = never,>(error: string): Result<T> => ({ success: false, error })

export interface RegisterInput {
  email: string
  password: string
  fullName: string
}
export interface LoginInput {
  email: string
  password: string
}

export interface TestResultInput {
  wpm: number
  accuracy: number
  mode: 'solo' | 'duel' | 'competition'
}

export type ProfilePatch = Partial<Pick<TR_User, 'fullName' | 'bio' | 'avatar'>>
export type PreferencesPatch = Partial<TR_User['preferences']>
export type PrivacyPatch = Partial<TR_User['privacy']>

export interface DuelView extends TR_Duel {
  player1Name: string
  player2Name: string
  /** Vitesse cible de l'adversaire simulé (MPM) quand il est contrôlé localement. */
  opponentTargetWpm?: number
}

export interface DuelResultInput {
  wpm: number
  accuracy: number
  errors: number
}

export interface CreateCompetitionInput {
  name: string
  description?: string
  category: string
  durationSec: number
  startTime: string
  isPrivate: boolean
  prize?: string
  maxParticipants?: number
}

export interface CompetitionResultInput {
  wpm: number
  accuracy: number
}

export interface CertificationRequirement {
  wpm: number
  accuracy: number
  tests: number
}
export interface CertificationLevel {
  id: CertificationLevelId
  title: string
  description: string
  requirement: CertificationRequirement
}
export interface CertificationProgress {
  level: CertificationLevel
  /** 0-100 : moyenne des trois critères */
  percent: number
  eligible: boolean
  criteria: { label: string; current: number; target: number; unit: string; done: boolean }[]
  certificate?: TR_Certificate
}

export type { TR_Certificate, TR_Competition, TR_Duel, TR_LeaderboardEntry, TR_User }
