import type { DuelsApi } from '../contracts'
import { buildText } from '@/lib/catalog'
import { accuracyOf, wpmOf } from '@/lib/typing'
import type { ChallengeInput, DuelView } from '@/types/api'
import { fail, ok } from '@/types/api'
import type { TR_Duel } from '@/types/users'
import { loadDb, mutate, type StoredUser } from './db'
import { applyResult } from './stats'
import { uid } from './storage'

const COUNTDOWN_MS = 4000
/** Mode « premier à finir » : temps laissé à l'autre joueur pour finir après la victoire du premier. */
const GRACE_MS = 90_000
const INVITE_TTL = 10 * 60_000
const MAX_RACE_MS = 15 * 60_000

const userOf = (id: string) => loadDb().users.find((u) => u.id === id)

/** Fait avancer l'adversaire simulé et règle les fins de partie (idempotent). */
function refresh(d: TR_Duel): TR_Duel {
  const now = Date.now()
  if (d.status === 'pending' && now - +d.createdAt > INVITE_TTL) {
    d.status = 'cancelled'
    return d
  }
  if ((d.status !== 'in-progress' && d.status !== 'finishing') || !d.startAt) return d
  if (now < d.startAt) return d

  const bot = userOf(d.player2)?.isBot ? d.botWpm ?? 60 : 0
  if (bot && !d.finishedAt2) {
    const elapsedMin = (Math.min(now, d.timeLimit && d.mode === 'timed' ? d.startAt + d.timeLimit * 1000 : now) - d.startAt) / 60000
    const typed = Math.min(d.totalChars, Math.floor(bot * 5 * elapsedMin))
    d.progress2 = typed
    d.correct2 = Math.floor(typed * 0.96)
    d.errors2 = typed - d.correct2
    d.wpm2 = bot
    d.accuracy2 = 96
    if (typed >= d.totalChars) d.finishedAt2 = d.startAt + Math.round((d.totalChars / (bot * 5)) * 60000)
  }

  const timeEnd = d.mode === 'timed' ? d.startAt + d.timeLimit * 1000 : Infinity
  const f1 = d.finishedAt1, f2 = d.finishedAt2
  let done = false
  if (d.mode === 'timed') {
    done = now >= timeEnd || (!!f1 && !!f2)
  } else {
    const first = Math.min(f1 ?? Infinity, f2 ?? Infinity)
    if (first !== Infinity) {
      d.status = 'finishing'
      d.winner = d.winner ?? ((f1 ?? Infinity) <= (f2 ?? Infinity) ? d.player1 : d.player2)
    }
    // Face à un joueur simulé, son score est celui du moment : pas besoin d'attendre
    const botLost = !!f1 && !f2 && !!bot
    done = (!!f1 && !!f2) || botLost || (first !== Infinity && now > first + GRACE_MS) || now > d.startAt + MAX_RACE_MS
  }
  if (done) complete(d)
  return d
}

function complete(d: TR_Duel) {
  d.status = 'completed'
  d.completedAt = d.completedAt ?? new Date()
  if (d.mode === 'timed') {
    d.winner = d.wpm1 > d.wpm2 ? d.player1 : d.wpm2 > d.wpm1 ? d.player2 : d.accuracy1 > d.accuracy2 ? d.player1 : d.accuracy2 > d.accuracy1 ? d.player2 : undefined
  } else if (!d.winner) {
    d.winner = d.correct1 >= d.correct2 ? d.player1 : d.player2
  }
  if (d.settled) return
  d.settled = true
  const p1 = userOf(d.player1), p2 = userOf(d.player2)
  const settle = (u: StoredUser | undefined, wpm: number, acc: number, won: boolean) => {
    if (!u || u.isBot) return
    applyResult(u, wpm, acc, won ? 25 : 5)
    won ? u.stats.duelsWon++ : u.stats.duelsLost++
  }
  settle(p1, d.wpm1, d.accuracy1, d.winner === d.player1)
  settle(p2, d.wpm2, d.accuracy2, d.winner === d.player2)
}

function view(d: TR_Duel): DuelView {
  const p1 = userOf(d.player1), p2 = userOf(d.player2)
  return { ...d, player1Name: p1?.fullName ?? 'Joueur', player2Name: p2?.fullName ?? 'Joueur', player1Username: p1?.username ?? '', player2Username: p2?.username ?? '', serverNow: Date.now() }
}

/** Duels simulés entre adversaires virtuels, recalculés en continu (onglet « En direct »). */
function liveSimulated(): DuelView[] {
  const now = Date.now()
  const pairs: [string, string, string][] = [['bot-marie', 'bot-jean', 'technologie/ia'], ['bot-alex', 'bot-sam', 'culture/cinema'], ['bot-lucie', 'bot-emma', 'nature/oceans']]
  return pairs.map(([a, b, textId], i) => {
    const cycle = 60_000
    const startAt = now - ((now + i * 17_000) % cycle)
    const ua = userOf(a)!, ub = userOf(b)!
    const el = (now - startAt) / 60000
    const mk = (u: StoredUser) => Math.floor((u.botWpm ?? 60) * 5 * el)
    const d: TR_Duel = {
      id: `live-${i + 1}`, player1: a, player2: b, status: 'in-progress', mode: 'timed', textId, lang: 'fr', paragraphs: 0, totalChars: 2000, timeLimit: 60,
      wpm1: ua.botWpm ?? 60, wpm2: ub.botWpm ?? 60, accuracy1: 96, accuracy2: 95, progress1: mk(ua), progress2: mk(ub), correct1: mk(ua), correct2: mk(ub), errors1: 0, errors2: 0,
      startAt, createdAt: new Date(startAt), isPublic: true,
    }
    return view(d)
  })
}

