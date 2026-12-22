'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Clock, Flag, Loader2, Swords, Trophy } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import TypingArea from '@/components/TypingArea'
import { useAuth } from '@/context/AuthContext'
import { useMusic, useMusicSession } from '@/context/MusicContext'
import { useTyper } from '@/hooks/useTyper'
import { labelFor } from '@/lib/catalog'
import { useParagraphs } from '@/hooks/useParagraphs'
import BackButton from '@/components/ui/BackButton'
import Modal from '@/components/ui/Modal'
import { useToast } from '@/context/ToastContext'
import { MODE_LABEL } from '@/lib/typing'
import { POLL_MS, services } from '@/services'
import type { DuelView } from '@/types/api'

const useNow = (ms = 200) => {
  const [n, setN] = useState(() => Date.now())
  useEffect(() => { const t = setInterval(() => setN(Date.now()), ms); return () => clearInterval(t) }, [ms])
  return n
}

function Bar({ label, pct, you, done }: { label: string; pct: number; you?: boolean; done?: boolean }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm"><span className={you ? 'font-semibold' : ''}>{you ? 'Toi' : label}{done && <Flag size={12} className="ml-1 inline text-green-500" />}</span><span className="text-muted">{Math.round(pct)}%</span></div>
      <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
        <motion.div className="h-full rounded-full" style={{ background: you ? '#FE277E' : '#3B556D' }} animate={{ width: `${Math.min(100, pct)}%` }} transition={{ duration: 0.3 }} />
      </div>
    </div>
  )
}

