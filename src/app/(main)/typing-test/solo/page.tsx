'use client'

import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { KeyDisplay } from '@/components/typing-test/KeyDisplay'
import { ResultsModal } from '@/components/typing-test/ResultsModal'
import { StatsCards } from '@/components/typing-test/StatsCards'
import { Controls } from '@/components/typing-test/Controls'
import TextPicker, { type TextChoice } from '@/components/TextPicker'
import TypingArea from '@/components/TypingArea'
import BackButton from '@/components/ui/BackButton'
import { useAuth } from '@/context/AuthContext'
import { useMusic, useMusicSession } from '@/context/MusicContext'
import { useToast } from '@/context/ToastContext'
import { useParagraphs } from '@/hooks/useParagraphs'
import { useTyper } from '@/hooks/useTyper'
import { accuracyOf, isValidTyping, wpmOf } from '@/lib/typing'
import { services } from '@/services'

const MIN_SOLO_CHARS = 60

export default function SoloTypingPage() {
  const { userData, refresh } = useAuth()
  const { keyClick } = useMusic()
  const toast = useToast()
  const [choice, setChoice] = useState<TextChoice>({ textId: 'technologie/ia', lang: 'fr', paragraphs: 1 })
  const [timed, setTimed] = useState(true)
  const [duration, setDuration] = useState<number | null>(60)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [lastKey, setLastKey] = useState<string | null>(null)
  const [unlocked, setUnlocked] = useState<string[]>([])
  const [counted, setCounted] = useState<boolean | null>(null)
  const [pointsGained, setPointsGained] = useState(0)
  const [final, setFinal] = useState({ wpm: 0, accuracy: 0, errors: 0, elapsed: 0, typed: 0, correct: 0 })
  const saved = useRef(false)

  useEffect(() => { if (userData) setChoice((c) => ({ ...c, lang: userData.preferences.language })) }, [userData?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const { list: paragraphs, ready } = useParagraphs(choice.textId, choice.lang, choice.paragraphs)
  const text = useMemo(() => paragraphs.join(' '), [paragraphs])
  const limit = timed ? duration : 0

  const onKey = useCallback((k: string) => {
    setStartedAt((s) => s ?? Date.now())
    setLastKey(k === ' ' ? '␣' : k.toUpperCase())
    setTimeout(() => setLastKey(null), 250)
    keyClick()
  }, [keyClick])
  const { input, reset, correct, errors, done } = useTyper(text, ready && !completed, onKey)

  const running = startedAt !== null && !completed
  useMusicSession(running)

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [running])

  const elapsed = startedAt ? (completed ? final.elapsed : now - startedAt) : 0
  const left = limit ? Math.max(0, limit - Math.floor(elapsed / 1000)) : 0
  const liveWpm = startedAt ? wpmOf(correct, Math.max(elapsed, 1000)) : 0
  const liveAcc = accuracyOf(correct, input.length)

  const finish = useCallback((elapsedMs: number) => {
    setFinal({ wpm: wpmOf(correct, elapsedMs), accuracy: accuracyOf(correct, input.length), errors, elapsed: elapsedMs, typed: input.length, correct })
    setCompleted(true)
    setShowResults(true)
  }, [correct, input.length, errors])

  useEffect(() => {
    if (!running) return
    if (limit && elapsed >= limit * 1000) finish(limit * 1000)
    else if (done) finish(Date.now() - startedAt!)
  }, [running, elapsed, limit, done, finish, startedAt])

  const restart = useCallback(() => {
    saved.current = false
    setUnlocked([]); setCounted(null); setPointsGained(0); setShowResults(false)
    reset(); setStartedAt(null); setNow(0); setCompleted(false); setLastKey(null)
  }, [reset])

  useEffect(() => { restart() }, [choice, timed, duration]) // eslint-disable-line react-hooks/exhaustive-deps

  // Enregistrement : le serveur recalcule tout à partir des caractères tapés
  useEffect(() => {
    if (!completed || saved.current || !userData) return
    saved.current = true
    if (final.typed < MIN_SOLO_CHARS || !isValidTyping(final.typed, text.length)) { setCounted(false); return }
    ;(async () => {
      const before = userData.stats.points
      const r = await services.users.recordTest(userData.id, {
        typed: final.typed, correct: final.correct, errors: final.errors, durationMs: Math.max(1000, final.elapsed),
        textId: choice.textId, lang: choice.lang, paragraphs: choice.paragraphs, mode: 'solo',
      })
      if (!r.success) { setCounted(false); toast.error(r.error); return }
      setCounted(true)
      setPointsGained(Math.max(0, r.data.stats.points - before))
      const after = await services.certifications.progress(userData.id)
      setUnlocked(after.filter((p) => p.eligible && !p.certificate).map((p) => p.level.title))
      await refresh()
    })()
  }, [completed, userData, final, refresh, choice, text.length, toast])

  return (
    <div className="container mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="mx-auto flex max-w-7xl flex-col gap-5">
        <BackButton href="/typing-test" label="Retour aux modes" className="self-start" />
        <div className="rounded-2xl border border-line bg-surface p-4 shadow-lg">
          <TextPicker value={choice} onChange={setChoice} disabled={running} />
        </div>
        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="lg:w-1/5"><StatsCards wpm={liveWpm} accuracy={startedAt ? liveAcc : 0} errors={errors} /></div>
          <div className="flex flex-col gap-4 lg:w-3/5">
            {ready ? <TypingArea paragraphs={paragraphs} input={input} /> : <div className="h-[17rem] animate-pulse rounded-2xl bg-surface-2" />}
            {!startedAt && <p className="text-center text-sm text-muted">Commence à taper pour lancer l&apos;épreuve.</p>}
            <KeyDisplay lastPressedKey={lastKey} />
          </div>
          <div className="lg:w-1/5">
            <Controls timed={timed} onTimedChange={setTimed} remaining={left} totalChars={text.length} onDurationChange={setDuration} locked={running} onRestart={restart} />
          </div>
        </div>
      </motion.div>
      <ResultsModal isOpen={showResults} wpm={final.wpm} accuracy={final.accuracy} errors={final.errors} counted={counted} pointsGained={pointsGained}
        unlocked={unlocked} onRestart={restart} onClose={() => setShowResults(false)} />
    </div>
  )
}
