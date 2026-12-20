'use client'

import { motion } from 'framer-motion'
import { Check, Loader2, Search, Swords, UserPlus } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import TextPicker, { type TextChoice } from '@/components/TextPicker'
import { useAuth } from '@/context/AuthContext'
import { BUILTIN_TRACKS, useMusic } from '@/context/MusicContext'
import { services } from '@/services'
import type { DuelMode, OnlineUser, PublicProfile } from '@/types/api'

function Challenge() {
  const { userData } = useAuth()
  const router = useRouter()
  const params = useSearchParams()
  const { custom } = useMusic()
  const [online, setOnline] = useState<OnlineUser[]>([])
  const [handle, setHandle] = useState(params.get('to') ?? '')
  const [target, setTarget] = useState<PublicProfile | null>(null)
  const [choice, setChoice] = useState<TextChoice>({ textId: 'technologie/ia', lang: 'fr', paragraphs: 0 })
  const [mode, setMode] = useState<DuelMode>('timed')
  const [timeLimit, setTimeLimit] = useState(60)
  const [musicId, setMusicId] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (userData) { services.presence.listOnline(userData.id).then(setOnline); setChoice((c) => ({ ...c, lang: userData.preferences.language })) } }, [userData?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Résolution du joueur visé (nom d'utilisateur ou code)
  useEffect(() => {
    const h = handle.trim()
    if (h.length < 3) { setTarget(null); return }
    let cancel = false
    services.users.findByHandle(h).then((r) => { if (!cancel) setTarget(r.success && r.data.id !== userData?.id ? r.data : null) })
    return () => { cancel = true }
  }, [handle, userData?.id])

  const send = async () => {
    if (!userData || !target) return
    setBusy(true)
    const r = await services.duels.challenge(userData.id, { target: target.id, ...choice, mode, timeLimit, musicId: musicId || undefined })
    setBusy(false)
    if (r.success) router.push(`/duel/${r.data.id}`); else setError(r.error)
  }

  const card = 'rounded-2xl border border-line bg-surface p-5 backdrop-blur-sm'
  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-4xl space-y-5">
        <div className="flex items-center gap-3"><Swords className="text-brand" size={30} /><h1 className="text-3xl font-bold">Défier un joueur</h1></div>

        <section className={card}>
          <h2 className="mb-3 font-semibold">1. Choisis ton adversaire</h2>
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} />
            <input value={handle} onChange={(e) => { setHandle(e.target.value); setError(null) }} placeholder="Nom d'utilisateur ou code joueur (ex. marie ou TR-4K9X2M)" className="w-full rounded-lg border border-line-strong bg-transparent py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-brand/50" />
          </div>
          {target ? (
            <p className="mb-3 flex items-center gap-2 rounded-lg bg-green-500/10 px-3 py-2 text-sm text-green-600 dark:text-green-400"><Check size={16} />{target.fullName} (@{target.username}) · {target.rank} · {target.bestWpm} MPM max</p>
          ) : handle.trim().length >= 3 && <p className="mb-3 text-sm text-muted">Aucun joueur trouvé pour « {handle} ».</p>}
          <p className="mb-2 text-xs text-muted">Joueurs en ligne</p>
          <div className="flex flex-wrap gap-2">
            {online.map((o) => <button key={o.id} onClick={() => setHandle(o.username)} className={`rounded-full border px-3 py-1 text-sm transition-colors ${target?.id === o.id ? 'border-brand bg-brand/15 text-brand' : 'border-line hover:bg-surface-2'}`}>{o.fullName}</button>)}
          </div>
        </section>

        <section className={card}>
          <h2 className="mb-3 font-semibold">2. Catégorie et thème <span className="text-xs font-normal text-muted">(c&apos;est toi qui choisis)</span></h2>
          <TextPicker value={choice} onChange={setChoice} />
        </section>

        <section className={card}>
          <h2 className="mb-3 font-semibold">3. Règles</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {([['timed', 'Minuteur', 'Meilleure vitesse à la fin du temps'], ['first-to-finish', 'Premier à finir', 'Le premier qui termine le texte gagne']] as const).map(([v, t, d]) => (
              <button key={v} onClick={() => setMode(v)} className={`rounded-xl border p-4 text-left transition-all ${mode === v ? 'border-brand bg-brand/10' : 'border-line hover:bg-surface-2'}`}><p className="font-medium">{t}</p><p className="text-sm text-muted">{d}</p></button>
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {mode === 'timed' && (
              <label className="block text-xs text-muted">Durée
                <select value={timeLimit} onChange={(e) => setTimeLimit(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm">{[30, 60, 90, 120, 180].map((s) => <option key={s} value={s}>{s} secondes</option>)}</select>
              </label>
            )}
            <label className="block text-xs text-muted">Musique de la partie
              <select value={musicId} onChange={(e) => setMusicId(e.target.value)} className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm">
                <option value="">Choix de chaque joueur</option>
                {BUILTIN_TRACKS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                {custom.filter((t) => t.kind === 'url').map((t) => <option key={t.id} value={t.id}>{t.name} (mon lien)</option>)}
              </select>
            </label>
          </div>
        </section>

        {error && <p className="text-sm text-red-500">{error}</p>}
        <button disabled={!target || busy} onClick={send} className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 font-semibold text-white transition hover:bg-[#E21D6D] disabled:opacity-40">
          {busy ? <Loader2 className="animate-spin" size={18} /> : <UserPlus size={18} />}Envoyer le défi
        </button>
      </motion.div>
    </div>
  )
}

export default function ChallengePage() {
  return <Suspense><Challenge /></Suspense>
}
