'use client'

import { motion } from 'framer-motion'
import { Calendar, Clock, Plus, Trophy, Users, Zap } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { labelFor } from '@/lib/catalog'
import { MODE_LABEL } from '@/lib/typing'
import { STATUS_LABEL, STATUS_STYLE } from '@/lib/competitionUi'
import { services } from '@/services'
import type { TR_Competition } from '@/types/api'

function Card({ c, me, i }: { c: TR_Competition; me?: string; i: number }) {
  const l = labelFor(c.textId, c.lang)
  const joined = !!me && c.participants.includes(me)
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -4 }} className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm backdrop-blur-sm">
      <div className="mb-3 flex items-start justify-between gap-2">
        <h3 className="text-lg font-semibold">{c.name}</h3>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[c.status]}`}>{STATUS_LABEL[c.status]}</span>
      </div>
      <p className="mb-4 text-sm text-muted">{l.category} · {l.theme} · {MODE_LABEL[c.mode]}</p>
      <div className="mb-5 space-y-2 text-sm">
        <div className="flex items-center gap-2"><Users size={15} className="text-[#3B556D]" />{c.participants.length}{c.settings.maxParticipants ? ` / ${c.settings.maxParticipants}` : ''} inscrits</div>
        <div className="flex items-center gap-2"><Calendar size={15} className="text-[#3B556D]" />Départ : {c.startTime.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</div>
        <div className="flex items-center gap-2"><Clock size={15} className="text-[#3B556D]" />Inscriptions jusqu&apos;au {c.registrationEnd.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</div>
        {c.tags?.[0] && <div className="flex items-center gap-2"><Trophy size={15} className="text-yellow-500" />{c.tags[0]}</div>}
      </div>
      <Link href={`/competitions/${c.id}`} className={`mt-auto block rounded-lg py-2 text-center text-sm font-medium transition-colors ${joined || c.status !== 'registration' ? 'border border-line-strong hover:bg-surface-2' : 'bg-brand text-white hover:bg-[#E21D6D]'}`}>
        {joined ? (c.status === 'in-progress' ? 'Participer' : 'Voir ma compétition') : c.status === 'registration' ? "S'inscrire" : 'Voir les détails'}
      </Link>
    </motion.div>
  )
}

export default function CompetitionsPage() {
  const { userData } = useAuth()
  const [all, setAll] = useState<TR_Competition[]>([])
  const [canCreate, setCanCreate] = useState(false)
  useEffect(() => {
    const load = () => services.competitions.list().then(setAll)
    load()
    const t = setInterval(load, 5000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => { if (userData) services.competitions.canCreate(userData.id).then(setCanCreate) }, [userData])

  const live = all.filter((c) => c.status === 'in-progress')
  const open = all.filter((c) => ['registration', 'upcoming', 'scheduled'].includes(c.status))
  const done = all.filter((c) => c.status === 'completed').slice(-3).reverse()
  const st = userData?.stats

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <Trophy className="text-brand" size={32} />
          <h1 className="text-3xl font-bold">Compétitions</h1>
          <div className="ml-auto flex gap-3">
            <Link href="/competitions/join" className="flex items-center gap-2 rounded-lg bg-brand px-5 py-2 text-white hover:bg-[#E21D6D]"><Users size={18} />Rejoindre</Link>
            {canCreate && <Link href="/competitions/create" className="flex items-center gap-2 rounded-lg border border-brand px-5 py-2 text-brand hover:bg-brand/10"><Plus size={18} />Créer</Link>}
          </div>
        </div>
        {!canCreate && <p className="mb-6 rounded-xl border border-line bg-surface p-3 text-sm text-muted">Les compétitions sont organisées par l&apos;administrateur et par les experts (certification Or ou Platine). <Link href="/certifications" className="text-brand">Voir ma progression</Link></p>}

        {live.length > 0 && (<section className="mb-10"><h2 className="mb-4 flex items-center gap-2 text-xl font-semibold"><Zap className="text-brand" size={22} />En cours</h2><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{live.map((c, i) => <Card key={c.id} c={c} me={userData?.id} i={i} />)}</div></section>)}
        <section className="mb-10"><h2 className="mb-4 flex items-center gap-2 text-xl font-semibold"><Calendar className="text-[#3B556D]" size={22} />À venir</h2>
          {open.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{open.map((c, i) => <Card key={c.id} c={c} me={userData?.id} i={i} />)}</div> : <p className="text-muted">Aucune compétition programmée pour le moment.</p>}</section>
        {done.length > 0 && (<section className="mb-10"><div className="mb-4 flex items-center"><h2 className="text-xl font-semibold">Terminées récemment</h2><Link href="/competitions/history" className="ml-auto text-sm text-brand">Mon historique</Link></div><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{done.map((c, i) => <Card key={c.id} c={c} me={userData?.id} i={i} />)}</div></section>)}

        <section className="rounded-2xl border border-line bg-surface p-6 backdrop-blur-sm">
          <h2 className="mb-5 flex items-center gap-2 text-xl font-semibold"><Trophy className="text-yellow-500" size={22} />Mes performances</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[['Victoires', st?.competitionsWon ?? 0], ['Meilleure vitesse', `${st?.bestWpm ?? 0} MPM`], ['Précision max', `${st?.bestAccuracy ?? 0}%`], ['Rang', st?.rank ?? 'Bronze']].map(([k, v]) => <div key={k as string} className="rounded-xl bg-sunken p-4"><p className="mb-1 text-sm text-muted">{k}</p><p className="text-2xl font-bold">{v}</p></div>)}
          </div>
        </section>
      </div>
    </div>
  )
}
