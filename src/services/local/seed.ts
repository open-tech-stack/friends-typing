import { buildText } from '@/lib/catalog'
import type { TR_Competition, TR_User } from '@/types/users'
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

export function emptyUser(id: string, email: string, fullName: string, username: string, playerCode: string): TR_User {
  const now = new Date()
  return {
    id,
    email,
    fullName,
    username,
    playerCode,
    role: 'user',
    avatar: '',
    bio: '',
    createdAt: now,
    lastLogin: now,
    preferences: { theme: 'system', keyboardLayout: 'azerty', difficulty: 'medium', enableAnimations: true, keyboardSounds: true, language: 'fr', music: { enabled: true, volume: 0.35, trackId: 'calm-pad' } },
    stats: { wpm: 0, accuracy: 0, testsCompleted: 0, points: 0, rank: 'Bronze', competitionsWon: 0, duelsWon: 0, duelsLost: 0, bestWpm: 0, bestAccuracy: 0 },
    privacy: { profileVisibility: 'public', saveHistory: true },
    social: { friends: [], blockedUsers: [], friendRequests: [] },
  }
}


export function seedDb(): Db {
  const now = Date.now()
  const users: StoredUser[] = BOTS.map((b, i) => {
    const points = b.wpm * 40
    const u = emptyUser(b.id, `${b.id}@friendstyping.local`, b.name, b.id.replace('bot-', ''), `TR-${(b.id.replace('bot-', '').toUpperCase() + 'XXXXXX').slice(0, 6)}`.replace(/[01IO]/g, '2'))
    u.preferences.language = i % 2 ? 'en' : 'fr'
    u.stats = {
      wpm: b.wpm, accuracy: b.acc, testsCompleted: b.tests, points, rank: rankForPoints(points),
      competitionsWon: Math.round(b.wpm / 20), duelsWon: Math.round(b.tests / 8), duelsLost: Math.round(b.tests / 14),
      bestWpm: b.wpm + 12, bestAccuracy: Math.min(100, b.acc + 3),
    }
    return { ...u, passwordHash: '', salt: '', isBot: true, botWpm: b.wpm }
  })

  const h = 3_600_000
  const min = 60_000
  const all = BOTS.map((b) => b.id)
  const comp = (id: string, name: string, textId: string, mode: TR_Competition['mode'], startOffset: number, durationSec: number, windowMin: number, bots: string[], prize: string, cat: string, regDays = 3): TR_Competition => {
    const start = now + startOffset
    const totalChars = buildText(textId, 'fr', 0).length
    const comp: TR_Competition = {
      id, name, description: `Compétition officielle : ${name}.`, creator: 'bot-alex', participants: bots, status: 'upcoming', mode, lang: 'fr', paragraphs: 0, totalChars,
      durationSec, registrationStart: new Date(start - regDays * 24 * h), registrationEnd: new Date(start - 10 * min), startTime: new Date(start), endTime: new Date(start + windowMin * min),
      textId, musicId: 'calm-pad', entries: [], results: [], settings: { isPublic: true, maxParticipants: 300, prizePool: Number(prize.replace(/\D/g, '')) || undefined },
      categories: [cat], tags: [prize], code: id.slice(-6).toUpperCase().replace(/[^A-Z2-9]/g, 'X').padStart(6, 'X'),
    }
    return comp
  }
  const past = (c: TR_Competition): TR_Competition => ({
    ...c, status: 'completed', settled: true,
    results: c.participants.map((b, i) => ({ userId: b, wpm: 100 - i * 9, accuracy: 96 - i, position: i + 1, pointsEarned: i === 0 ? 300 : i === 1 ? 200 : i === 2 ? 100 : 30 })),
  })
  const competitions: TR_Competition[] = [
    comp('comp-weekly', 'Tournoi Hebdomadaire', 'technologie/ia', 'timed', 26 * h, 120, 150, all.slice(0, 6), '500 points', 'Technologie'),
    comp('comp-weekend', 'Course du Weekend', 'culture/cinema', 'first-to-finish', 52 * h, 0, 120, all.slice(0, 4), 'Badge Premium', 'Culture'),
    comp('comp-monthly', 'Battle Mensuelle', 'litterature/poesie', 'timed', 120 * h, 180, 240, all, '1000 points + Trophée', 'Littérature'),
    comp('comp-tech', 'Défi Nature', 'nature/oceans', 'timed', -20 * min, 120, 240, all.slice(0, 5), '400 points', 'Nature'),
    past(comp('comp-past-1', 'Coupe de Noël', 'culture/cuisine', 'timed', -72 * h, 60, 90, all.slice(0, 5), '300 points', 'Culture')),
    past(comp('comp-past-2', 'Sprint Science', 'science/physique', 'first-to-finish', -200 * h, 0, 60, all.slice(1, 6), '250 points', 'Science')),
  ]

  return { users, duels: [], competitions, notifications: [], certificates: [] }
}
