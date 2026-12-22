'use client'

import { motion } from 'framer-motion'
import { Check, Loader2, Search, Swords, UserPlus } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import TextPicker, { type TextChoice } from '@/components/TextPicker'
import DurationField from '@/components/DurationField'
import BackButton from '@/components/ui/BackButton'
import { useParagraphs } from '@/hooks/useParagraphs'
import { useToast } from '@/context/ToastContext'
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
  const [timeLimit, setTimeLimit] = useState<number | null>(60)
  const [searching, setSearching] = useState(false)
  const [notFound, setNotFound] = useState(false)
  const toast = useToast()
  const { list: paras } = useParagraphs(choice.textId, choice.lang, choice.paragraphs)
  const totalChars = paras.join(' ').length
  const [musicId, setMusicId] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (userData) { services.presence.listOnline(userData.id).then(setOnline); setChoice((c) => ({ ...c, lang: userData.preferences.language })) } }, [userData?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Résolution du joueur visé (nom d'utilisateur, code joueur ou e-mail), avec attente pour ne pas saturer l'API
  useEffect(() => {
    const h = handle.trim()
    setNotFound(false)
    if (h.length < 3) { setTarget(null); setSearching(false); return }
    let cancel = false
    setSearching(true)
    const t = setTimeout(() => {
      services.users.findByHandle(h).then((r) => {
        if (cancel) return
        setSearching(false)
        if (r.success && r.data.id === userData?.id) { setTarget(null); setNotFound(false); setError('Tu ne peux pas te défier toi-même.'); return }
        setTarget(r.success ? r.data : null)
        setNotFound(!r.success)
      })
    }, 350)
    return () => { cancel = true; clearTimeout(t) }
  }, [handle, userData?.id])

  const send = async () => {
    if (!userData || !target) return
    if (mode === 'timed' && !timeLimit) return void toast.warning('Choisis une durée réaliste pour la longueur du texte.', 'Durée invalide')
    setBusy(true)
    const r = await services.duels.challenge(userData.id, { target: target.id, ...choice, mode, timeLimit: mode === 'timed' ? timeLimit ?? 60 : 0, musicId: musicId || undefined })
    setBusy(false)
    if (r.success) { toast.success(`Défi envoyé à ${target.fullName}. En attente de sa réponse…`, 'Défi envoyé'); router.push(`/duel/${r.data.id}`) }
    else { setError(r.error); toast.error(r.error, 'Défi non envoyé') }
  }

  const card = 'rounded-2xl border border-line bg-surface p-5 backdrop-blur-sm'
  return (
    <div className="container mx-auto px-4 py-6">
      <BackButton href="/duel" label="Retour aux duels" className="-ml-3 mb-2" />
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-4xl space-y-5">
        <div className="flex items-center gap-3"><Swords className="text-brand" size={30} /><h1 className="text-3xl font-bold">Défier un joueur</h1></div>

        <section className={card}>
          <h2 className="mb-3 font-semibold">1. Choisis ton adversaire</h2>
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} />
            <input value={handle} onChange={(e) => { setHandle(e.target.value); setError(null) }} placeholder="Pseudo, code joueur ou e-mail (ex. marie, TR-4K9X2M, marie@mail.com)" className="w-full rounded-lg border border-line-strong bg-transparent py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-brand/50" />
          </div>
          {target ? (
            <p className="mb-3 flex items-center gap-2 rounded-lg bg-green-500/10 px-3 py-2 text-sm text-green-600 dark:text-green-400"><Check size={16} />{target.fullName} (@{target.username}) · {target.rank} · {target.bestWpm} MPM max</p>
          ) : searching ? <p className="mb-3 flex items-center gap-2 text-sm text-muted"><Loader2 size={14} className="animate-spin" />Recherche…</p>
            : notFound && <p className="mb-3 rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-600 dark:text-amber-400">Joueur introuvable : « {handle.trim()} ». Vérifie l&apos;orthographe du pseudo, du code ou de l&apos;e-mail (le joueur doit avoir un profil public).</p>}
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
              <DurationField totalChars={totalChars} initial={60} onChange={setTimeLimit} />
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
