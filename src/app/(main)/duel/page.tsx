'use client'

import { motion } from 'framer-motion'
import { Check, Copy, Eye, Swords, Trophy, UserPlus, Users, X, Zap } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import BackButton from '@/components/ui/BackButton'
import { useToast } from '@/context/ToastContext'
import { labelFor } from '@/lib/catalog'
import { MODE_LABEL } from '@/lib/typing'
import { services } from '@/services'
import type { DuelView, OnlineUser, TR_LeaderboardEntry } from '@/types/api'

const TABS = [['online', 'Joueurs en ligne'], ['live', 'En direct'], ['history', 'Mes duels'], ['ranking', 'Classement']] as const
type Tab = (typeof TABS)[number][0]

export default function DuelPage() {
  const { userData } = useAuth()
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('online')
  const [online, setOnline] = useState<OnlineUser[]>([])
  const [live, setLive] = useState<DuelView[]>([])
  const [mine, setMine] = useState<DuelView[]>([])
  const [incoming, setIncoming] = useState<DuelView[]>([])
  const [board, setBoard] = useState<TR_LeaderboardEntry[]>([])
  const [copied, setCopied] = useState(false)
  const [query, setQuery] = useState('')
  const toast = useToast()

  const load = useCallback(async () => {
    if (!userData || document.visibilityState === 'hidden') return
    const [o, l, m, i, b] = await Promise.all([services.presence.listOnline(userData.id), services.duels.listLive(), services.duels.listForUser(userData.id), services.duels.incoming(userData.id), services.leaderboard.top(10)])
    setOnline(o); setLive(l); setMine(m); setIncoming(i); setBoard(b)
  }, [userData])
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t) }, [load])

  if (!userData) return null
  const st = userData.stats
  const filtered = online.filter((o) => !query || `${o.username} ${o.fullName} ${o.playerCode}`.toLowerCase().includes(query.toLowerCase()))
  const copy = async () => { try { await navigator.clipboard.writeText(userData.playerCode); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch {} }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mx-auto max-w-6xl">
        <BackButton href="/dashboard" label="Retour à l'accueil" className="-ml-3 mb-2" />
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <Swords className="text-brand" size={32} />
          <h1 className="text-3xl font-bold">Duels</h1>
          <div className="ml-auto flex gap-2">
            <Link href="/duel/random" className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-white hover:bg-[#E21D6D]"><Zap size={16} />Duel rapide</Link>
            <Link href="/duel/challenge" className="flex items-center gap-2 rounded-lg border border-brand px-4 py-2 text-brand hover:bg-brand/10"><UserPlus size={16} />Défier un joueur</Link>
          </div>
        </div>

        {/* Mon code joueur */}
        <div className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface p-4 backdrop-blur-sm">
          <div className="text-sm text-muted">Ton identité de joueur</div>
          <div className="font-semibold">@{userData.username}</div>
          <button onClick={copy} className="flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-1.5 font-mono text-sm hover:bg-surface-3" title="Copier le code">
            {userData.playerCode}{copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
          </button>
          <span className="text-xs text-muted">Partage ton code ou ton nom d&apos;utilisateur : il permet de te défier, jamais d&apos;accéder à ton compte.</span>
        </div>

        {/* Défis reçus */}
        {incoming.map((d) => (
          <motion.div key={d.id} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-brand/40 bg-brand/10 p-4">
            <Swords className="text-brand" size={20} />
            <div className="min-w-0 flex-1">
              <p className="font-medium">{d.player1Name} (@{d.player1Username}) te défie</p>
              <p className="text-sm text-muted">{labelFor(d.textId, d.lang).category} · {labelFor(d.textId, d.lang).theme} · {MODE_LABEL[d.mode]}</p>
            </div>
            <button onClick={async () => { const r = await services.duels.respond(d.id, userData.id, true); if (r.success) { toast.success(`Défi accepté : duel contre ${d.player1Name}.`); router.push(`/duel/${d.id}`) } else toast.error(r.error) }} className="flex items-center gap-1 rounded-lg bg-brand px-4 py-2 text-white hover:bg-[#E21D6D]"><Check size={16} />Accepter</button>
            <button onClick={async () => { await services.duels.respond(d.id, userData.id, false); toast.info(`Défi de ${d.player1Name} refusé.`); load() }} className="flex items-center gap-1 rounded-lg border border-line-strong px-4 py-2 hover:bg-surface-2"><X size={16} />Refuser</button>
          </motion.div>
        ))}

        <div className="mb-6 flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1 backdrop-blur-sm">
          {TABS.map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} className={`relative whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${tab === id ? 'text-white' : 'text-muted hover:text-fg'}`}>
              {tab === id && <motion.span layoutId="duel-tab" className="absolute inset-0 rounded-lg bg-brand" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span className="relative">{label}{id === 'online' ? ` (${online.length})` : ''}</span>
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {tab === 'online' && (
              <div className="rounded-2xl border border-line bg-surface p-5 backdrop-blur-sm">
                <div className="mb-4 flex items-center gap-3"><Users className="text-brand" size={20} /><h2 className="text-lg font-semibold">Joueurs en ligne</h2>
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher…" className="ml-auto w-40 rounded-lg border border-line bg-transparent px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-brand/50" /></div>
                <div className="space-y-2">
                  {filtered.length === 0 && <p className="py-6 text-center text-muted">Aucun joueur ne correspond.</p>}
                  {filtered.map((o) => (
                    <div key={o.id} className="flex items-center gap-3 rounded-xl bg-sunken p-3">
                      <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-brand/15 font-semibold text-brand">{o.fullName[0]}<span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[var(--bg)] bg-green-500" /></span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{o.fullName} {o.simulated && <span className="ml-1 rounded bg-surface-3 px-1.5 py-0.5 text-[10px] text-muted">IA</span>}</p>
                        <p className="text-xs text-muted">@{o.username} · {o.rank} · {o.bestWpm} MPM max</p>
                      </div>
                      <Link href={`/duel/challenge?to=${o.username}`} className="rounded-lg bg-brand px-3 py-1.5 text-sm text-white hover:bg-[#E21D6D]">Défier</Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {tab === 'live' && (
              <div className="space-y-3">
                {live.map((d) => (
                  <div key={d.id} className="rounded-2xl border border-line bg-surface p-4 backdrop-blur-sm">
                    <div className="mb-2 flex items-center justify-between text-sm"><span className="font-medium">{d.player1Name} vs {d.player2Name}</span><span className="rounded-full bg-red-500/15 px-2 py-0.5 text-xs text-red-500">● Live</span></div>
                    {[[d.player1Name, d.progress1], [d.player2Name, d.progress2]].map(([n, p]) => (
                      <div key={n as string} className="mb-1.5"><div className="mb-0.5 flex justify-between text-xs text-muted"><span>{n}</span><span>{Math.round(((p as number) / d.totalChars) * 100)}%</span></div><div className="h-1.5 rounded-full bg-surface-2"><div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${Math.min(100, ((p as number) / d.totalChars) * 100)}%` }} /></div></div>
                    ))}
                    <Link href={`/duel/${d.id}`} className="mt-2 inline-flex items-center gap-1 text-sm text-brand"><Eye size={14} />Observer</Link>
                  </div>
                ))}
              </div>
            )}
            {tab === 'history' && (
              <div className="rounded-2xl border border-line bg-surface p-5 backdrop-blur-sm">
                {mine.length === 0 && <p className="py-6 text-center text-muted">Aucun duel pour l&apos;instant. Lance un duel rapide !</p>}
                <div className="space-y-2">
                  {mine.map((d) => {
                    const meIs1 = d.player1 === userData.id
                    const result = d.status === 'completed' ? (!d.winner ? 'Égalité' : d.winner === userData.id ? 'Victoire' : 'Défaite') : { pending: 'En attente', declined: 'Refusé', cancelled: 'Annulé' }[d.status as string] ?? 'En cours'
                    return (
                      <Link key={d.id} href={`/duel/${d.id}`} className="flex items-center justify-between rounded-xl bg-sunken p-3 hover:bg-surface-2">
                        <div><p className="font-medium">vs {meIs1 ? d.player2Name : d.player1Name}</p><p className="text-xs text-muted">{d.createdAt.toLocaleString('fr-FR')} · {MODE_LABEL[d.mode]}</p></div>
                        <div className="text-right"><p className={`text-sm font-semibold ${result === 'Victoire' ? 'text-green-500' : result === 'Défaite' ? 'text-red-500' : 'text-muted'}`}>{result}</p>{d.status === 'completed' && <p className="text-xs text-muted">{meIs1 ? d.wpm1 : d.wpm2} MPM</p>}</div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}
            {tab === 'ranking' && (
              <div className="rounded-2xl border border-line bg-surface p-5 backdrop-blur-sm">
                <div className="mb-3 flex items-center gap-2"><Trophy className="text-yellow-400" size={20} /><h2 className="text-lg font-semibold">Classement</h2></div>
                <div className="space-y-2">
                  {board.map((e) => (
                    <div key={e.userId} className={`flex items-center justify-between rounded-lg p-3 ${e.userId === userData.id ? 'bg-brand/10' : 'bg-sunken'}`}>
                      <div className="flex items-center gap-3"><span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm ${e.rank <= 3 ? 'bg-yellow-400/20 text-yellow-500' : 'bg-surface-2'}`}>{e.rank}</span><span className={e.userId === userData.id ? 'font-bold text-brand' : ''}>{e.userId === userData.id ? 'Toi' : e.fullName}</span></div>
                      <span className="font-bold">{e.wpm} MPM</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-line bg-surface p-5 backdrop-blur-sm">
              <h3 className="mb-3 font-semibold">Mes statistiques</h3>
              <dl className="space-y-2 text-sm">
                {[['Victoires', st.duelsWon], ['Défaites', st.duelsLost], ['Meilleure vitesse', `${st.bestWpm} MPM`], ['Précision moyenne', `${st.accuracy}%`], ['Rang', st.rank]].map(([k, v]) => (
                  <div key={k as string} className="flex justify-between"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>
                ))}
              </dl>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-5 text-sm text-muted backdrop-blur-sm">
              <p className="mb-1 font-semibold text-fg">Deux modes de duel</p>
              <p><strong className="text-fg">Minuteur</strong> : celui qui a la meilleure vitesse à la fin du temps gagne.</p>
              <p className="mt-1"><strong className="text-fg">Premier à finir</strong> : le premier qui termine le texte gagne ; l&apos;autre peut finir pour comparer les scores.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
