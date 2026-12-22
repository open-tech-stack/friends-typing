import type {
  CertificationProgress, ChallengeInput, CompetitionProgressInput, CreateCompetitionInput, DuelView, LoginInput, OnlineUser,
  MatchStatus, PreferencesPatch, PrivacyPatch, ProfilePatch, PublicProfile, RandomDuelInput, RegisterInput, Result, TestResultInput, UpcomingCompetition,
  TR_Certificate, TR_Competition, TR_LeaderboardEntry, TR_User,
} from '@/types/api'

/**
 * Contrats des services, implémentés par des clients HTTP de l'API NestJS (typerace-api, dossier ./http).
 */
export interface AuthApi {
  register(input: RegisterInput): Promise<Result<TR_User>>
  /** Connexion par nom d'utilisateur OU email. */
  login(input: LoginInput): Promise<Result<TR_User>>
  logout(): Promise<void>
  getSession(): Promise<TR_User | null>
  requestPasswordReset(email: string): Promise<Result<{ sent: true }>>
  /** Définit un nouveau mot de passe avec le jeton reçu par email. */
  confirmPasswordReset(token: string, password: string): Promise<Result<{ reset: true }>>
  /** Renouvelle le jeton d'accès (session glissante). */
  refresh(): Promise<boolean>
  /** Déconnecte tous les appareils. */
  logoutEverywhere(): Promise<Result<{ loggedOut: true }>>
  checkUsername(username: string): Promise<Result<{ available: boolean }>>
}

export interface UsersApi {
  getById(userId: string): Promise<Result<TR_User>>
  /** Trouve un joueur par nom d'utilisateur, code joueur ou email exact (profil public, sans email). */
  findByHandle(handle: string): Promise<Result<PublicProfile>>
  getPublic(userId: string): Promise<Result<PublicProfile>>
  updateProfile(userId: string, patch: ProfilePatch): Promise<Result<TR_User>>
  updatePreferences(userId: string, patch: PreferencesPatch): Promise<Result<TR_User>>
  updatePrivacy(userId: string, patch: PrivacyPatch): Promise<Result<TR_User>>
  /** Enregistre un test solo terminé (statistiques, points, rang). */
  recordTest(userId: string, result: TestResultInput): Promise<Result<TR_User>>
  deleteAccount(userId: string): Promise<Result<{ deleted: true }>>
}

export interface PresenceApi {
  /** Signal de présence, à appeler régulièrement (~15 s) tant que le joueur est connecté. */
  heartbeat(userId: string): Promise<void>
  leave(userId: string): Promise<void>
  listOnline(excludeUserId?: string): Promise<OnlineUser[]>
}

export interface DuelsApi {
  listLive(): Promise<DuelView[]>
  listForUser(userId: string): Promise<DuelView[]>
  /** Défis reçus en attente de réponse. */
  incoming(userId: string): Promise<DuelView[]>
  getById(duelId: string): Promise<Result<DuelView>>
  /** Le challenger choisit adversaire, catégorie/thème, langue, longueur, mode et musique. */
  challenge(userId: string, input: ChallengeInput): Promise<Result<DuelView>>
  respond(duelId: string, userId: string, accept: boolean): Promise<Result<DuelView>>
  cancel(duelId: string, userId: string): Promise<Result<DuelView>>
  /** Duel aléatoire : rejoint la file d'attente (apparié dès qu'un autre joueur attend). */
  queueJoin(input: RandomDuelInput): Promise<Result<MatchStatus>>
  queueStatus(): Promise<Result<MatchStatus>>
  queueCancel(): Promise<Result<{ cancelled: true }>>
  /** Envoie la progression du joueur (à appeler pendant la frappe). */
  progress(duelId: string, userId: string, input: CompetitionProgressInput): Promise<Result<DuelView>>
}

export interface CompetitionsApi {
  list(): Promise<TR_Competition[]>
  getById(id: string): Promise<Result<TR_Competition>>
  historyForUser(userId: string): Promise<TR_Competition[]>
  /** Réservé aux administrateurs et aux experts (certification Or ou Platine). */
  canCreate(userId: string): Promise<boolean>
  create(userId: string, input: CreateCompetitionInput): Promise<Result<TR_Competition>>
  cancel(userId: string, id: string): Promise<Result<TR_Competition>>
  join(userId: string, idOrCode: string): Promise<Result<TR_Competition>>
  leave(userId: string, id: string): Promise<Result<TR_Competition>>
  /** Mes compétitions à venir ou en cours (rappels, reprise). */
  upcoming(): Promise<UpcomingCompetition[]>
  /** Démarre ou reprend l'épreuve du participant. */
  begin(userId: string, id: string): Promise<Result<TR_Competition>>
  progress(userId: string, id: string, input: CompetitionProgressInput): Promise<Result<TR_Competition>>
}

export interface LeaderboardApi {
  top(limit?: number): Promise<TR_LeaderboardEntry[]>
  positionOf(userId: string): Promise<number>
}

export interface CertificationsApi {
  progress(userId: string): Promise<CertificationProgress[]>
  claim(userId: string, levelId: string): Promise<Result<TR_Certificate>>
  listForUser(userId: string): Promise<TR_Certificate[]>
  getById(id: string): Promise<Result<TR_Certificate>>
  verify(code: string): Promise<Result<TR_Certificate>>
}

export interface Services {
  auth: AuthApi
  users: UsersApi
  presence: PresenceApi
  duels: DuelsApi
  competitions: CompetitionsApi
  leaderboard: LeaderboardApi
  certifications: CertificationsApi
}