export default function DuelRoom({ id }: { id: string }) {
  const { userData, refresh } = useAuth()
  const router = useRouter()
  const { keyClick } = useMusic()
  const [duel, setDuel] = useState<DuelView | null>(null)
  const [error, setError] = useState<string | null>(null)
  const now = useNow()
  const toast = useToast()
  const [resultOpen, setResultOpen] = useState(false)
  const wasLive = useRef(false)

  const load = useCallback(async () => {
    const r = await services.duels.getById(id)
    if (r.success) setDuel(r.data); else setError(r.error)
  }, [id])
  useEffect(() => { load(); const t = setInterval(load, POLL_MS.live); return () => clearInterval(t) }, [load])

  const me = userData?.id
  const slot = duel ? (duel.player1 === me ? 1 : duel.player2 === me ? 2 : 0) : 0
  const { list: paragraphs, ready: textReady } = useParagraphs(duel?.textId, duel?.lang, duel?.paragraphs)
  const text = useMemo(() => paragraphs.join(' '), [paragraphs])

  const started = !!duel?.startAt && now >= duel.startAt
  const live = !!duel && (duel.status === 'in-progress' || duel.status === 'finishing')
  const myFinished = !!duel && slot > 0 && !!(slot === 1 ? duel.finishedAt1 : duel.finishedAt2)
  const canType = live && started && slot > 0 && !myFinished && textReady
  const { input, correct, errors, done } = useTyper(text, canType, useCallback(() => keyClick(), [keyClick]))

  useMusicSession(live && slot > 0, duel?.musicId)

  // Envoi de la progression (≈ 3 fois par seconde, uniquement si elle a changé)
  const last = useRef('')
  const stats = useRef({ typed: 0, correct: 0, errors: 0, done: false })
  stats.current = { typed: input.length, correct, errors, done }
  useEffect(() => {
    if (!canType || !duel) return
    const t = setInterval(async () => {
      const s = stats.current
      const sig = `${s.typed}|${s.correct}|${s.done}`
      if (sig === last.current) return
      last.current = sig
      const r = await services.duels.progress(duel.id, me!, { typed: s.typed, correct: s.correct, errors: s.errors, finished: s.done })
      if (r.success) setDuel(r.data)
    }, POLL_MS.send)
    return () => clearInterval(t)
  }, [canType, duel?.id, me]) // eslint-disable-line react-hooks/exhaustive-deps

  // Envoi immédiat à la fin du texte
  useEffect(() => {
    if (!done || !canType || !duel) return
    services.duels.progress(duel.id, me!, { typed: input.length, correct, errors, finished: true }).then((r) => r.success && setDuel(r.data))
  }, [done]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!duel) return
    if (duel.status === 'in-progress' || duel.status === 'finishing') wasLive.current = true
    if (duel.status === 'completed') {
      void refresh()
      // Fenêtre de résultat seulement si le joueur vient de vivre la fin du duel
      if (wasLive.current && slot > 0) { setResultOpen(true); wasLive.current = false }
    }
  }, [duel?.status]) // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <div className="container mx-auto px-4 py-12 text-center"><p className="mb-4 text-red-400">{error}</p><Link href="/duel" className="text-brand">Retour aux duels</Link></div>
  if (!duel || !userData) return <div className="flex h-[50vh] items-center justify-center text-muted"><Loader2 className="animate-spin" /></div>

  const total = duel.totalChars || 1
  const label = labelFor(duel.textId, duel.lang)
  const myName = slot === 2 ? duel.player2Name : duel.player1Name
  const oppName = slot === 2 ? duel.player1Name : duel.player2Name
  const myTyped = slot === 1 ? duel.progress1 : duel.progress2
  const myPct = canType ? (input.length / total) * 100 : (myTyped / total) * 100
  const oppPct = ((slot === 2 ? duel.progress1 : duel.progress2) / total) * 100
  const timeLeft = duel.mode === 'timed' && duel.startAt ? Math.max(0, Math.ceil((duel.startAt + duel.timeLimit * 1000 - now) / 1000)) : null
  const count = duel.startAt ? Math.ceil((duel.startAt - now) / 1000) : 0

  const header = (
    <>
    <BackButton href="/duel" label="Retour aux duels" className="mb-3 -ml-3" />
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <Swords className="text-brand" size={28} />
      <h1 className="text-xl font-bold sm:text-2xl">{duel.player1Name} <span className="text-muted">vs</span> {duel.player2Name}</h1>
      <span className="rounded-full bg-surface-2 px-3 py-1 text-xs">{label.category} · {label.theme}</span>
      <span className="rounded-full bg-brand/10 px-3 py-1 text-xs text-brand">{MODE_LABEL[duel.mode]}{duel.mode === 'timed' ? ` ${duel.timeLimit}s` : ''}</span>
    </div>
    </>
  )

  // ---- Invitation en attente
  if (duel.status === 'pending') {
    const mine = slot === 1
    return (
      <div className="container mx-auto max-w-2xl px-4 py-10">
        {header}
        <div className="rounded-2xl border border-line bg-surface p-8 text-center backdrop-blur">
          {mine ? (
            <>
              <Loader2 className="mx-auto mb-4 animate-spin text-brand" size={32} />
              <h2 className="mb-2 text-lg font-semibold">En attente de {duel.player2Name}…</h2>
              <p className="mb-6 text-muted">Le défi expire après 10 minutes. La partie démarre dès que l&apos;adversaire accepte.</p>
              <button onClick={async () => { await services.duels.cancel(duel.id, me!); router.push('/duel') }} className="rounded-lg border border-line-strong px-4 py-2 hover:bg-surface-2">Annuler le défi</button>
            </>
          ) : slot === 2 ? (
            <>
              <h2 className="mb-2 text-lg font-semibold">{duel.player1Name} (@{duel.player1Username}) te défie !</h2>
              <p className="mb-6 text-muted">{label.category} · {label.theme} · {duel.lang === 'fr' ? 'Français' : 'English'} · {duel.paragraphs ? `${duel.paragraphs} paragraphe(s)` : 'texte complet'}</p>
              <div className="flex justify-center gap-3">
                <button onClick={() => services.duels.respond(duel.id, me!, true).then(load)} className="rounded-lg bg-brand px-6 py-2 font-medium text-white hover:bg-[#E21D6D]">Accepter</button>
                <button onClick={async () => { await services.duels.respond(duel.id, me!, false); router.push('/duel') }} className="rounded-lg border border-line-strong px-6 py-2 hover:bg-surface-2">Refuser</button>
              </div>
            </>
          ) : <p className="text-muted">Défi en attente de réponse.</p>}
        </div>
      </div>
    )
  }

  if (duel.status === 'declined' || duel.status === 'cancelled') {
    return <div className="container mx-auto max-w-xl px-4 py-12 text-center">{header}<p className="mb-6 text-muted">{duel.status === 'declined' ? 'Le défi a été refusé.' : 'Le défi a été annulé ou a expiré.'}</p><Link href="/duel" className="text-brand">Retour aux duels</Link></div>
  }

  // ---- Résultats comparés
  if (duel.status === 'completed') {
    const rows: [string, string | number, string | number][] = [
      ['Vitesse (MPM)', duel.wpm1, duel.wpm2], ['Précision', `${duel.accuracy1}%`, `${duel.accuracy2}%`], ['Erreurs', duel.errors1, duel.errors2],
      ['Progression', `${Math.round((duel.progress1 / total) * 100)}%`, `${Math.round((duel.progress2 / total) * 100)}%`],
      ['Points gagnés', `+${duel.points1 ?? 0}`, `+${duel.points2 ?? 0}`],
      ['Temps', duel.finishedAt1 && duel.startAt ? `${Math.round((duel.finishedAt1 - duel.startAt) / 1000)} s` : '—', duel.finishedAt2 && duel.startAt ? `${Math.round((duel.finishedAt2 - duel.startAt) / 1000)} s` : '—'],
    ]
    const won = duel.winner === me
    const verdict = !duel.winner ? 'Égalité' : slot === 0 ? `${duel.winner === duel.player1 ? duel.player1Name : duel.player2Name} gagne` : won ? 'Victoire !' : 'Défaite'
    const myPoints = (slot === 1 ? duel.points1 : duel.points2) ?? 0
    const nobodyTyped = duel.progress1 === 0 && duel.progress2 === 0
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8">
        {header}
        <Modal open={resultOpen} onClose={() => setResultOpen(false)} title={verdict} size="max-w-md">
          <div className="text-center">
            <Trophy className={`mx-auto mb-3 ${won ? 'text-yellow-400' : 'text-muted'}`} size={48} />
            <p className="text-muted">
              {nobodyTyped ? "Personne n'a tapé : aucun point attribué." : won ? `Bien joué ! Tu bats ${oppName}.` : duel.winner ? `${oppName} remporte ce duel. Revanche ?` : 'Match nul, belle bataille.'}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-surface-2 p-3"><div className="text-2xl font-bold">{slot === 1 ? duel.wpm1 : duel.wpm2}</div><div className="text-muted">MPM</div></div>
              <div className="rounded-xl bg-surface-2 p-3"><div className="text-2xl font-bold text-brand">+{myPoints}</div><div className="text-muted">points</div></div>
            </div>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button onClick={() => setResultOpen(false)} className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-[#E21D6D]">Voir les stats des deux joueurs</button>
              <Link href="/duel" className="rounded-lg border border-line-strong px-4 py-2 text-sm hover:bg-surface-2">Retour aux duels</Link>
            </div>
          </div>
        </Modal>
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="rounded-2xl border border-line bg-surface p-6 text-center backdrop-blur sm:p-8">
          <Trophy className={`mx-auto mb-2 ${duel.winner ? (won || slot === 0 ? 'text-yellow-400' : 'text-muted') : 'text-muted'}`} size={44} />
          <h2 className="text-2xl font-bold">{verdict}</h2>
          {nobodyTyped && <p className="mt-1 text-sm text-muted">Personne n&apos;a tapé : aucun point ni victoire n&apos;est attribué.</p>}
          <div className="mt-6 overflow-hidden rounded-xl border border-line text-sm">
            <div className="grid grid-cols-3 bg-surface-2 px-4 py-2 font-medium"><span /><span className={duel.winner === duel.player1 ? 'text-brand' : ''}>{duel.player1Name}</span><span className={duel.winner === duel.player2 ? 'text-brand' : ''}>{duel.player2Name}</span></div>
            {rows.map(([k, a, b]) => <div key={k} className="grid grid-cols-3 border-t border-line px-4 py-2"><span className="text-muted">{k}</span><span>{a}</span><span>{b}</span></div>)}
          </div>
          <div className="mt-6 flex justify-center gap-3">
            {slot > 0 && <Link href={`/duel/challenge?to=${slot === 1 ? duel.player2Username : duel.player1Username}`} className="rounded-lg bg-brand px-5 py-2 font-medium text-white hover:bg-[#E21D6D]">Revanche</Link>}
            <Link href="/duel" className="rounded-lg border border-line-strong px-5 py-2 hover:bg-surface-2">Retour</Link>
          </div>
        </motion.div>
      </div>
    )
  }

  // ---- Course (compte à rebours, frappe, fin anticipée)
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      {header}
      <div className="mb-6 space-y-3 rounded-2xl border border-line bg-surface p-4 backdrop-blur">
        <Bar label={myName} pct={myPct} you done={myFinished} />
        <Bar label={oppName} pct={oppPct} done={!!(slot === 2 ? duel.finishedAt1 : duel.finishedAt2)} />
        {timeLeft !== null && started && <div className="flex items-center justify-end gap-2 text-sm text-muted"><Clock size={14} />{timeLeft}s</div>}
      </div>

      {duel.status === 'finishing' && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-4 rounded-xl border border-brand/40 bg-brand/10 p-3 text-center text-sm">
          {duel.winner === me ? 'Tu as fini en premier ! Ton adversaire peut terminer pour comparer les scores.' : `${duel.winner === duel.player1 ? duel.player1Name : duel.player2Name} a fini en premier. Termine ton texte pour comparer les scores.`}
        </motion.div>
      )}

      <div className="relative">
        <TypingArea paragraphs={paragraphs} input={slot > 0 ? input : ''} />
        <AnimatePresence>
          {!started && (
            <motion.div key="cd" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex items-center justify-center rounded-2xl bg-[var(--bg)]/70 backdrop-blur-sm">
              <motion.span key={count} initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-7xl font-extrabold text-brand">{Math.max(count, 1)}</motion.span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {!started && slot === 1 && (
        <div className="mt-4 text-center">
          <button onClick={async () => { const r = await services.duels.cancel(duel.id, me!); if (r.success) { toast.info('Duel annulé.'); router.push('/duel') } else toast.error(r.error) }} className="rounded-lg border border-line-strong px-4 py-2 text-sm hover:bg-surface-2">Annuler le duel</button>
        </div>
      )}
      <p className="mt-3 text-center text-sm text-muted">
        {slot === 0 ? 'Tu regardes ce duel en direct.' : myFinished ? 'Terminé ! Les résultats arrivent…' : started ? 'Tape le texte, le défilement suit ton paragraphe.' : 'Prépare-toi…'}
      </p>
    </div>
  )
}
