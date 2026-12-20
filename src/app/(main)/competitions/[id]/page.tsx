'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Calendar, Clock, Flag, Loader2, Trophy, Users } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import TypingArea from '@/components/TypingArea'
import { useAuth } from '@/context/AuthContext'
import { useMusic, useMusicSession } from '@/context/MusicContext'
import { useTyper } from '@/hooks/useTyper'
import { buildParagraphs, labelFor } from '@/lib/catalog'
import { STATUS_LABEL, STATUS_STYLE } from '@/lib/competitionUi'
import { MODE_LABEL } from '@/lib/typing'
import { POLL_MS, services } from '@/services'
import type { PublicProfile, TR_Competition } from '@/types/api'

const fmt = (d: Date) => d.toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
function countdown(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60)
  return d ? `${d}j ${h}h ${m}min` : h ? `${h}h ${m}min ${s % 60}s` : `${m}min ${s % 60}s`
}

export default function CompetitionPage() {
  const { id } = useParams<{ id: string }>()
  const { userData, refresh } = useAuth()
  const { keyClick } = useMusic()
  const [comp, setComp] = useState<TR_Competition | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [names, setNames] = useState<Record<string, PublicProfile>>({})
  const [now, setNow] = useState(() => Date.now())

  const load = useCallback(async () => {
    const r = await services.competitions.getById(id)
    if (r.success) setComp(r.data); else setError(r.error)
  }, [id])
  useEffect(() => { load(); const t = setInterval(load, POLL_MS.live); return () => clearInterval(t) }, [load])
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t) }, [])

  // Noms des joueurs (profil public)
  useEffect(() => {
    if (!comp) return
    const missing = comp.participants.filter((p) => !names[p])
    if (!missing.length) return
    Promise.all(missing.map((p) => services.users.getPublic(p))).then((rs) => setNames((n) => { const m = { ...n }; rs.forEach((r) => r.success && (m[r.data.id] = r.data)); return m }))
  }, [comp?.participants.length]) // eslint-disable-line react-hooks/exhaustive-deps

  const me = userData?.id
  const entry = comp?.entries.find((e) => e.userId === me)
  const joined = !!comp && !!me && comp.participants.includes(me)
  const paragraphs = useMemo(() => (comp ? buildParagraphs(comp.textId, comp.lang, comp.paragraphs) : []), [comp?.textId, comp?.lang, comp?.paragraphs]) // eslint-disable-line react-hooks/exhaustive-deps
  const text = useMemo(() => paragraphs.join(' '), [paragraphs])

  const entryStart = entry?.startedAt ?? 0
  const entryEnd = comp && entry ? (comp.mode === 'timed' ? Math.min(+comp.endTime, entryStart + comp.durationSec * 1000) : +comp.endTime) : 0
  const racing = !!comp && comp.status === 'in-progress' && !!entry && !entry.finishedAt && now < entryEnd
  const canType = racing && now >= entryStart
  const { input, correct, errors, done } = useTyper(text, canType, useCallback(() => keyClick(), [keyClick]))
  useMusicSession(racing, comp?.musicId)

  const stats = useRef({ typed: 0, correct: 0, errors: 0, done: false })
  stats.current = { typed: input.length, correct, errors, done }
  const last = useRef('')
  useEffect(() => {
    if (!canType || !me) return
    const t = setInterval(async () => {
      const s = stats.current
      const sig = `${s.typed}|${s.correct}|${s.done}`
      if (sig === last.current) return
      last.current = sig
      const r = await services.competitions.progress(me, id, { typed: s.typed, correct: s.correct, errors: s.errors, finished: s.done })
      if (r.success) setComp(r.data)
    }, POLL_MS.send)
    return () => clearInterval(t)
  }, [canType, me, id])
  useEffect(() => {
    if (done && canType && me) services.competitions.progress(me, id, { typed: input.length, correct, errors, finished: true }).then((r) => r.success && setComp(r.data))
  }, [done]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (comp?.status === 'completed') void refresh() }, [comp?.status]) // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (fn: () => Promise<{ success: boolean; error?: string; data?: TR_Competition }>) => {
    const r = await fn()
    if (!r.success) setError(r.error ?? 'Erreur'); else { setError(null); if (r.data) setComp(r.data) }
  }

  if (error && !comp) return <div className="container mx-auto px-4 py-10 text-center"><p className="mb-3 text-red-500">{error}</p><Link href="/competitions" className="text-brand">Retour</Link></div>
  if (!comp || !userData) return <div className="flex h-[50vh] items-center justify-center text-muted"><Loader2 className="animate-spin" /></div>

  const l = labelFor(comp.textId, comp.lang)
  const total = comp.totalChars || 1
  const ranking = [...comp.results].sort((a, b) => a.position - b.position)
  const canCancel = (comp.creator === userData.id || userData.role === 'admin') && comp.status !== 'completed' && comp.status !== 'cancelled'
  const name = (uid: string) => (uid === me ? 'Toi' : names[uid]?.fullName ?? 'Joueur')
  const startIn = +comp.startTime - now

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Trophy className="text-brand" size={28} />
        <h1 className="text-2xl font-bold">{comp.name}</h1>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLE[comp.status]}`}>{STATUS_LABEL[comp.status]}</span>
        <Link href="/competitions" className="ml-auto text-sm text-muted hover:text-fg">← Retour</Link>
      </div>
      {comp.description && <p className="mb-4 text-muted">{comp.description}</p>}

      <div className="mb-6 grid gap-3 rounded-2xl border border-line bg-surface p-4 text-sm backdrop-blur-sm sm:grid-cols-2 lg:grid-cols-3">
        <div><span className="text-muted">Catégorie / thème</span><p className="font-medium">{l.category} · {l.theme}</p></div>
        <div><span className="text-muted">Mode</span><p className="font-medium">{MODE_LABEL[comp.mode]}{comp.mode === 'timed' ? ` · ${comp.durationSec}s` : ''} · {comp.lang === 'fr' ? 'Français' : 'English'}</p></div>
        <div><span className="text-muted">Participants</span><p className="flex items-center gap-1 font-medium"><Users size={14} />{comp.participants.length}{comp.settings.maxParticipants ? ` / ${comp.settings.maxParticipants}` : ''}</p></div>
        <div><span className="text-muted">Inscriptions</span><p className="font-medium">{fmt(comp.registrationStart)} → {fmt(comp.registrationEnd)}</p></div>
        <div><span className="text-muted">Départ</span><p className="flex items-center gap-1 font-medium"><Calendar size={14} />{fmt(comp.startTime)}</p></div>
        <div><span className="text-muted">Fin</span><p className="flex items-center gap-1 font-medium"><Clock size={14} />{fmt(comp.endTime)}</p></div>
        {comp.tags?.[0] && <div><span className="text-muted">Récompense</span><p className="font-medium">{comp.tags[0]}</p></div>}
        {joined && comp.code && !comp.settings.isPublic && <div><span className="text-muted">Code d&apos;invitation</span><p className="font-mono font-medium">{comp.code}</p></div>}
      </div>

      {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

      {/* Actions selon l'état */}
      {!racing && comp.status !== 'completed' && comp.status !== 'cancelled' && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface p-4 backdrop-blur-sm">
          {comp.status === 'scheduled' && <span className="text-muted">Inscriptions dans {countdown(+comp.registrationStart - now)}</span>}
          {comp.status === 'registration' && !joined && <button onClick={() => act(() => services.competitions.join(userData.id, comp.id))} className="rounded-lg bg-brand px-6 py-2 font-medium text-white hover:bg-[#E21D6D]">S&apos;inscrire</button>}
          {comp.status === 'registration' && joined && <><span className="text-green-600 dark:text-green-400">Tu es inscrit.</span><button onClick={() => act(() => services.competitions.leave(userData.id, comp.id))} className="rounded-lg border border-line-strong px-4 py-1.5 text-sm hover:bg-surface-2">Se désinscrire</button></>}
          {(comp.status === 'registration' || comp.status === 'upcoming') && <span className="ml-auto text-muted">Départ dans {countdown(startIn)}</span>}
          {comp.status === 'upcoming' && !joined && <span className="text-muted">Les inscriptions sont closes.</span>}
          {comp.status === 'upcoming' && joined && <span className="text-green-600 dark:text-green-400">Inscrit : reviens ici au départ.</span>}
          {comp.status === 'in-progress' && joined && !entry && <button onClick={() => act(() => services.competitions.begin(userData.id, comp.id))} className="rounded-lg bg-brand px-6 py-2 font-medium text-white hover:bg-[#E21D6D]">{comp.mode === 'timed' ? "Commencer mon épreuve" : "Rejoindre la course"}</button>}
          {comp.status === 'in-progress' && !joined && <span className="text-muted">Les inscriptions sont closes : tu peux suivre le classement en direct.</span>}
          {comp.status === 'in-progress' && entry?.finishedAt && <span className="text-green-600 dark:text-green-400">Épreuve terminée, classement provisoire ci-dessous.</span>}
        </div>
      )}

      {racing && (
        <div className="relative mb-6">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-muted">{Math.round(((canType ? input.length : entry?.typed ?? 0) / total) * 100)}% du texte</span>
            <span className="flex items-center gap-1 font-medium"><Clock size={14} />{Math.max(0, Math.ceil((entryEnd - now) / 1000))}s</span>
          </div>
          <TypingArea paragraphs={paragraphs} input={input} />
          <AnimatePresence>
            {!canType && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex items-center justify-center rounded-2xl bg-[var(--bg)]/70 backdrop-blur-sm">
                <motion.span key={Math.ceil((entryStart - now) / 1000)} initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-7xl font-extrabold text-brand">{Math.max(1, Math.ceil((entryStart - now) / 1000))}</motion.span>
              </motion.div>
            )}
          </AnimatePresence>
          {comp.mode === 'first-to-finish' && <p className="mt-2 text-center text-xs text-muted">Dès qu&apos;un joueur termine, la compétition s&apos;arrête et le rang de chacun dépend de sa progression à cet instant.</p>}
        </div>
      )}

      <section className="rounded-2xl border border-line bg-surface p-5 backdrop-blur-sm">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">{comp.status === 'completed' ? 'Résultats' : 'Classement en direct'}{comp.status === 'completed' && comp.mode === 'first-to-finish' && <span className="text-xs font-normal text-muted">(1er à finir, puis progression)</span>}</h2>
        {ranking.length === 0 ? <p className="text-sm text-muted">Aucun participant pour l&apos;instant.</p> : (
          <div className="space-y-2">
            {ranking.map((r) => {
              const e = comp.entries.find((x) => x.userId === r.userId)
              return (
                <div key={r.userId} className={`flex items-center gap-3 rounded-xl p-3 ${r.userId === me ? 'bg-brand/10' : 'bg-sunken'}`}>
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${r.position <= 3 ? 'bg-yellow-400/20 text-yellow-600 dark:text-yellow-400' : 'bg-surface-2'}`}>{r.position}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{name(r.userId)}{e?.finishedAt && <Flag size={12} className="ml-1.5 inline text-green-500" />}</span>
                  <span className="hidden text-xs text-muted sm:block">{e ? `${Math.round((e.typed / total) * 100)}%` : '—'}</span>
                  <span className="text-sm font-semibold">{r.wpm} MPM</span>
                  <span className="w-12 text-right text-xs text-muted">{r.accuracy}%</span>
                  {comp.status === 'completed' && !!r.pointsEarned && <span className="w-16 text-right text-xs text-brand">+{r.pointsEarned} pts</span>}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {canCancel && <button onClick={() => window.confirm('Annuler cette compétition ?') && act(() => services.competitions.cancel(userData.id, comp.id))} className="mt-6 text-sm text-red-500 hover:underline">Annuler la compétition</button>}
    </div>
  )
}
