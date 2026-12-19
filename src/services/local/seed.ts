import type { TR_Competition, TR_Duel, TR_User } from '@/types/users'
import type { Db, StoredUser } from './db'

const BOTS: { id: string; name: string; wpm: number; acc: number; tests: number }[] = [
  { id: 'bot-marie', name: 'Marie Dubois', wpm: 88, acc: 96, tests: 210 },
  { id: 'bot-jean', name: 'Jean Petit', wpm: 94, acc: 95, tests: 260 },
  { id: 'bot-alex', name: 'Alex Tardieu', wpm: 112, acc: 97, tests: 410 },
  { id: 'bot-sam', name: 'Sam Roux', wpm: 105, acc: 94, tests: 330 },
  { id: 'bot-lucie', name: 'Lucie Martin', wpm: 79, acc: 93, tests: 150 },
  { id: 'bot-pierre', name: 'Pierre Lambert', wpm: 72, acc: 92, tests: 120 },
  { id: 'bot-emma', name: 'Emma Simon', wpm: 66, acc: 95, tests: 95 },
  { id: 'bot-antoine', name: 'Antoine Vidal', wpm: 58, acc: 90, tests: 70 },
]

export function rankForPoints(points: number): TR_User['stats']['rank'] {
  if (points >= 7000) return 'Diamond'
  if (points >= 3500) return 'Platinum'
  if (points >= 1500) return 'Gold'
  if (points >= 500) return 'Silver'
  return 'Bronze'
}

export function emptyUser(id: string, email: string, fullName: string): TR_User {
  const now = new Date()
  return {
    id,
    email,
    fullName,
    avatar: '',
    bio: '',
    createdAt: now,
    lastLogin: now,
    preferences: { theme: 'dark', keyboardLayout: 'azerty', difficulty: 'medium', enableAnimations: true, keyboardSounds: true },
    stats: { wpm: 0, accuracy: 0, testsCompleted: 0, points: 0, rank: 'Bronze', competitionsWon: 0, duelsWon: 0, duelsLost: 0, bestWpm: 0, bestAccuracy: 0 },
    privacy: { profileVisibility: 'public', saveHistory: true },
    social: { friends: [], blockedUsers: [], friendRequests: [] },
  }
}

const TEXT_IDS = ['technologie/ia', 'technologie/cloud', 'culture/cinema', 'science/astronomie', 'science/biologie']

export function seedDb(): Db {
  const now = Date.now()
  const users: StoredUser[] = BOTS.map((b) => {
    const points = b.wpm * 40
    const u = emptyUser(b.id, `${b.id}@friendstyping.local`, b.name)
    u.stats = {
      wpm: b.wpm, accuracy: b.acc, testsCompleted: b.tests, points, rank: rankForPoints(points),
      competitionsWon: Math.round(b.wpm / 20), duelsWon: Math.round(b.tests / 8), duelsLost: Math.round(b.tests / 14),
      bestWpm: b.wpm + 12, bestAccuracy: Math.min(100, b.acc + 3),
    }
    return { ...u, passwordHash: '', salt: '', isBot: true, botWpm: b.wpm }
  })

  // Duels « en direct » entre adversaires simulés (alimentent l'onglet Live)
  const duels: TR_Duel[] = [
    ['bot-marie', 'bot-jean', 84, 92], ['bot-alex', 'bot-sam', 112, 105], ['bot-lucie', 'bot-emma', 79, 70],
  ].map(([p1, p2, w1, w2], i) => ({
    id: `live-${i + 1}`, player1: p1 as string, player2: p2 as string, status: 'in-progress' as const,
    wpm1: w1 as number, wpm2: w2 as number, accuracy1: 95, accuracy2: 94, textId: TEXT_IDS[i], timeLimit: 60,
    createdAt: new Date(now - 20_000), startedAt: new Date(now - 20_000), isPublic: true,
  }))

  const h = 3_600_000
  const comp = (id: string, name: string, status: TR_Competition['status'], startOffset: number, minutes: number, bots: string[], prize: string, cat: string): TR_Competition => ({
    id, name, creator: bots[0], participants: bots, status,
    startTime: new Date(now + startOffset), endTime: new Date(now + startOffset + minutes * 60_000), textId: TEXT_IDS[id.length % TEXT_IDS.length],
    results: status === 'completed' ? bots.map((b, i) => ({ userId: b, wpm: 100 - i * 9, accuracy: 96 - i, position: i + 1, pointsEarned: 300 - i * 80 })) : [],
    settings: { isPublic: true, maxParticipants: 300, prizePool: Number(prize.replace(/\D/g, '')) || undefined },
    categories: [cat], tags: [prize], code: id.slice(-6).toUpperCase().padStart(6, 'X'),
  })
  const all = BOTS.map((b) => b.id)
  const competitions: TR_Competition[] = [
    comp('comp-weekly', 'Tournoi Hebdomadaire', 'upcoming', 2 * h, 2, all.slice(0, 6), '500 points', 'Général'),
    comp('comp-weekend', 'Défi du Weekend', 'upcoming', 28 * h, 3, all.slice(0, 4), 'Badge Premium', 'Technologie'),
    comp('comp-monthly', 'Battle Mensuelle', 'upcoming', 120 * h, 5, all, '1000 points + Trophée', 'Littérature'),
    comp('comp-tech', 'Défi Technologie', 'in-progress', -h / 2, 90, all.slice(0, 5), '400 points', 'Technologie'),
    comp('comp-express', 'Tournoi Express', 'in-progress', -0.2 * h, 20, all.slice(2, 6), '200 points', 'Général'),
    comp('comp-past-1', 'Coupe de Noël', 'completed', -72 * h, 60, all.slice(0, 5), '300 points', 'Culture'),
    comp('comp-past-2', 'Sprint Science', 'completed', -200 * h, 45, all.slice(1, 6), '250 points', 'Science'),
  ]

  return { users, duels, competitions, notifications: [], certificates: [] }
}
