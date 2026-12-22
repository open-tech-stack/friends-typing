'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Clock, Swords, Trophy } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import Modal from '@/components/ui/Modal'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { services } from '@/services'
import type { DuelView, UpcomingCompetition } from '@/types/api'

const POLL = 15_000
const POSTPONE_MS = 60_000

const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`
}

/**
 * Alertes globales, quel que soit l'écran :
 *  - une compétition à laquelle le joueur est inscrit démarre dans ≤ 5 min (ou est en cours et reprenable) ;
 *  - un duel est en cours alors que le joueur est ailleurs.
 * Sur un écran « calme », une fenêtre propose de démarrer ; pendant une frappe (duel / compétition / test), un bandeau discret
 * permet de basculer, de remettre à plus tard ou d'ignorer : l'activité laissée de côté reste en attente et se reprend en y retournant.
 */
export default function ActivityAlerts() {
  const { userData } = useAuth()
  const router = useRouter()
  const path = usePathname()
  const toast = useToast()
  const [comps, setComps] = useState<UpcomingCompetition[]>([])
  const [duels, setDuels] = useState<DuelView[]>([])
  const [fetchedAt, setFetchedAt] = useState(() => Date.now())
  const [now, setNow] = useState(() => Date.now())
  const [snoozed, setSnoozed] = useState<Record<string, number>>({})
  const [dismissed, setDismissed] = useState<Record<string, true>>({})
  const [busy, setBusy] = useState(false)

  const uid = userData?.id
  const poll = useCallback(async () => {
    if (!uid || document.visibilityState === 'hidden') return
    const [c, d] = await Promise.all([services.competitions.upcoming(), services.duels.listForUser(uid)])
    setComps(c); setDuels(d.filter((x) => x.status === 'in-progress' || x.status === 'finishing')); setFetchedAt(Date.now())
  }, [uid])
  useEffect(() => {
    if (!uid) return
    void poll()
    const t = setInterval(poll, POLL)
    const vis = () => document.visibilityState === 'visible' && void poll()
    document.addEventListener('visibilitychange', vis)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', vis) }
  }, [uid, poll])
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])

  // Écran de frappe : on ne coupe pas le joueur avec une fenêtre modale
  const typingScreen = /^\/(duel\/[^/]+|competitions\/[^/]+|typing-test\/solo)$/.test(path) && !/^\/(duel\/(random|challenge)|competitions\/(create|join|history))$/.test(path)

  const compAlerts = useMemo(() => comps.filter((c) => {
    if (!c.notify || c.finished || dismissed[c.id]) return false
    if (path === `/competitions/${c.id}`) return false // déjà sur la page
    return (snoozed[c.id] ?? 0) <= now
  }), [comps, dismissed, snoozed, now, path])

  const duelAlerts = useMemo(() => duels.filter((d) => {
    if (path === `/duel/${d.id}` || dismissed[d.id]) return false
    const mine = d.player1 === uid ? d.finishedAt1 : d.finishedAt2
    return !mine && (snoozed[d.id] ?? 0) <= now
  }), [duels, dismissed, snoozed, now, path, uid])

  const snooze = (id: string) => setSnoozed((s) => ({ ...s, [id]: Date.now() + POSTPONE_MS }))
  const ignore = (id: string) => setDismissed((s) => ({ ...s, [id]: true }))

  const goComp = async (c: UpcomingCompetition) => {
    setBusy(true)
    if (c.started && !c.finished) {
      const r = await services.competitions.begin(uid!, c.id) // démarre ou reprend l'épreuve
      if (!r.success) toast.error(r.error)
    }
    setBusy(false)
    ignore(c.id)
    router.push(`/competitions/${c.id}`)
  }

  const modalComp = !typingScreen ? compAlerts[0] : undefined
  const left = (c: UpcomingCompetition) => c.startsInMs - (now - fetchedAt)

  if (!uid) return null
  return (
    <>
      <Modal open={!!modalComp} onClose={() => modalComp && snooze(modalComp.id)} title={modalComp ? (modalComp.started ? 'Compétition en cours' : 'Ta compétition va commencer') : ''} size="max-w-md">
        {modalComp && (
          <div className="text-center">
            <Trophy className="mx-auto mb-3 text-brand" size={44} />
            <p className="text-lg font-semibold">{modalComp.name}</p>
            <p className="mt-1 flex items-center justify-center gap-2 text-muted">
              <Clock size={16} />
              {modalComp.started
                ? modalComp.left ? 'Tu as quitté l’épreuve : tu peux reprendre là où tu t’étais arrêté.' : 'Elle a démarré : tu peux la rejoindre ou la reprendre.'
                : left(modalComp) > 0 ? `Départ dans ${mmss(left(modalComp))}` : 'Départ imminent'}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <button disabled={busy} onClick={() => goComp(modalComp)} className="rounded-lg bg-brand px-5 py-2 font-medium text-white hover:bg-[#E21D6D] disabled:opacity-60">
                {modalComp.started ? (modalComp.left ? 'Reprendre' : 'Rejoindre maintenant') : 'Ouvrir la compétition'}
              </button>
              <button onClick={() => snooze(modalComp.id)} className="rounded-lg border border-line-strong px-4 py-2 hover:bg-surface-2">Plus tard</button>
              <button onClick={() => ignore(modalComp.id)} className="rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface-2">Ignorer</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Bandeaux discrets (pendant une frappe, ou duel en cours ailleurs) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4">
        <AnimatePresence>
          {typingScreen && compAlerts.map((c) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="pointer-events-auto flex w-full max-w-xl flex-wrap items-center gap-3 rounded-2xl border border-brand/40 bg-nav p-3 shadow-2xl backdrop-blur-xl">
              <Trophy size={18} className="text-brand" />
              <span className="min-w-0 flex-1 text-sm"><b>{c.name}</b> {c.started ? 'est en cours' : `démarre dans ${mmss(left(c))}`}. Ton activité actuelle reste en attente.</span>
              <button onClick={() => goComp(c)} className="rounded-lg bg-brand px-3 py-1 text-sm font-medium text-white">{c.started ? 'Rejoindre' : 'Voir'}</button>
              <button onClick={() => snooze(c.id)} className="rounded-lg border border-line-strong px-3 py-1 text-sm">Plus tard</button>
              <button onClick={() => ignore(c.id)} className="text-xs text-muted hover:underline">Ignorer</button>
            </motion.div>
          ))}
          {duelAlerts.map((d) => (
            <motion.div key={d.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="pointer-events-auto flex w-full max-w-xl flex-wrap items-center gap-3 rounded-2xl border border-brand/40 bg-nav p-3 shadow-2xl backdrop-blur-xl">
              <Swords size={18} className="text-brand" />
              <span className="min-w-0 flex-1 text-sm">Duel en cours contre <b>{d.player1 === uid ? d.player2Name : d.player1Name}</b>. Tu peux le rejoindre tant qu&apos;il n&apos;est pas terminé.</span>
              <button onClick={() => { ignore(d.id); router.push(`/duel/${d.id}`) }} className="rounded-lg bg-brand px-3 py-1 text-sm font-medium text-white">Rejoindre</button>
              <button onClick={() => snooze(d.id)} className="rounded-lg border border-line-strong px-3 py-1 text-sm">Plus tard</button>
              <button onClick={() => ignore(d.id)} className="text-xs text-muted hover:underline">Ignorer</button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  )
}
