'use client'

import { Calendar, Clock, Trophy, Users } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ContentCard } from '@/components/typing-test/ContentCard'
import { useAuth } from '@/context/AuthContext'
import { typingContent } from '@/lib/data'
import { services } from '@/services'
import type { TR_Competition } from '@/types/api'

export default function CompetitionPage() {
  const { id } = useParams<{ id: string }>()
  const { userData, refresh } = useAuth()
  const [comp, setComp] = useState<TR_Competition | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [input, setInput] = useState('')
  const [start, setStart] = useState<number | null>(null)
  const [left, setLeft] = useState(0)
  const submitted = useRef(false)
  const names = useRef<Record<string, string>>({})

  const load = useCallback(async () => {
    const r = await services.competitions.getById(id)
    if (r.success) {
      setComp(r.data)
      for (const uid of r.data.results.map((x) => x.userId)) {
        const u = await services.users.getById(uid)
        if (u.success) names.current[uid] = u.data.fullName
      }
    } else setError(r.error)
  }, [id])

  useEffect(() => { load() }, [load])

  const [cat, theme] = (comp?.textId ?? 'technologie/ia').split('/')
  const text = typingContent[cat]?.themes[theme] ?? typingContent.technologie.themes.ia
  const duration = comp ? Math.min(120, Math.round((+comp.endTime - +comp.startTime) / 1000)) : 60

  const finish = useCallback(async () => {
    if (submitted.current || !userData || !start) return
    submitted.current = true
    setPlaying(false)
    const minutes = Math.max((Date.now() - start) / 60000, 1 / 60)
    const correct = input.split('').filter((c, i) => c === text[i]).length
    const wpm = Math.round(correct / 5 / minutes)
    const accuracy = input.length ? Math.round((correct / input.length) * 100) : 0
    await services.competitions.submitResult(id, userData.id, { wpm, accuracy })
    await refresh()
    await load()
  }, [userData, start, input, text, id, refresh, load])

  useEffect(() => {
    if (!playing || !start) return
    const t = setInterval(() => {
      const remaining = duration - Math.floor((Date.now() - start) / 1000)
      setLeft(Math.max(0, remaining))
      if (remaining <= 0) finish()
    }, 250)
    return () => clearInterval(t)
  }, [playing, start, duration, finish])

  useEffect(() => {
    if (playing && input.length >= text.length) finish()
  }, [input, playing, text, finish])

  useEffect(() => {
    if (!playing) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') setInput((p) => p.slice(0, -1))
      else if (e.key.length === 1) {
        setStart((s) => s ?? Date.now())
        setInput((p) => (p.length < text.length ? p + e.key : p))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [playing, text])

  if (error) return <div className="container mx-auto px-4 py-8 text-red-300">{error}</div>
  if (!comp || !userData) return <div className="container mx-auto px-4 py-8 text-gray-400">Chargement…</div>

  const joined = comp.participants.includes(userData.id)
  const mine = comp.results.find((r) => r.userId === userData.id)
  const join = async () => { const r = await services.competitions.join(userData.id, comp.id); r.success ? setComp(r.data) : setError(r.error) }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Trophy className="text-[#FE277E]" size={28} />
        <h1 className="text-2xl font-bold">{comp.name}</h1>
        <span className="rounded-full bg-[#FE277E]/10 px-2 py-1 text-xs text-[#FE277E]">
          {{ upcoming: 'À venir', 'in-progress': 'En cours', completed: 'Terminée', cancelled: 'Annulée' }[comp.status]}
        </span>
      </div>
      {comp.description && <p className="mb-4 text-gray-400">{comp.description}</p>}
      <div className="mb-6 flex flex-wrap gap-5 text-sm text-gray-300">
        <span className="flex items-center gap-2"><Users size={16} />{comp.participants.length} inscrits</span>
        <span className="flex items-center gap-2"><Calendar size={16} />{comp.startTime.toLocaleString('fr-FR')}</span>
        <span className="flex items-center gap-2"><Clock size={16} />{duration}s d&apos;épreuve</span>
        {comp.code && joined && <span>Code : <span className="font-mono text-white">{comp.code}</span></span>}
      </div>

      {playing ? (
        <>
          <p className="mb-3 text-right text-gray-400">{start ? left : duration}s</p>
          <ContentCard text={text} input={input} />
          <p className="mt-3 text-center text-sm text-gray-400">Tape pour démarrer le chrono.</p>
        </>
      ) : (
        <div className="mb-8 flex flex-wrap gap-3">
          {!joined && comp.status !== 'completed' && <button onClick={join} className="rounded-lg bg-[#FE277E] px-5 py-2 text-white hover:bg-[#E21D6D]">S&apos;inscrire</button>}
          {joined && comp.status === 'in-progress' && !mine && (
            <button onClick={() => { submitted.current = false; setInput(''); setStart(null); setPlaying(true) }} className="rounded-lg bg-[#FE277E] px-5 py-2 text-white hover:bg-[#E21D6D]">Participer maintenant</button>
          )}
          {joined && comp.status === 'upcoming' && <span className="text-gray-400">Inscrit : la compétition démarre le {comp.startTime.toLocaleString('fr-FR')}.</span>}
          {mine && <span className="text-green-400">Ton résultat : {mine.wpm} MPM · {mine.accuracy}% (position #{mine.position})</span>}
          <Link href="/competitions" className="ml-auto text-sm text-gray-400 hover:text-white">← Retour</Link>
        </div>
      )}

      <h2 className="mb-3 text-lg font-semibold">Classement</h2>
      <div className="space-y-2">
        {comp.results.length === 0 && <p className="text-sm text-gray-400">Aucun résultat pour le moment.</p>}
        {[...comp.results].sort((a, b) => a.position - b.position).map((r) => (
          <div key={r.userId} className={`flex items-center justify-between rounded-lg p-3 ${r.userId === userData.id ? 'bg-[#FE277E]/10' : 'bg-black/20'}`}>
            <span>#{r.position} · {r.userId === userData.id ? 'Toi' : names.current[r.userId] ?? 'Joueur'}</span>
            <span className="font-bold">{r.wpm} MPM · {r.accuracy}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
