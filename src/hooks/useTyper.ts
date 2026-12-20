'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

/** Capture clavier pour la zone de frappe (fonctionne partout dans la page, hors champs de saisie). */
export function useTyper(text: string, enabled: boolean, onKey?: (key: string) => void) {
  const [input, setInput] = useState('')
  const onKeyRef = useRef(onKey)
  onKeyRef.current = onKey

  useEffect(() => {
    if (!enabled) return
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      if (e.key === 'Backspace') { e.preventDefault(); setInput((p) => p.slice(0, -1)); onKeyRef.current?.('⌫'); return }
      if (e.key.length !== 1) return
      e.preventDefault()
      setInput((p) => (p.length < text.length ? p + e.key : p))
      onKeyRef.current?.(e.key)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [enabled, text.length])

  const { correct, errors } = useMemo(() => {
    let c = 0
    for (let i = 0; i < input.length; i++) if (input[i] === text[i]) c++
    return { correct: c, errors: input.length - c }
  }, [input, text])

  const reset = useCallback(() => setInput(''), [])
  return { input, setInput, reset, correct, errors, done: input.length >= text.length }
}
