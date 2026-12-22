'use client'

import { Check, Loader2, Lock, Trophy } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import TextPicker, { type TextChoice } from '@/components/TextPicker'
import { useAuth } from '@/context/AuthContext'
import BackButton from '@/components/ui/BackButton'
import DurationField from '@/components/DurationField'
import { useParagraphs } from '@/hooks/useParagraphs'
import { useToast } from '@/context/ToastContext'
import { BUILTIN_TRACKS, useMusic } from '@/context/MusicContext'
import { services } from '@/services'
import type { DuelMode, TR_Competition } from '@/types/api'

const pad = (n: number) => String(n).padStart(2, '0')
const local = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
const plus = (h: number) => local(new Date(Date.now() + h * 3_600_000))

const input = 'w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand/50'

export default function CreateCompetitionPage() {
  const { userData } = useAuth()
  const { custom } = useMusic()
  const [allowed, setAllowed] = useState<boolean | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [choice, setChoice] = useState<TextChoice>({ textId: 'technologie/ia', lang: 'fr', paragraphs: 0 })
  const [mode, setMode] = useState<DuelMode>('timed')
  const [durationSec, setDurationSec] = useState<number | null>(120)
  const toast = useToast()
  const { list: paras } = useParagraphs(choice.textId, choice.lang, choice.paragraphs)
  const totalChars = paras.join(' ').length
  const [regStart, setRegStart] = useState(plus(0))
  const [regEnd, setRegEnd] = useState(plus(24))
  const [start, setStart] = useState(plus(25))
  const [end, setEnd] = useState('')
  const [max, setMax] = useState(0)
  const [prize, setPrize] = useState('')
  const [isPrivate, setPrivate] = useState(false)
  const [musicId, setMusicId] = useState('calm-pad')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [created, setCreated] = useState<TR_Competition | null>(null)

  useEffect(() => { if (userData) services.competitions.canCreate(userData.id).then(setAllowed) }, [userData])

  if (allowed === null) return <div className="flex h-[40vh] items-center justify-center text-muted"><Loader2 className="animate-spin" /></div>
  if (!allowed) {
    return (
      <div className="container mx-auto max-w-xl px-4 py-16 text-center">
        <Lock className="mx-auto mb-4 text-muted" size={40} />
        <h1 className="mb-2 text-2xl font-bold">Création réservée</h1>
        <p className="mb-6 text-muted">Les compétitions sont créées par l&apos;administrateur et par les joueurs experts (certification Or ou Platine).</p>
        <Link href="/certifications" className="rounded-lg bg-brand px-5 py-2 text-white">Voir ma progression</Link>
      </div>
    )
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (mode === 'timed' && !durationSec) return void toast.warning("La durée saisie n'est pas réaliste pour la longueur de ce texte.", 'Durée invalide')
    if (new Date(regEnd) > new Date(start)) return void toast.warning("Les inscriptions doivent se terminer avant le départ.", 'Calendrier incohérent')
    setBusy(true)
    const iso = (v: string) => new Date(v).toISOString()
    const r = await services.competitions.create(userData!.id, {
      name, description, ...choice, mode, durationSec: mode === 'timed' ? durationSec ?? 0 : 0, registrationStart: iso(regStart), registrationEnd: iso(regEnd), startTime: iso(start),
      endTime: end ? iso(end) : undefined, isPrivate, prize: prize || undefined, maxParticipants: max || undefined, musicId,
    })
    setBusy(false)
    if (r.success) { setCreated(r.data); toast.success(`« ${r.data.name} » est programmée.`, 'Compétition créée') } else { setError(r.error); toast.error(r.error, 'Création impossible') }
  }

  if (created) {
    return (
      <div className="container mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-brand/15"><Check className="text-brand" size={32} /></div>
        <h1 className="mb-2 text-2xl font-bold">Compétition créée !</h1>
        <p className="mb-2 text-muted">« {created.name} » ouvrira ses inscriptions le {created.registrationStart.toLocaleString('fr-FR')}.</p>
        {created.code && <p className="mb-6">Code d&apos;invitation : <span className="font-mono font-semibold">{created.code}</span></p>}
        <div className="flex justify-center gap-3"><Link href={`/competitions/${created.id}`} className="rounded-lg bg-brand px-5 py-2 text-white">Voir la compétition</Link><Link href="/competitions" className="rounded-lg border border-line-strong px-5 py-2">Toutes les compétitions</Link></div>
      </div>
    )
  }

  const card = 'rounded-2xl border border-line bg-surface p-5 backdrop-blur-sm'
  const lab = 'block text-xs text-muted'
  return (
    <form onSubmit={submit} className="container mx-auto max-w-3xl space-y-5 px-4 py-6">
      <BackButton href="/competitions" label="Retour aux compétitions" className="-ml-3" />
      <div className="flex items-center gap-3"><Trophy className="text-brand" size={30} /><h1 className="text-3xl font-bold">Créer une compétition</h1></div>

      <section className={card + ' space-y-3'}>
        <h2 className="font-semibold">Informations</h2>
        <label className={lab}>Titre<input className={input + ' mt-1'} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Tournoi de la rentrée" required /></label>
        <label className={lab}>Description<textarea className={input + ' mt-1'} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className={lab}>Participants max (0 = illimité)<input type="number" min={0} className={input + ' mt-1'} value={max} onChange={(e) => setMax(Number(e.target.value))} /></label>
          <label className={lab}>Récompense<input className={input + ' mt-1'} value={prize} onChange={(e) => setPrize(e.target.value)} placeholder="500 points, trophée…" /></label>
          <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={isPrivate} onChange={(e) => setPrivate(e.target.checked)} className="accent-[#FE277E]" />Privée (sur code)</label>
        </div>
      </section>

      <section className={card + ' space-y-3'}>
        <h2 className="font-semibold">Catégorie, thème et langue</h2>
        <TextPicker value={choice} onChange={setChoice} />
      </section>

      <section className={card + ' space-y-3'}>
        <h2 className="font-semibold">Mode</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {([['timed', 'Minuteur', 'Classement à la vitesse sur une durée fixe'], ['first-to-finish', 'Premier à finir', "Dès qu'un joueur termine, tout s'arrête ; le rang vient de la progression"]] as const).map(([v, t, d]) => (
            <button type="button" key={v} onClick={() => setMode(v)} className={`rounded-xl border p-4 text-left transition-all ${mode === v ? 'border-brand bg-brand/10' : 'border-line hover:bg-surface-2'}`}><p className="font-medium">{t}</p><p className="text-sm text-muted">{d}</p></button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {mode === 'timed' && <DurationField totalChars={totalChars} initial={120} onChange={setDurationSec} />}
          <label className={lab}>Musique de la compétition
            <select className={input + ' mt-1'} value={musicId} onChange={(e) => setMusicId(e.target.value)}>
              {BUILTIN_TRACKS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              {custom.filter((t) => t.kind === 'url').map((t) => <option key={t.id} value={t.id}>{t.name} (mon lien)</option>)}
            </select>
          </label>
        </div>
      </section>

      <section className={card + ' space-y-3'}>
        <h2 className="font-semibold">Calendrier</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={lab}>Ouverture des inscriptions<input type="datetime-local" className={input + ' mt-1'} value={regStart} onChange={(e) => setRegStart(e.target.value)} required /></label>
          <label className={lab}>Fin des inscriptions<input type="datetime-local" className={input + ' mt-1'} value={regEnd} onChange={(e) => setRegEnd(e.target.value)} required /></label>
          <label className={lab}>Date de début<input type="datetime-local" className={input + ' mt-1'} value={start} onChange={(e) => setStart(e.target.value)} required /></label>
          <label className={lab}>Date de fin (facultatif)<input type="datetime-local" className={input + ' mt-1'} value={end} onChange={(e) => setEnd(e.target.value)} /></label>
        </div>
      </section>

      {error && <p className="text-sm text-red-500">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-brand py-3 font-semibold text-white hover:bg-[#E21D6D] disabled:opacity-50">{busy ? 'Création…' : 'Créer la compétition'}</button>
    </form>
  )
}
