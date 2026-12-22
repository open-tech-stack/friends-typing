'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Calendar, ChevronDown, Clock, Flag, LogOut, Trophy, Users } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import BackButton from '@/components/ui/BackButton'
import Avatar from '@/components/ui/Avatar'
import Modal from '@/components/ui/Modal'
import { PageSkeleton } from '@/components/ui/Spinner'
import TypingArea from '@/components/TypingArea'
import { useAuth } from '@/context/AuthContext'
import { useMusic, useMusicSession } from '@/context/MusicContext'
import { useToast } from '@/context/ToastContext'
import { useParagraphs } from '@/hooks/useParagraphs'
import { useTyper } from '@/hooks/useTyper'
import { labelFor } from '@/lib/catalog'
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
  const toast = useToast()
  const [comp, setComp] = useState<TR_Competition | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [names, setNames] = useState<Record<string, PublicProfile>>({})
  const [now, setNow] = useState(() => Date.now())
  const [resultOpen, setResultOpen] = useState(false)
  const [showText, setShowText] = useState(false)
  const wasLive = useRef(false)
  const restored = useRef(false)

  const load = useCallback(async () => {
    const r = await services.competitions.getById(id)
    if (r.success) setComp(r.data); else setError(r.error)
  }, [id])
  const finished = comp?.status === 'completed' || comp?.status === 'cancelled'
  useEffect(() => {
    load()
    if (finished) return // inutile d'interroger sans cesse une compétition terminée
    const t = setInterval(load, POLL_MS.live)
    return () => clearInterval(t)
  }, [load, finished])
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
  const { list: paragraphs, ready: textReady } = useParagraphs(comp?.textId, comp?.lang, comp?.paragraphs)
  const text = paragraphs.join(' ')

  const entryStart = entry?.startedAt ?? 0
  const entryEnd = comp && entry ? (comp.mode === 'timed' ? Math.min(+comp.endTime, entryStart + comp.durationSec * 1000) : +comp.endTime) : 0
  const racing = !!comp && comp.status === 'in-progress' && !!entry && !entry.finishedAt && !entry.leftAt && now < entryEnd
  const canType = racing && now >= entryStart && textReady
  const { input, correct, errors, done, restore } = useTyper(text, canType, useCallback(() => keyClick(), [keyClick]))
  useMusicSession(racing, comp?.musicId)

  // Reprise : on restitue la progression connue du serveur (une seule fois par visite)
  useEffect(() => {
    if (!canType || restored.current || !entry) return
    restored.current = true
    if (entry.typed > 0 && input.length === 0) restore(entry.typed, entry.correct, entry.errors)
  }, [canType]) // eslint-disable-line react-hooks/exhaustive-deps

  const stats = useRef({ typed: 0, correct: 0, errors: 0, done: false })
  stats.current = { typed: input.length, correct, errors, done }
  const last = useRef('')
  useEffect(() => {
    if (!canType || !me) return
    const t = setInterval(async () => {
      const s = stats.current
      const sig = `${s.typed}|${s.correct}|${s.errors}|${s.done}`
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

  // Fin : fenêtre de résultats pour ceux qui ont vécu la compétition en direct
  useEffect(() => {
    if (!comp) return
    if (comp.status === 'in-progress') wasLive.current = true
    if (comp.status === 'completed') {
      void refresh()
      if (wasLive.current && joined) { setResultOpen(true); wasLive.current = false }
    }
  }, [comp?.status]) // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (fn: () => Promise<{ success: boolean; error?: string; data?: TR_Competition }>, ok?: string) => {
    const r = await fn()
    if (!r.success) { setError(r.error ?? 'Erreur'); toast.error(r.error ?? 'Une erreur est survenue.') }
    else { setError(null); if (ok) toast.success(ok); if (r.data) setComp(r.data) }
  }

  if (error && !comp) return <div className="container mx-auto px-4 py-10 text-center"><p className="mb-3 text-red-500">{error}</p><Link href="/competitions" className="text-brand">Retour aux compétitions</Link></div>
  if (!comp || !userData) return <PageSkeleton />

  const l = labelFor(comp.textId, comp.lang)
  const total = comp.totalChars || 1
  const ranking = [...comp.results].sort((a, b) => a.position - b.position)
  const canCancel = (comp.creator === userData.id || userData.role === 'admin') && comp.status !== 'completed' && comp.status !== 'cancelled'
  const name = (uid: string) => (uid === me ? 'Toi' : names[uid]?.fullName ?? 'Joueur')
  const startIn = +comp.startTime - now
  const ended = comp.status === 'completed'
  const myResult = ranking.find((r) => r.userId === me)
  const winner = ranking[0]
  const winnerHasScore = !!winner && winner.wpm > 0
  const verdict = !myResult ? 'Compétition terminée' : !winnerHasScore ? 'Personne n’a tapé' : myResult.position === 1 ? 'Tu remportes la compétition !' : myResult.position <= 3 ? `Podium : ${myResult.position}e place !` : `Tu termines ${myResult.position}e`

  const detailRows = (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] text-left text-sm">
        <thead className="text-xs uppercase text-muted">
          <tr><th className="py-2 pr-2">#</th><th className="pr-2">Joueur</th><th className="pr-2">MPM</th><th className="pr-2">Précision</th><th className="pr-2">Erreurs</th><th className="pr-2">Progression</th><th className="pr-2">Temps</th><th className="text-right">Points</th></tr>
        </thead>
        <tbody>
          {ranking.map((r) => {
            const e = comp.entries.find((x) => x.userId === r.userId)
            const t = e?.finishedAt && e.startedAt ? `${Math.round((e.finishedAt - e.startedAt) / 1000)} s` : '—'
            return (
              <tr key={r.userId} className={`border-t border-line ${r.userId === me ? 'bg-brand/10' : ''}`}>
                <td className="py-2 pr-2 font-semibold">{r.position}</td>
                <td className="pr-2"><span className="flex items-center gap-2"><Avatar name={names[r.userId]?.fullName ?? '?'} size={22} />{name(r.userId)}{e?.leftAt && <span className="text-xs text-muted">(parti)</span>}</span></td>
                <td className="pr-2 font-medium">{r.wpm}</td><td className="pr-2">{r.accuracy}%</td><td className="pr-2">{e?.errors ?? 0}</td>
                <td className="pr-2">{e ? `${Math.round((e.typed / total) * 100)}%` : '—'}</td><td className="pr-2">{t}</td>
                <td className="text-right text-brand">{r.pointsEarned ? `+${r.pointsEarned}` : '0'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )

  return (
    <div className="container mx-auto max-w-5xl px-4 py-6">
      <BackButton href="/competitions" label="Retour aux compétitions" className="-ml-3 mb-2" />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Trophy className="text-brand" size={28} />
        <h1 className="text-2xl font-bold">{comp.name}</h1>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLE[comp.status]}`}>{STATUS_LABEL[comp.status]}</span>
        {comp.status === 'in-progress' && <span className="ml-auto flex items-center gap-1 text-sm text-muted"><Clock size={14} />Fin dans {countdown(+comp.endTime - now)}</span>}
        {ended && <span className="ml-auto flex items-center gap-1 text-sm text-muted"><Clock size={14} />Terminée le {fmt(comp.endTime)}</span>}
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

      {/* Actions selon l'état */}
      {!racing && !ended && comp.status !== 'cancelled' && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface p-4 backdrop-blur-sm">
          {comp.status === 'scheduled' && <span className="text-muted">Inscriptions dans {countdown(+comp.registrationStart - now)}</span>}
          {comp.status === 'registration' && !joined && <button onClick={() => act(() => services.competitions.join(userData.id, comp.id), 'Inscription confirmée. Tu seras prévenu 5 minutes avant le départ.')} className="rounded-lg bg-brand px-6 py-2 font-medium text-white hover:bg-[#E21D6D]">S&apos;inscrire</button>}
          {comp.status === 'registration' && joined && <><span className="text-green-600 dark:text-green-400">Tu es inscrit.</span><button onClick={() => act(() => services.competitions.leave(userData.id, comp.id), 'Tu es désinscrit.')} className="rounded-lg border border-line-strong px-4 py-1.5 text-sm hover:bg-surface-2">Se désinscrire</button></>}
          {(comp.status === 'registration' || comp.status === 'upcoming') && <span className="ml-auto text-muted">Départ dans {countdown(startIn)}</span>}
          {comp.status === 'upcoming' && !joined && <span className="text-muted">Les inscriptions sont closes.</span>}
          {comp.status === 'upcoming' && joined && <span className="text-green-600 dark:text-green-400">Inscrit : une fenêtre te proposera de démarrer au départ.</span>}
          {comp.status === 'in-progress' && joined && !entry && <button onClick={() => act(() => services.competitions.begin(userData.id, comp.id))} className="rounded-lg bg-brand px-6 py-2 font-medium text-white hover:bg-[#E21D6D]">{comp.mode === 'timed' ? 'Commencer mon épreuve' : 'Rejoindre la course'}</button>}
          {comp.status === 'in-progress' && joined && entry && !entry.finishedAt && !!entry.leftAt && (
            <><span className="text-muted">Tu as quitté l&apos;épreuve (ton score est conservé).</span><button onClick={() => act(() => services.competitions.begin(userData.id, comp.id), 'Bon retour dans la course !')} className="rounded-lg bg-brand px-5 py-2 font-medium text-white hover:bg-[#E21D6D]">Reprendre</button></>
          )}
          {comp.status === 'in-progress' && !joined && <span className="text-muted">Les inscriptions sont closes : tu peux suivre le classement en direct.</span>}
          {comp.status === 'in-progress' && entry?.finishedAt && <span className="text-green-600 dark:text-green-400">Épreuve terminée. Classement provisoire ci-dessous, fin de la compétition dans {countdown(+comp.endTime - now)}.</span>}
          {comp.status === 'in-progress' && entry && !entry.finishedAt && !entry.leftAt && now >= entryEnd && <span className="text-muted">Ton temps est écoulé : ton score est enregistré.</span>}
        </div>
      )}
      {comp.status === 'cancelled' && <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">Cette compétition a été annulée.</div>}

      {racing && (
        <div className="relative mb-6">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-muted">{Math.round(((canType ? input.length : entry?.typed ?? 0) / total) * 100)}% du texte</span>
            <span className="flex items-center gap-3">
              <span className="flex items-center gap-1 font-medium"><Clock size={14} />{Math.max(0, Math.ceil((entryEnd - now) / 1000))}s</span>
              <button onClick={() => window.confirm('Quitter l’épreuve ? Ton score actuel est conservé et tu pourras reprendre tant que le temps n’est pas écoulé.') && act(() => services.competitions.leave(userData.id, comp.id), 'Épreuve quittée : ton score est conservé.')}
                className="flex items-center gap-1 rounded-lg border border-line-strong px-3 py-1 text-xs hover:bg-surface-2"><LogOut size={12} />Quitter</button>
            </span>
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

      {ended && (
        <div className="mb-6 rounded-2xl border border-line bg-surface p-5 backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-4">
            <Trophy className={winnerHasScore ? 'text-yellow-400' : 'text-muted'} size={36} />
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-semibold">{verdict}</h2>
              <p className="text-sm text-muted">
                {winnerHasScore ? `Vainqueur : ${name(winner.userId) === 'Toi' ? 'toi' : name(winner.userId)} avec ${winner.wpm} MPM (${winner.accuracy}%).` : 'Aucun score valide : aucun point attribué.'} Clôturée le {fmt(comp.endTime)}.
              </p>
            </div>
            {myResult && <div className="text-right"><div className="text-2xl font-bold text-brand">+{myResult.pointsEarned ?? 0}</div><div className="text-xs text-muted">points</div></div>}
          </div>
          {text && (
            <div className="mt-4">
              <button onClick={() => setShowText((v) => !v)} className="flex items-center gap-1 text-sm text-muted hover:text-fg"><ChevronDown size={14} className={showText ? 'rotate-180' : ''} />{showText ? 'Masquer' : 'Revoir'} le texte de l&apos;épreuve</button>
              {showText && <div className="mt-3"><TypingArea paragraphs={paragraphs} input={entry ? text.slice(0, Math.min(entry.typed, text.length)) : ''} /></div>}
            </div>
          )}
        </div>
      )}

      <section className="rounded-2xl border border-line bg-surface p-5 backdrop-blur-sm">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">{ended ? 'Résultats détaillés' : 'Classement en direct'}{ended && comp.mode === 'first-to-finish' && <span className="text-xs font-normal text-muted">(1er à finir, puis progression)</span>}</h2>
        {ranking.length === 0 ? <p className="text-sm text-muted">Aucun participant pour l&apos;instant.</p> : ended ? detailRows : (
          <div className="space-y-2">
            {ranking.map((r) => {
              const e = comp.entries.find((x) => x.userId === r.userId)
              return (
                <div key={r.userId} className={`flex items-center gap-3 rounded-xl p-3 ${r.userId === me ? 'bg-brand/10' : 'bg-sunken'}`}>
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${r.position <= 3 ? 'bg-yellow-400/20 text-yellow-600 dark:text-yellow-400' : 'bg-surface-2'}`}>{r.position}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{name(r.userId)}{e?.finishedAt && <Flag size={12} className="ml-1.5 inline text-green-500" />}{e?.leftAt && <span className="ml-1.5 text-xs text-muted">(parti)</span>}</span>
                  <span className="hidden text-xs text-muted sm:block">{e ? `${Math.round((e.typed / total) * 100)}%` : '—'}</span>
                  <span className="text-sm font-semibold">{r.wpm} MPM</span>
                  <span className="w-12 text-right text-xs text-muted">{r.accuracy}%</span>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {canCancel && <button onClick={() => window.confirm('Annuler cette compétition ?') && act(() => services.competitions.cancel(userData.id, comp.id), 'Compétition annulée.')} className="mt-6 text-sm text-red-500 hover:underline">Annuler la compétition</button>}

      <Modal open={resultOpen} onClose={() => setResultOpen(false)} title={verdict} size="max-w-md">
        <div className="text-center">
          <Trophy className={`mx-auto mb-3 ${winnerHasScore ? 'text-yellow-400' : 'text-muted'}`} size={48} />
          <p className="text-muted">{winnerHasScore ? `${winner.userId === me ? 'Bravo, tu as gagné !' : `${name(winner.userId)} remporte la compétition.`}` : 'Aucun score valide : aucun point attribué.'}</p>
          {myResult && (
            <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-xl bg-surface-2 p-3"><div className="text-2xl font-bold">{myResult.position}<sup>e</sup></div><div className="text-muted">rang</div></div>
              <div className="rounded-xl bg-surface-2 p-3"><div className="text-2xl font-bold">{myResult.wpm}</div><div className="text-muted">MPM</div></div>
              <div className="rounded-xl bg-surface-2 p-3"><div className="text-2xl font-bold text-brand">+{myResult.pointsEarned ?? 0}</div><div className="text-muted">points</div></div>
            </div>
          )}
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button onClick={() => setResultOpen(false)} className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-[#E21D6D]">Voir tous les participants</button>
            <Link href="/competitions" className="rounded-lg border border-line-strong px-4 py-2 text-sm hover:bg-surface-2">Retour aux compétitions</Link>
          </div>
        </div>
      </Modal>
    </div>
  )
}
