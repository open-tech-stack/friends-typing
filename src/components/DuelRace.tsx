'use client'

import { motion } from 'framer-motion'
import { Swords, Trophy } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ContentCard } from '@/components/typing-test/ContentCard'
import { useAuth } from '@/context/AuthContext'
import { typingContent } from '@/lib/data'
import { services } from '@/services'
import type { DuelView } from '@/types/api'

function textFor(textId: string) {
  const [cat, theme] = textId.split('/')
  return typingContent[cat]?.themes[theme] ?? typingContent.technologie.themes.ia
}

/** Course contre un adversaire simulé : sa progression suit sa vitesse habituelle (MPM × 5 caractères). */
export function DuelRace({ duel }: { duel: DuelView }) {
  const { userData, refresh } = useAuth()
  const text = textFor(duel.textId)
  const [input, setInput] = useState('')
  const [start, setStart] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const [result, setResult] = useState<DuelView | null>(duel.status === 'completed' ? duel : null)
  const finished = useRef(duel.status === 'completed')
  const target = duel.opponentTargetWpm ?? 60

  const elapsed = start ? (now - start) / 1000 : 0
  const oppChars = Math.min(text.length, Math.floor((target * 5 * elapsed) / 60))

  useEffect(() => {
    if (!start || finished.current) return
    const t = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(t)
  }, [start])

  useEffect(() => {
    if (finished.current || !start || !userData) return
    const timeUp = elapsed >= duel.timeLimit
    const done = input.length >= text.length
    if (!timeUp && !done) return
    finished.current = true
    const minutes = Math.max(elapsed, 1) / 60
    const correct = input.split('').filter((c, i) => c === text[i]).length
    const wpm = Math.round(correct / 5 / minutes)
    const accuracy = input.length ? Math.round((correct / input.length) * 100) : 0
    services.duels.complete(duel.id, userData.id, { wpm, accuracy, errors: input.length - correct }).then(async (r) => {
      if (r.success) setResult(r.data)
      await refresh()
    })
  }, [now, input, start, elapsed, duel, text, userData, refresh])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finished.current) return
      if (e.key === 'Backspace') setInput((p) => p.slice(0, -1))
      else if (e.key.length === 1) {
        setStart((s) => s ?? Date.now())
        setNow(Date.now())
        setInput((p) => (p.length < text.length ? p + e.key : p))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [text])

  const me = Math.round((input.length / text.length) * 100)
  const opp = Math.round((oppChars / text.length) * 100)
  const won = result && result.winner === userData?.id

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Swords className="text-[#FE277E]" size={28} />
        <h1 className="text-2xl font-bold">{duel.player1Name} vs {duel.player2Name}</h1>
        <span className="ml-auto text-gray-400">{start ? Math.max(0, Math.ceil(duel.timeLimit - elapsed)) : duel.timeLimit}s</span>
      </div>

      <div className="mb-6 space-y-3">
        {[['Toi', me, '#FE277E'], [duel.player2Name, opp, '#3B556D']].map(([label, pct, color]) => (
          <div key={label as string}>
            <div className="mb-1 flex justify-between text-sm"><span>{label}</span><span>{pct}%</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <motion.div className="h-full" animate={{ width: `${pct}%` }} style={{ background: color as string }} />
            </div>
          </div>
        ))}
      </div>

      <ContentCard text={text} input={input} />
      {!start && <p className="mt-3 text-center text-sm text-gray-400">Commence à taper pour lancer le duel.</p>}

      {result && (
        <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-6 text-center">
          <Trophy className={`mx-auto mb-2 ${won ? 'text-yellow-400' : 'text-gray-400'}`} size={36} />
          <h2 className="text-xl font-bold">{won ? 'Victoire !' : 'Défaite'}</h2>
          <p className="text-gray-400">Toi : {result.wpm1} MPM · {result.player2Name} : {result.wpm2} MPM</p>
          <div className="mt-4 flex justify-center gap-3">
            <Link href="/duel/random" className="rounded-lg bg-[#FE277E] px-4 py-2 text-white">Rejouer</Link>
            <Link href="/duel" className="rounded-lg border border-white/10 px-4 py-2">Retour</Link>
          </div>
        </div>
      )}
    </div>
  )
}
