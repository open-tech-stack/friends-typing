import type { CompetitionsApi } from '../contracts'
import { buildText } from '@/lib/catalog'
import { accuracyOf, wpmOf } from '@/lib/typing'
import { fail, ok } from '@/types/api'
import type { TR_CompEntry, TR_Competition } from '@/types/users'
import { loadDb, mutate, roleOf } from './db'
import { applyResult } from './stats'
import { randomCode, uid } from './storage'

const POINTS = [300, 200, 100]
const entryOf = (c: TR_Competition, userId: string) => c.entries.find((e) => e.userId === userId)

/** Limite de temps individuelle (mode minuteur). */
const entryEnd = (c: TR_Competition, e: TR_CompEntry) => Math.min(+c.endTime, (e.startedAt ?? +c.startTime) + c.durationSec * 1000)

/** Classement : premier à finir d'abord, puis progression (mode course) ; vitesse puis précision (mode minuteur). */
function ranking(c: TR_Competition): TR_Competition['results'] {
  const list = c.participants.map((id) => entryOf(c, id) ?? { userId: id, typed: 0, correct: 0, errors: 0, wpm: 0, accuracy: 0 })
  list.sort((a, b) => {
    if (c.mode === 'first-to-finish') {
      if (a.finishedAt && b.finishedAt) return a.finishedAt - b.finishedAt
      if (a.finishedAt) return -1
      if (b.finishedAt) return 1
      return b.correct - a.correct
    }
    return b.wpm - a.wpm || b.accuracy - a.accuracy
  })
  return list.map((e, i) => ({ userId: e.userId, wpm: e.wpm, accuracy: e.accuracy, position: i + 1, pointsEarned: e.typed > 0 ? POINTS[i] ?? 30 : 0 }))
}

/** Recalcule statut, progression des joueurs simulés et clôture (idempotent). */
function refresh(c: TR_Competition): TR_Competition {
  if (c.status === 'cancelled' || c.settled) return c
  const now = Date.now()

  // Joueurs simulés (compétitions officielles du catalogue) : progression selon l'horloge
  if (now >= +c.startTime) {
    for (const id of c.participants) {
      const bot = loadDb().users.find((u) => u.id === id && u.isBot)
      if (!bot) continue
      let e = entryOf(c, id)
      if (!e) { e = { userId: id, typed: 0, correct: 0, errors: 0, wpm: 0, accuracy: 0, startedAt: +c.startTime }; c.entries.push(e) }
      if (e.finishedAt) continue
      const cap = c.mode === 'timed' ? entryEnd(c, e) : now
      const wpm = bot.botWpm ?? 60
      const typed = Math.min(c.totalChars, Math.floor(wpm * 5 * ((Math.min(now, cap) - +c.startTime) / 60000)))
      Object.assign(e, { typed, correct: Math.floor(typed * 0.96), errors: typed - Math.floor(typed * 0.96), wpm, accuracy: 96 })
      if (typed >= c.totalChars) e.finishedAt = +c.startTime + Math.round((c.totalChars / (wpm * 5)) * 60000)
    }
  }

  if (now >= +c.endTime) c.status = 'completed'
  else if (now >= +c.startTime) c.status = 'in-progress'
  else if (now >= +c.registrationEnd) c.status = 'upcoming'
  else if (now >= +c.registrationStart) c.status = 'registration'
  else c.status = 'scheduled'

  // Mode course : dès qu'un joueur a fini, la compétition s'arrête et le niveau actuel de chacun donne son rang
  if (c.mode === 'first-to-finish' && c.entries.some((e) => e.finishedAt)) c.status = 'completed'

  if (c.status === 'completed') {
    c.endTime = new Date(Math.min(+c.endTime, c.mode === 'first-to-finish' ? Math.min(...c.entries.filter((e) => e.finishedAt).map((e) => e.finishedAt!), +c.endTime) : +c.endTime))
    // Les épreuves non terminées sont figées à leur état actuel
    c.results = ranking(c)
    c.settled = true
    const db = loadDb()
    for (const r of c.results) {
      const u = db.users.find((x) => x.id === r.userId)
      const e = entryOf(c, r.userId)
      if (!u || u.isBot || !e || e.typed === 0) continue
      applyResult(u, r.wpm, r.accuracy, r.pointsEarned ?? 0)
      if (r.position === 1) u.stats.competitionsWon++
    }
  }
  return c
}

const live = (c: TR_Competition): TR_Competition => (c.settled ? c : { ...c, results: ranking(c).map((r) => ({ ...r, pointsEarned: undefined })) })
const sync = (c: TR_Competition) => live(mutate(() => refresh(c)))

