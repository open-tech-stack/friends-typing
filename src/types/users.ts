// types/index.ts
export interface TR_User {
  id: string;
  email: string;
  fullName: string;
  /** Identifiant public unique (3-20 caractères a-z 0-9 _), utilisable pour se connecter. */
  username: string;
  /** Code joueur unique (ex. TR-4K9X2M) à partager pour être défié ; ne donne aucun accès au compte. */
  playerCode: string;
  /** admin : propriétaire ; expert : certification Or/Platine ; user : joueur standard. */
  role: 'user' | 'expert' | 'admin';
  avatar?: string;
  bio?: string;
  createdAt: Date;
  lastLogin: Date;
  preferences: {
    theme: 'light' | 'dark' | 'system';
    keyboardLayout: 'azerty' | 'qwerty' | 'bépo';
    difficulty: 'easy' | 'medium' | 'hard';
    enableAnimations: boolean;
    keyboardSounds: boolean;
    /** Langue des textes de frappe. */
    language: 'fr' | 'en';
    music: { enabled: boolean; volume: number; trackId: string };
  };
  stats: {
    wpm: number;
    accuracy: number;
    testsCompleted: number;
    points: number;
    rank: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
    competitionsWon: number;
    duelsWon: number;
    duelsLost: number;
    bestWpm: number;
    bestAccuracy: number;
  };
  privacy: {
    profileVisibility: 'public' | 'friends' | 'private';
    saveHistory: boolean;
  };
  social: {
    friends: string[];
    blockedUsers: string[];
    friendRequests: string[];
  };
}

export type DuelMode = 'timed' | 'first-to-finish';

export interface TR_Duel {
  id: string;
  player1: string;
  player2: string;
  /** finishing : le premier a terminé (mode premier arrivé), l'autre peut finir pour comparer. */
  status: 'pending' | 'in-progress' | 'finishing' | 'completed' | 'declined' | 'cancelled';
  mode: DuelMode;
  textId: string;
  lang: 'fr' | 'en';
  /** Nombre de paragraphes retenus (0 = texte complet). */
  paragraphs: number;
  totalChars: number;
  timeLimit: number;
  musicId?: string;
  winner?: string;
  wpm1: number;
  wpm2: number;
  accuracy1: number;
  accuracy2: number;
  /** Caractères tapés / corrects / erreurs par joueur. */
  progress1: number;
  progress2: number;
  correct1: number;
  correct2: number;
  errors1: number;
  errors2: number;
  /** Instants (ms epoch) de fin de chaque joueur. */
  finishedAt1?: number;
  finishedAt2?: number;
  /** Instant (ms epoch) de départ de la course (après compte à rebours). */
  startAt?: number;
  createdAt: Date;
  completedAt?: Date;
  isPublic: boolean;
  /** Vitesse cible de l'adversaire simulé. */
  botWpm?: number;
  settled?: boolean;
  /** Points gagnés par chaque joueur (renseignés au règlement). */
  points1?: number;
  points2?: number;
}

export interface TR_CompEntry {
  userId: string;
  typed: number;
  correct: number;
  errors: number;
  wpm: number;
  accuracy: number;
  startedAt?: number;
  finishedAt?: number;
  /** Le joueur a quitté l'épreuve (son score reste compté). */
  leftAt?: number;
}

export interface TR_Competition {
  id: string;
  name: string;
  description?: string;
  creator: string;
  participants: string[];
  /** scheduled : inscriptions pas encore ouvertes ; registration : inscriptions ouvertes ; upcoming : inscriptions closes, en attente du départ. */
  status: 'scheduled' | 'registration' | 'upcoming' | 'in-progress' | 'completed' | 'cancelled';
  mode: DuelMode;
  lang: 'fr' | 'en';
  paragraphs: number;
  totalChars: number;
  /** Durée de l'épreuve en secondes (mode minuteur). */
  durationSec: number;
  registrationStart: Date;
  registrationEnd: Date;
  startTime: Date;
  endTime: Date;
  textId: string;
  musicId?: string;
  entries: TR_CompEntry[];
  results: {
    userId: string;
    wpm: number;
    accuracy: number;
    position: number;
    pointsEarned?: number;
  }[];
  settings: {
    isPublic: boolean;
    maxParticipants?: number;
    minWpm?: number;
    requireApproval?: boolean;
    prizePool?: number;
  };
  /** Code d'invitation à partager pour rejoindre une compétition privée. */
  code?: string;
  coverImage?: string;
  categories?: string[];
  tags?: string[];
  settled?: boolean;
}

