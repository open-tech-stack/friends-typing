'use client'

import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { KeyDisplay } from '@/components/typing-test/KeyDisplay'
import { ResultsModal } from '@/components/typing-test/ResultsModal'
import { StatsCards } from '@/components/typing-test/StatsCards'
import { Controls } from '@/components/typing-test/Controls'
import TextPicker, { type TextChoice } from '@/components/TextPicker'
import TypingArea from '@/components/TypingArea'
import { useAuth } from '@/context/AuthContext'
import { useMusic, useMusicSession } from '@/context/MusicContext'
import { useTyper } from '@/hooks/useTyper'
import { buildParagraphs } from '@/lib/catalog'
import { accuracyOf, wpmOf } from '@/lib/typing'
import { services } from '@/services'

export default function SoloTypingPage() {
  const { userData, refresh } = useAuth()
  const { keyClick } = useMusic()
  const [choice, setChoice] = useState<TextChoice>({ textId: 'technologie/ia', lang: 'fr', paragraphs: 0 })
  const [duration, setDuration] = useState(60) // 0 = sans minuteur
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [lastKey, setLastKey] = useState<string | null>(null)
  const [unlocked, setUnlocked] = useState<string[]>([])
  const [final, setFinal] = useState({ wpm: 0, accuracy: 100, elapsed: 0 })
  const saved = useRef(false)

  // La langue préférée du joueur est appliquée une fois
  useEffect(() => { if (userData) setChoice((c) => ({ ...c, lang: userData.preferences.language })) }, [userData?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const paragraphs = useMemo(() => buildParagraphs(choice.textId, choice.lang, choice.paragraphs), [choice])
  const text = useMemo(() => paragraphs.join(' '), [paragraphs])

  const onKey = useCallback((k: string) => {
    setStartedAt((s) => s ?? Date.now())
    setLastKey(k === ' ' ? '␣' : k.toUpperCase())
    setTimeout(() => setLastKey(null), 250)
    keyClick()
  }, [keyClick])
  const { input, reset, correct, errors, done } = useTyper(text, !completed, onKey)

  const running = startedAt !== null && !completed
  useMusicSession(running)

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [running])

  const elapsed = startedAt ? (completed ? final.elapsed : now - startedAt) : 0
  const left = duration ? Math.max(0, duration - Math.floor(elapsed / 1000)) : 0
  const liveWpm = startedAt ? wpmOf(correct, Math.max(elapsed, 1000)) : 0
  const liveAcc = accuracyOf(correct, input.length)

  const finish = useCallback((elapsedMs: number) => {
    setFinal({ wpm: wpmOf(correct, elapsedMs), accuracy: accuracyOf(correct, input.length), elapsed: elapsedMs })
    setCompleted(true)
  }, [correct, input.length])

  useEffect(() => {
    if (!running) return
    if (duration && elapsed >= duration * 1000) finish(duration * 1000)
    else if (done) finish(Date.now() - startedAt!)
  }, [running, elapsed, duration, done, finish, startedAt])

  const restart = useCallback(() => {
    saved.current = false
    setUnlocked([]); reset(); setStartedAt(null); setNow(0); setCompleted(false); setLastKey(null)
  }, [reset])

  // Un changement de réglage relance l'épreuve
  useEffect(() => { restart() }, [choice, duration]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!completed || saved.current || !userData || input.length === 0) return
    saved.current = true
    ;(async () => {
      await services.users.recordTest(userData.id, { wpm: final.wpm, accuracy: final.accuracy, mode: 'solo' })
      const after = await services.certifications.progress(userData.id)
      setUnlocked(after.filter((p) => p.eligible && !p.certificate).map((p) => p.level.title))
      await refresh()
    })()
  }, [completed, userData, input.length, final, refresh])

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto flex max-w-7xl flex-col gap-6">
        <div className="rounded-2xl border border-line bg-surface p-4 shadow-lg backdrop-blur-sm">
          <TextPicker value={choice} onChange={setChoice} disabled={running} />
        </div>
        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="origin-left lg:w-1/5"><StatsCards wpm={liveWpm} accuracy={liveAcc} errors={errors} /></div>
          <div className="flex flex-col gap-4 lg:w-3/5">
            <TypingArea paragraphs={paragraphs} input={input} />
            {!startedAt && <p className="text-center text-sm text-muted">Commence à taper pour lancer l&apos;épreuve.</p>}
            <KeyDisplay lastPressedKey={lastKey} />
          </div>
          <div className="origin-right lg:w-1/5">
            <Controls useTimer={duration > 0} timer={duration ? left : 0} duration={duration} onTimerChange={setDuration} onRestart={restart} />
          </div>
        </div>
      </motion.div>
      <ResultsModal isOpen={completed} wpm={final.wpm} accuracy={final.accuracy} onRestart={restart} unlocked={unlocked} />
    </div>
  )
}
