import type {
  CertificationProgress, CompetitionResultInput, CreateCompetitionInput, DuelResultInput, DuelView, LoginInput,
  PreferencesPatch, PrivacyPatch, ProfilePatch, RegisterInput, Result, TestResultInput,
  TR_Certificate, TR_Competition, TR_LeaderboardEntry, TR_User,
} from '@/types/api'

/**
 * Contrats des services. Aujourd'hui implémentés en local (localStorage, dossier ./local) ;
 * le backend NestJS les remplacera en gardant exactement ces signatures (un client HTTP par interface).
 */
export interface AuthApi {
  register(input: RegisterInput): Promise<Result<TR_User>>
  login(input: LoginInput): Promise<Result<TR_User>>
  logout(): Promise<void>
  /** Utilisateur de la session courante, ou null. */
  getSession(): Promise<TR_User | null>
  requestPasswordReset(email: string): Promise<Result<{ sent: true }>>
}

export interface UsersApi {
  getById(userId: string): Promise<Result<TR_User>>
  updateProfile(userId: string, patch: ProfilePatch): Promise<Result<TR_User>>
  updatePreferences(userId: string, patch: PreferencesPatch): Promise<Result<TR_User>>
  updatePrivacy(userId: string, patch: PrivacyPatch): Promise<Result<TR_User>>
  /** Enregistre un test terminé et met à jour les statistiques, les points et le rang. */
  recordTest(userId: string, result: TestResultInput): Promise<Result<TR_User>>
  deleteAccount(userId: string): Promise<Result<{ deleted: true }>>
}

export interface DuelsApi {
  listLive(): Promise<DuelView[]>
  listForUser(userId: string): Promise<DuelView[]>
  getById(duelId: string): Promise<Result<DuelView>>
  challengeByEmail(userId: string, email: string, timeLimit: number): Promise<Result<DuelView>>
  startRandom(userId: string, timeLimit: number): Promise<Result<DuelView>>
  complete(duelId: string, userId: string, result: DuelResultInput): Promise<Result<DuelView>>
}

export interface CompetitionsApi {
  list(): Promise<TR_Competition[]>
  getById(id: string): Promise<Result<TR_Competition>>
  historyForUser(userId: string): Promise<TR_Competition[]>
  create(userId: string, input: CreateCompetitionInput): Promise<Result<TR_Competition>>
  join(userId: string, idOrCode: string): Promise<Result<TR_Competition>>
  submitResult(id: string, userId: string, result: CompetitionResultInput): Promise<Result<TR_Competition>>
}

export interface LeaderboardApi {
  top(limit?: number): Promise<TR_LeaderboardEntry[]>
  positionOf(userId: string): Promise<number>
}

export interface CertificationsApi {
  progress(userId: string): Promise<CertificationProgress[]>
  /** Délivre le certificat du niveau si les seuils sont atteints. */
  claim(userId: string, levelId: string): Promise<Result<TR_Certificate>>
  listForUser(userId: string): Promise<TR_Certificate[]>
  getById(id: string): Promise<Result<TR_Certificate>>
  /** Vérification publique d'un certificat à partir de son code. */
  verify(code: string): Promise<Result<TR_Certificate>>
}

export interface Services {
  auth: AuthApi
  users: UsersApi
  duels: DuelsApi
  competitions: CompetitionsApi
  leaderboard: LeaderboardApi
  certifications: CertificationsApi
}