export interface TR_Text {
  id: string;
  content: string;
  title?: string;
  author?: string;
  source?: string;
  category: 'technology' | 'literature' | 'news' | 'science' | 'quotes' | 'code';
  theme: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  language: 'fr' | 'en' | 'es' | 'de';
  createdAt: Date;
  createdBy: string;
  usedCount: number;
  // Nouveaux champs
  wordCount: number;
  characterCount: number;
  averageWpm?: number;
  averageAccuracy?: number;
  isVerified?: boolean;
}

export interface TR_Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: {
    type: 'wpm' | 'accuracy' | 'testsCompleted' | 'duelsWon' | 'competitionsWon' | 'friendsCount' | 'streakDays';
    threshold: number;
    // Pour les achievements progressifs
    incremental?: boolean;
  };
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  xpReward: number;
  // Nouveaux champs
  category?: 'speed' | 'accuracy' | 'social' | 'competition' | 'misc';
  hidden?: boolean;
  multipleUnlocks?: boolean;
}

export interface TR_UserAchievement {
  id: string;
  unlockedAt: Date;
  progress?: number;
  // Nouveaux champs
  shared?: boolean;
  xpEarned?: number;
}

export interface TR_Notification {
  id: string;
  userId: string;
  type: 'friend-request' | 'duel-invitation' | 'competition-invitation' | 'achievement' | 'system' | 'message' | 'result';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
  relatedId?: string;
  actionUrl?: string;
  // Nouveaux champs
  icon?: string;
  priority?: 'low' | 'medium' | 'high';
  expiresAt?: Date;
}

export interface TR_LeaderboardEntry {
  userId: string;
  wpm: number;
  accuracy: number;
  rank: number;
  lastUpdated: Date;
  // Nouveaux champs
  avatar?: string;
  fullName?: string;
  progress?: number; // Pour le classement hebdomadaire/mensuel
  previousRank?: number;
}

// Types supplémentaires pour des fonctionnalités étendues
export interface TR_FriendRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Date;
  resolvedAt?: Date;
  message?: string;
}

export interface TR_Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  sentAt: Date;
  readAt?: Date;
  // Pour les messages système
  type?: 'text' | 'system' | 'achievement' | 'duel';
}

export interface TR_UserSession {
  id: string;
  userId: string;
  startedAt: Date;
  endedAt?: Date;
  testsCompleted: number;
  averageWpm: number;
  averageAccuracy: number;
  // Pour le suivi des appareils
  device?: {
    type: 'desktop' | 'mobile' | 'tablet';
    os?: string;
    browser?: string;
  };
  ipAddress?: string;
}

export interface TR_UserSettings {
  userId: string;
  typing: {
    caretStyle: 'block' | 'underline' | 'bar';
    soundVolume: number;
    showLiveWpm: boolean;
    showLiveAccuracy: boolean;
    highlightErrors: boolean;
    fontSize: 'small' | 'medium' | 'large';
  };
  appearance: {
    theme: 'light' | 'dark' | 'system';
    customTheme?: {
      primary: string;
      secondary: string;
      background: string;
      text: string;
    };
    animations: boolean;
    reduceMotion: boolean;
  };
  notifications: {
    email: {
      achievements: boolean;
      competitions: boolean;
      friendRequests: boolean;
    };
    push: {
      duels: boolean;
      messages: boolean;
    };
  };
  lastUpdated: Date;
}

// Types utilitaires
export type ThemePreference = TR_User['preferences']['theme'];
export type KeyboardLayout = TR_User['preferences']['keyboardLayout'];
export type DifficultyLevel = TR_User['preferences']['difficulty'];
export type ProfileVisibility = TR_User['privacy']['profileVisibility'];
export type AchievementRarity = TR_Achievement['rarity'];

export type CertificationLevelId = 'bronze' | 'silver' | 'gold' | 'platinum';

/** Certificat délivré quand l'utilisateur atteint les seuils d'un niveau. */
export interface TR_Certificate {
  id: string;
  userId: string;
  userName: string;
  levelId: CertificationLevelId;
  wpm: number;
  accuracy: number;
  testsCompleted: number;
  issuedAt: Date;
  /** Code de vérification public, ex. FT-7K2M9QX4AB */
  code: string;
}
