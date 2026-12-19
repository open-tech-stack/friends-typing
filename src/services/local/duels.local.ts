import type { DuelsApi } from '../contracts'
import type { DuelView } from '@/types/api'
import { fail, ok } from '@/types/api'
import type { TR_Duel } from '@/types/users'
import { loadDb, mutate } from './db'
import { uid } from './storage'
import { usersLocal } from './users.local'

const TEXT_IDS = ['technologie/ia', 'technologie/blockchain', 'technologie/cloud', 'culture/cinema', 'culture/musique', 'science/astronomie', 'science/biologie', 'science/environnement']
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]

function view(d: TR_Duel): DuelView {
  const users = loadDb().users
  const name = (id: string) => users.find((u) => u.id === id)?.fullName ?? (id.startsWith('invite:') ? id.slice(7) : 'Adversaire')
  const opp = users.find((u) => u.id === d.player2)
  return { ...d, player1Name: name(d.player1), player2Name: name(d.player2), opponentTargetWpm: opp?.isBot ? opp.botWpm : undefined }
}

export const duelsLocal: DuelsApi = {
  async listLive() {
    return loadDb().duels.filter((d) => d.status === 'in-progress' && d.isPublic && d.id.startsWith('live-')).map(view)
  },

  async listForUser(userId) {
    return loadDb()
      .duels.filter((d) => d.player1 === userId || d.player2 === userId)
      .sort((a, b) => +b.createdAt - +a.createdAt)
      .map(view)
  },

  async getById(id) {
    const d = loadDb().duels.find((x) => x.id === id)
    return d ? ok(view(d)) : fail('Duel introuvable')
  },

  async challengeByEmail(userId, email, timeLimit) {
    const mail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return fail('Email invalide')
    const target = loadDb().users.find((u) => u.email === mail && !u.isBot)
    if (target?.id === userId) return fail('Tu ne peux pas te défier toi-même')
    const duel = mutate((db) => {
      const d: TR_Duel = {
        id: uid('d_'), player1: userId, player2: target?.id ?? `invite:${mail}`, status: 'pending', wpm1: 0, wpm2: 0, accuracy1: 0, accuracy2: 0,
        textId: pick(TEXT_IDS), timeLimit, createdAt: new Date(), isPublic: false,
      }
      db.duels.push(d)
      return d
    })
    return ok(view(duel))
  },

  async startRandom(userId, timeLimit) {
    const bots = loadDb().users.filter((u) => u.isBot)
    const bot = pick(bots)
    const duel = mutate((db) => {
      const d: TR_Duel = {
        id: uid('d_'), player1: userId, player2: bot.id, status: 'in-progress', wpm1: 0, wpm2: 0, accuracy1: 0, accuracy2: 0,
        textId: pick(TEXT_IDS), timeLimit, createdAt: new Date(), startedAt: new Date(), isPublic: false,
      }
      db.duels.push(d)
      return d
    })
    return ok(view(duel))
  },

  async complete(duelId, userId, { wpm, accuracy, errors }) {
    const found = loadDb().duels.find((d) => d.id === duelId)
    if (!found || found.player1 !== userId) return fail('Duel introuvable')
    if (found.status === 'completed') return ok(view(found))
    const opp = loadDb().users.find((u) => u.id === found.player2)
    // L'adversaire simulé tape autour de sa vitesse habituelle (±8 %)
    const oppWpm = Math.round((opp?.botWpm ?? 60) * (0.92 + Math.random() * 0.16))
    const oppAcc = Math.round(90 + Math.random() * 8)
    mutate(() => {
      found.status = 'completed'
      found.completedAt = new Date()
      found.wpm1 = wpm
      found.accuracy1 = accuracy
      found.errors1 = errors
      found.wpm2 = oppWpm
      found.accuracy2 = oppAcc
      found.winner = wpm >= oppWpm ? found.player1 : found.player2
      const me = loadDb().users.find((u) => u.id === userId)
      if (me) found.winner === userId ? me.stats.duelsWon++ : me.stats.duelsLost++
    })
    await usersLocal.recordTest(userId, { wpm, accuracy, mode: 'duel' })
    return ok(view(found))
  },
}