function create(userId: string, input: ChallengeInput) {
  const target = loadDb().users.find((u) => u.id === input.target || u.username === input.target.toLowerCase() || u.playerCode === input.target.toUpperCase())
  if (!target) return fail<DuelView>('Aucun joueur ne correspond à ce nom ou ce code')
  if (target.id === userId) return fail<DuelView>('Tu ne peux pas te défier toi-même')
  const text = buildText(input.textId, input.lang, input.paragraphs)
  if (!text) return fail<DuelView>('Thème introuvable')
  const factor = 0.93 + Math.random() * 0.14
  const d = mutate((db) => {
    const created: TR_Duel = {
      id: uid('d_'), player1: userId, player2: target.id, status: target.isBot ? 'in-progress' : 'pending', mode: input.mode, textId: input.textId, lang: input.lang,
      paragraphs: input.paragraphs, totalChars: text.length, timeLimit: input.mode === 'timed' ? input.timeLimit || 60 : 0, musicId: input.musicId,
      wpm1: 0, wpm2: 0, accuracy1: 100, accuracy2: 100, progress1: 0, progress2: 0, correct1: 0, correct2: 0, errors1: 0, errors2: 0,
      createdAt: new Date(), isPublic: true,
    }
    if (target.isBot) {
      created.botWpm = Math.round((target.botWpm ?? 60) * factor)
      created.startAt = Date.now() + COUNTDOWN_MS
    }
    db.duels.push(created)
    return created
  })
  return ok(view(d))
}

export const duelsLocal: DuelsApi = {
  async listLive() {
    const real = loadDb().duels.map(refresh).filter((d) => d.isPublic && (d.status === 'in-progress' || d.status === 'finishing') && d.startAt && Date.now() >= d.startAt).map(view)
    return [...real, ...liveSimulated()]
  },

  async listForUser(userId) {
    return loadDb()
      .duels.filter((d) => d.player1 === userId || d.player2 === userId)
      .map((d) => mutate(() => refresh(d)))
      .sort((a, b) => +b.createdAt - +a.createdAt)
      .map(view)
  },

  async incoming(userId) {
    return loadDb().duels.map((d) => mutate(() => refresh(d))).filter((d) => d.player2 === userId && d.status === 'pending').map(view)
  },

  async getById(id) {
    const d = loadDb().duels.find((x) => x.id === id)
    if (d) return ok(view(mutate(() => refresh(d))))
    const live = liveSimulated().find((x) => x.id === id)
    return live ? ok(live) : fail('Duel introuvable')
  },

  async challenge(userId, input) {
    return create(userId, input)
  },

  async respond(duelId, userId, accept) {
    const d = loadDb().duels.find((x) => x.id === duelId)
    if (!d || d.player2 !== userId) return fail('Défi introuvable')
    refresh(d)
    if (d.status !== 'pending') return fail("Ce défi n'est plus disponible")
    mutate(() => {
      if (accept) {
        d.status = 'in-progress'
        d.startAt = Date.now() + COUNTDOWN_MS
      } else d.status = 'declined'
    })
    return ok(view(d))
  },

  async cancel(duelId, userId) {
    const d = loadDb().duels.find((x) => x.id === duelId)
    if (!d || d.player1 !== userId) return fail('Défi introuvable')
    if (d.status === 'pending') mutate(() => (d.status = 'cancelled'))
    return ok(view(d))
  },

  async progress(duelId, userId, { typed, correct, errors, finished }) {
    const d = loadDb().duels.find((x) => x.id === duelId)
    if (!d || (d.player1 !== userId && d.player2 !== userId)) return fail('Duel introuvable')
    mutate(() => {
      refresh(d)
      if ((d.status !== 'in-progress' && d.status !== 'finishing') || !d.startAt || Date.now() < d.startAt) return
      const me = d.player1 === userId ? 1 : 2
      if (d[me === 1 ? 'finishedAt1' : 'finishedAt2']) return
      const now = Date.now()
      const t = Math.min(typed, d.totalChars)
      const c = Math.min(correct, t)
      const doneNow = finished || t >= d.totalChars
      const elapsed = (doneNow ? now : d.mode === 'timed' ? Math.min(now, d.startAt + d.timeLimit * 1000) : now) - d.startAt
      const wpm = wpmOf(c, elapsed), acc = accuracyOf(c, t + 0 || 0)
      if (me === 1) Object.assign(d, { progress1: t, correct1: c, errors1: errors, wpm1: wpm, accuracy1: acc })
      else Object.assign(d, { progress2: t, correct2: c, errors2: errors, wpm2: wpm, accuracy2: acc })
      if (doneNow) d[me === 1 ? 'finishedAt1' : 'finishedAt2'] = now
      refresh(d)
    })
    return ok(view(d))
  },
}
