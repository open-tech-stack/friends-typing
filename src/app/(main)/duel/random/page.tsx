'use client'

import { Bot, Loader2, Shuffle, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import BackButton from '@/components/ui/BackButton'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { randomTextId } from '@/lib/catalog'
import { fieldClass } from '@/components/TextPicker'
import { services } from '@/services'
import type { DuelMode, Lang } from '@/types/api'

const POLL = 2000

/**
 * Duel aléatoire : le joueur entre dans une file d'attente et est apparié à un VRAI joueur qui cherche aussi (même langue, même mode).
 * Après quelques secondes sans adversaire, il peut choisir de jouer contre un adversaire simulé ; il peut annuler à tout moment.
 */
export default function RandomDuelPage() {
  const router = useRouter()
  const { userData } = useAuth()
  const toast = useToast()
  const [lang, setLang] = useState<Lang>('fr')
  const [mode, setMode] = useState<DuelMode>('timed')
  const [phase, setPhase] = useState<'setup' | 'waiting'>('setup')
  const [waited, setWaited] = useState(0)
  const [botAfter, setBotAfter] = useState(25_000)
  const [maxWait, setMaxWait] = useState(120_000)
  const [busy, setBusy] = useState(false)
  const active = useRef(false)

  useEffect(() => { if (userData) setLang(userData.preferences.language as Lang) }, [userData?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const leave = useCallback(() => { if (active.current) { active.current = false; void services.duels.queueCancel() } }, [])
  // Quitter la page = quitter la file
  useEffect(() => () => leave(), [leave])
  useEffect(() => {
    window.addEventListener('pagehide', leave)
    return () => window.removeEventListener('pagehide', leave)
  }, [leave])

  const apply = useCallback((s: Awaited<ReturnType<typeof services.duels.queueStatus>>) => {
    if (!s.success) { toast.error(s.error); setPhase('setup'); active.current = false; return false }
    const m = s.data
    if (m.status === 'matched') { active.current = false; toast.success('Adversaire trouvé ! Le duel commence.'); router.replace(`/duel/${m.duelId}`); return false }
    if (m.status === 'expired') { active.current = false; setPhase('setup'); toast.info("Aucun joueur n'a été trouvé pour l'instant. Réessaie dans un moment ou joue contre un adversaire simulé."); return false }
    if (m.status === 'idle') { active.current = false; setPhase('setup'); return false }
    setWaited(m.waitedMs); setBotAfter(m.botOfferAfterMs); setMaxWait(m.maxWaitMs)
    return true
  }, [router, toast])

  const start = async () => {
    setBusy(true)
    const r = await services.duels.queueJoin({ lang, mode, paragraphs: 1, timeLimit: 60 })
    setBusy(false)
    if (!r.success) return void toast.error(r.error)
    active.current = true
    setPhase('waiting')
    if (r.data.status === 'matched') { active.current = false; router.replace(`/duel/${r.data.duelId}`); return }
    if (r.data.status === 'waiting') { setWaited(r.data.waitedMs); setBotAfter(r.data.botOfferAfterMs); setMaxWait(r.data.maxWaitMs) }
  }

  // Interrogation régulière (sert aussi de « je suis toujours là » pour la file)
  useEffect(() => {
    if (phase !== 'waiting') return
    const t = setInterval(async () => { if (active.current) apply(await services.duels.queueStatus()) }, POLL)
    return () => clearInterval(t)
  }, [phase, apply])

  const cancel = async () => {
    active.current = false
    await services.duels.queueCancel()
    setPhase('setup')
    toast.info('Recherche annulée.')
  }

  const playBot = async () => {
    if (!userData) return
    setBusy(true)
    active.current = false
    await services.duels.queueCancel()
    const online = await services.presence.listOnline(userData.id)
    const bots = online.filter((o) => o.simulated)
    const opp = bots[Math.floor(Math.random() * bots.length)]
    if (!opp) { setBusy(false); setPhase('setup'); return void toast.warning('Aucun adversaire simulé disponible pour le moment.') }
    const r = await services.duels.challenge(userData.id, { target: opp.id, textId: randomTextId(), lang, paragraphs: 1, mode, timeLimit: 60 })
    setBusy(false)
    if (r.success) router.replace(`/duel/${r.data.id}`); else { setPhase('setup'); toast.error(r.error) }
  }

  const canBot = waited >= botAfter
  const remaining = Math.max(0, Math.ceil((maxWait - waited) / 1000))

  return (
    <div className="container mx-auto max-w-lg px-4 py-8">
      <BackButton href="/duel" label="Retour aux duels" className="-ml-3 mb-3" />
      <div className="rounded-2xl border border-line bg-surface p-6 backdrop-blur-sm">
        <div className="mb-4 flex items-center gap-3"><Shuffle className="text-brand" size={28} /><h1 className="text-xl font-bold">Duel aléatoire</h1></div>

        {phase === 'setup' ? (
          <>
            <p className="mb-5 text-sm text-muted">Tu es mis en relation avec un autre joueur qui cherche un duel au même moment. Le thème est tiré au sort, le texte est le même pour vous deux.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs text-muted">Langue
                <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} className={`${fieldClass} mt-1`}><option value="fr">Français</option><option value="en">English</option></select>
              </label>
              <label className="text-xs text-muted">Mode
                <select value={mode} onChange={(e) => setMode(e.target.value as DuelMode)} className={`${fieldClass} mt-1`}><option value="timed">Minuteur (60 s)</option><option value="first-to-finish">Premier à finir</option></select>
              </label>
            </div>
            <button onClick={start} disabled={busy || !userData} className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-6 py-3 font-medium text-white hover:bg-[#E21D6D] disabled:opacity-60">
              {busy && <Loader2 size={16} className="animate-spin" />}Chercher un adversaire
            </button>
          </>
        ) : (
          <div className="text-center">
            <Loader2 className="mx-auto mb-4 animate-spin text-brand" size={40} />
            <h2 className="text-lg font-semibold">Recherche d&apos;un adversaire…</h2>
            <p className="mt-1 text-sm text-muted">{Math.floor(Math.max(0, waited) / 1000)} s d&apos;attente · annulation automatique dans {remaining} s</p>
            {canBot && <p className="mt-4 text-sm">Personne pour l&apos;instant. Tu peux continuer à attendre ou jouer tout de suite contre un adversaire simulé.</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {canBot && <button onClick={playBot} disabled={busy} className="flex items-center gap-2 rounded-lg bg-brand px-5 py-2 font-medium text-white hover:bg-[#E21D6D] disabled:opacity-60"><Bot size={16} />Jouer contre un adversaire simulé</button>}
              <button onClick={cancel} className="flex items-center gap-2 rounded-lg border border-line-strong px-5 py-2 hover:bg-surface-2"><X size={16} />Annuler la recherche</button>
            </div>
            <p className="mt-4 text-xs text-muted">Un duel contre un adversaire simulé rapporte moins de points qu&apos;un duel contre un vrai joueur.</p>
          </div>
        )}
      </div>
    </div>
  )
}