export const competitionsLocal: CompetitionsApi = {
  async list() {
    return loadDb().competitions.map(sync).filter((c) => c.settings.isPublic && c.status !== 'cancelled').sort((a, b) => +a.startTime - +b.startTime)
  },

  async getById(id) {
    const c = loadDb().competitions.find((x) => x.id === id)
    return c ? ok(sync(c)) : fail('Compétition introuvable')
  },

  async historyForUser(userId) {
    return loadDb().competitions.map(sync).filter((c) => c.status === 'completed' && (c.participants.includes(userId) || c.creator === userId)).sort((a, b) => +b.endTime - +a.endTime)
  },

  async canCreate(userId) {
    const u = loadDb().users.find((x) => x.id === userId)
    return !!u && !u.isBot && roleOf(u) !== 'user'
  },

  async create(userId, i) {
    if (!(await this.canCreate(userId))) return fail('Seuls les administrateurs et les experts (certification Or ou Platine) peuvent créer une compétition')
    if (i.name.trim().length < 3) return fail('Donne un titre à ta compétition (3 caractères minimum)')
    const d = (v: string) => new Date(v)
    const rs = d(i.registrationStart), re = d(i.registrationEnd), st = d(i.startTime)
    if ([rs, re, st].some((x) => Number.isNaN(+x))) return fail('Dates invalides')
    if (+re <= +rs) return fail("La fin des inscriptions doit être après leur ouverture")
    if (+st < +re) return fail("Le départ doit avoir lieu après la fin des inscriptions")
    if (+st < Date.now() - 60_000) return fail('La date de départ doit être dans le futur')
    if (i.mode === 'timed' && (i.durationSec < 30 || i.durationSec > 1800)) return fail("La durée doit être comprise entre 30 s et 30 min")
    const text = buildText(i.textId, i.lang, i.paragraphs)
    if (!text) return fail('Thème introuvable')
    const end = i.endTime ? d(i.endTime) : new Date(+st + (i.mode === 'timed' ? i.durationSec * 1000 + 30 * 60_000 : 60 * 60_000))
    const minEnd = +st + (i.mode === 'timed' ? i.durationSec * 1000 : 60_000)
    if (Number.isNaN(+end) || +end < minEnd) return fail("La fin doit laisser au moins la durée de l'épreuve après le départ")
    const [cat] = i.textId.split('/')
    const c = mutate((db) => {
      const created: TR_Competition = {
        id: uid('c_'), name: i.name.trim(), description: i.description?.trim(), creator: userId, participants: [], status: 'scheduled', mode: i.mode, lang: i.lang,
        paragraphs: i.paragraphs, totalChars: text.length, durationSec: i.mode === 'timed' ? i.durationSec : 0, registrationStart: rs, registrationEnd: re, startTime: st, endTime: end,
        textId: i.textId, musicId: i.musicId, entries: [], results: [], settings: { isPublic: !i.isPrivate, maxParticipants: i.maxParticipants || undefined },
        categories: [cat], tags: i.prize ? [i.prize] : [], code: randomCode(6),
      }
      db.competitions.push(created)
      return created
    })
    return ok(sync(c))
  },

  async cancel(userId, id) {
    const c = loadDb().competitions.find((x) => x.id === id)
    const u = loadDb().users.find((x) => x.id === userId)
    if (!c || !u) return fail('Compétition introuvable')
    if (c.creator !== userId && u.role !== 'admin') return fail('Action réservée au créateur ou à un administrateur')
    if (c.status === 'completed' || c.settled) return fail('Cette compétition est déjà terminée')
    mutate(() => (c.status = 'cancelled'))
    return ok(c)
  },

  async join(userId, idOrCode) {
    const key = idOrCode.trim()
    const c = loadDb().competitions.find((x) => x.id === key || x.code === key.toUpperCase())
    if (!c) return fail('Compétition introuvable')
    const cur = sync(c)
    if (c.participants.includes(userId)) return ok(cur)
    if (cur.status === 'cancelled') return fail('Cette compétition a été annulée')
    if (cur.status === 'scheduled') return fail(`Les inscriptions ouvrent le ${c.registrationStart.toLocaleString('fr-FR')}`)
    if (cur.status !== 'registration') return fail('Les inscriptions sont closes')
    const max = c.settings.maxParticipants
    if (max && c.participants.length >= max) return fail('Cette compétition est complète')
    mutate(() => c.participants.push(userId))
    return ok(sync(c))
  },

  async leave(userId, id) {
    const c = loadDb().competitions.find((x) => x.id === id)
    if (!c) return fail('Compétition introuvable')
    if (sync(c).status !== 'registration' && c.status !== 'scheduled') return fail('Impossible de se désinscrire après la fin des inscriptions')
    mutate(() => (c.participants = c.participants.filter((p) => p !== userId)))
    return ok(sync(c))
  },

  async begin(userId, id) {
    const c = loadDb().competitions.find((x) => x.id === id)
    if (!c) return fail('Compétition introuvable')
    const cur = sync(c)
    if (!c.participants.includes(userId)) return fail("Tu n'es pas inscrit à cette compétition")
    if (cur.status !== 'in-progress') return fail("La compétition n'est pas en cours")
    mutate(() => {
      if (!entryOf(c, userId)) c.entries.push({ userId, typed: 0, correct: 0, errors: 0, wpm: 0, accuracy: 100, startedAt: c.mode === 'first-to-finish' ? +c.startTime : Date.now() + 3000 })
    })
    return ok(sync(c))
  },

  async progress(userId, id, { typed, correct, errors, finished }) {
    const c = loadDb().competitions.find((x) => x.id === id)
    if (!c) return fail('Compétition introuvable')
    mutate(() => {
      refresh(c)
      const e = entryOf(c, userId)
      if (!e || c.status !== 'in-progress' || e.finishedAt) return
      const now = Date.now()
      const t = Math.min(typed, c.totalChars), cc = Math.min(correct, t)
      const done = !!finished || t >= c.totalChars
      const cap = c.mode === 'timed' ? entryEnd(c, e) : now
      const elapsed = Math.min(now, cap) - (e.startedAt ?? +c.startTime)
      Object.assign(e, { typed: t, correct: cc, errors, wpm: wpmOf(cc, elapsed), accuracy: accuracyOf(cc, t) })
      if (done) e.finishedAt = now
      refresh(c)
    })
    return ok(sync(c))
  },
}
