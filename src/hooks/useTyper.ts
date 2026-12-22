'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

/**
 * Capture clavier pour la zone de frappe (fonctionne partout dans la page, hors champs de saisie).
 * - `correct` : caractères actuellement justes ; `errors` : fautes de frappe cumulées (une faute corrigée reste comptée) ;
 * - `keystrokes` : nombre de frappes de caractères (sans les retours arrière).
 */
export function useTyper(text: string, enabled: boolean, onKey?: (key: string) => void) {
  const [input, setInput] = useState('')
  const [mistakes, setMistakes] = useState(0)
  const [keystrokes, setKeystrokes] = useState(0)
  const onKeyRef = useRef(onKey)
  onKeyRef.current = onKey
  const inputRef = useRef('')
  inputRef.current = input

  useEffect(() => {
    if (!enabled) return
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      if (e.key === 'Backspace') { e.preventDefault(); setInput((p) => p.slice(0, -1)); onKeyRef.current?.('⌫'); return }
      if (e.key.length !== 1) return
      e.preventDefault()
      const cur = inputRef.current
      if (cur.length >= text.length) return
      if (e.key !== text[cur.length]) setMistakes((m) => m + 1)
      setKeystrokes((k) => k + 1)
      setInput(cur + e.key)
      onKeyRef.current?.(e.key)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [enabled, text])

  const correct = useMemo(() => {
    let c = 0
    for (let i = 0; i < input.length; i++) if (input[i] === text[i]) c++
    return c
  }, [input, text])

  const reset = useCallback(() => { setInput(''); setMistakes(0); setKeystrokes(0) }, [])
  /**
   * Reprise d'une épreuve interrompue : on restitue l'état connu du serveur (caractères tapés / justes / fautes).
   * Les caractères faux sont replacés en fin de saisie : il faut les corriger, ce qui évite d'effacer ses erreurs en quittant.
   */
  const restore = useCallback((typed: number, correctCount: number, mistakeCount: number) => {
    const n = Math.min(typed, text.length)
    const wrong = Math.max(0, Math.min(n, typed - correctCount))
    setInput(text.slice(0, n - wrong) + '·'.repeat(wrong))
    setMistakes(mistakeCount); setKeystrokes(n)
  }, [text])
  return { input, setInput, reset, restore, correct, errors: mistakes, keystrokes, done: text.length > 0 && input.length >= text.length }
}
