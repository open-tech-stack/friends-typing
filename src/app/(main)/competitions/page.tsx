'use client'

import { Calendar, ChevronRight, Plus, Search, Trophy, Users, Zap } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import BackButton from '@/components/ui/BackButton'
import { Skeleton } from '@/components/ui/Spinner'
import { useAuth } from '@/context/AuthContext'
import { labelFor } from '@/lib/catalog'
import { STATUS_LABEL, STATUS_STYLE } from '@/lib/competitionUi'
import { MODE_LABEL } from '@/lib/typing'
import { services } from '@/services'
import type { TR_Competition } from '@/types/api'

type Tab = 'mine' | 'live' | 'open' | 'done'
const TABS: { id: Tab; label: string }[] = [
  { id: 'mine', label: 'Mes compétitions' }, { id: 'live', label: 'En cours' }, { id: 'open', label: 'À venir' }, { id: 'done', label: 'Terminées' },
]
const when = (d: Date) => d.toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

/** Ligne compacte : tout l'essentiel sur une ligne, un seul clic pour ouvrir. */
function Row({ c, me }: { c: TR_Competition; me?: string }) {
  const l = labelFor(c.textId, c.lang)
  const joined = !!me && c.participants.includes(me)
  const cta = joined ? (c.status === 'in-progress' ? 'Participer' : c.status === 'completed' ? 'Résultats' : 'Ouvrir') : c.status === 'registration' ? "S'inscrire" : 'Voir'
  return (
    <Link href={`/competitions/${c.id}`} className="group flex items-center gap-3 rounded-xl border border-line bg-surface p-3 transition hover:border-brand/40 hover:bg-surface-2 sm:p-4">
      <span className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg sm:flex ${c.status === 'in-progress' ? 'bg-brand/15 text-brand' : 'bg-surface-2 text-muted'}`}>{c.status === 'in-progress' ? <Zap size={18} /> : <Trophy size={18} />}</span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-semibold">{c.name}</h3>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLE[c.status]}`}>{STATUS_LABEL[c.status]}</span>
          {joined && <span className="rounded-full bg-green-500/15 px-2 py-0.5 text-[11px] text-green-600 dark:text-green-400">Inscrit</span>}
        </div>
        <p className="mt-0.5 truncate text-xs text-muted">{l.theme} · {MODE_LABEL[c.mode]} · <Calendar size={11} className="mb-0.5 inline" /> {when(c.startTime)} · <Users size={11} className="mb-0.5 inline" /> {c.participants.length}{c.settings.maxParticipants ? `/${c.settings.maxParticipants}` : ''}</p>
      </div>
      <span className={`hidden shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium sm:block ${!joined && c.status === 'registration' ? 'bg-brand text-white' : 'border border-line-strong'}`}>{cta}</span>
      <ChevronRight size={18} className="shrink-0 text-muted transition group-hover:translate-x-0.5" />
    </Link>
  )
}

export default function CompetitionsPage() {
  const { userData } = useAuth()
  const [all, setAll] = useState<TR_Competition[] | null>(null)
  const [canCreate, setCanCreate] = useState(false)
  const [tab, setTab] = useState<Tab | null>(null)
  const [q, setQ] = useState('')

  useEffect(() => {
    const load = () => document.visibilityState === 'visible' && services.competitions.list().then(setAll)
    load()
    const t = setInterval(load, 8000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => { if (userData) services.competitions.canCreate(userData.id).then(setCanCreate) }, [userData])

  const me = userData?.id
  const groups = useMemo(() => {
    const list = all ?? []
    const sorted = (a: TR_Competition, b: TR_Competition) => +a.startTime - +b.startTime
    return {
      mine: list.filter((c) => me && c.participants.includes(me) && c.status !== 'cancelled' && c.status !== 'completed').sort(sorted),
      live: list.filter((c) => c.status === 'in-progress').sort(sorted),
      open: list.filter((c) => ['registration', 'upcoming', 'scheduled'].includes(c.status)).sort(sorted),
      done: list.filter((c) => c.status === 'completed').sort((a, b) => +b.endTime - +a.endTime).slice(0, 20),
    } satisfies Record<Tab, TR_Competition[]>
  }, [all, me])

  // Onglet par défaut : mes compétitions s'il y en a, sinon en cours, sinon à venir
  const active: Tab = tab ?? (groups.mine.length ? 'mine' : groups.live.length ? 'live' : 'open')
  const shown = groups[active].filter((c) => !q.trim() || `${c.name} ${labelFor(c.textId, c.lang).theme}`.toLowerCase().includes(q.trim().toLowerCase()))

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mx-auto max-w-4xl">
        <BackButton href="/dashboard" label="Retour à l'accueil" className="-ml-3 mb-2" />
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <Trophy className="text-brand" size={30} />
          <h1 className="text-2xl font-bold sm:text-3xl">Compétitions</h1>
          <div className="ml-auto flex gap-2">
            <Link href="/competitions/join" className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm text-white hover:bg-[#E21D6D]"><Users size={16} />Rejoindre avec un code</Link>
            {canCreate && <Link href="/competitions/create" className="flex items-center gap-2 rounded-lg border border-brand px-4 py-2 text-sm text-brand hover:bg-brand/10"><Plus size={16} />Créer</Link>}
          </div>
        </div>

        <div role="tablist" className="mb-4 flex flex-wrap items-center gap-2">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={active === t.id} onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-sm transition ${active === t.id ? 'bg-brand text-white' : 'border border-line hover:bg-surface-2'}`}>
              {t.label}{all && <span className={`ml-1.5 text-xs ${active === t.id ? 'text-white/80' : 'text-muted'}`}>{groups[t.id].length}</span>}
            </button>
          ))}
          <div className="relative ml-auto w-full sm:w-56">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" aria-label="Rechercher une compétition" className="w-full rounded-full border border-line-strong bg-transparent py-1.5 pl-8 pr-3 text-sm outline-none focus:ring-2 focus:ring-brand/40" />
          </div>
        </div>

        <div className="space-y-2">
          {!all ? <><Skeleton className="h-16" /><Skeleton className="h-16" /><Skeleton className="h-16" /></>
            : shown.length ? shown.map((c) => <Row key={c.id} c={c} me={me} />)
            : <p className="rounded-xl border border-line bg-surface p-6 text-center text-muted">{q ? 'Aucun résultat pour cette recherche.' : active === 'mine' ? 'Tu n’es inscrit à aucune compétition à venir.' : active === 'live' ? 'Aucune compétition en cours.' : active === 'open' ? 'Aucune compétition programmée pour le moment.' : 'Aucune compétition terminée.'}</p>}
        </div>

        <p className="mt-6 text-xs text-muted">
          {canCreate ? '' : <>Les compétitions sont organisées par l&apos;administrateur et par les experts (certification Or ou Platine). <Link href="/certifications" className="text-brand">Voir ma progression</Link>. </>}
          <Link href="/competitions/history" className="text-brand">Mon historique</Link>
        </p>
      </div>
    </div>
  )
}
