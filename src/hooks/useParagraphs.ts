'use client'

import { useEffect, useState } from 'react'
import { loadTexts, pickParagraphs, type Lang } from '@/lib/catalog'

/** Paragraphes d'un thème (chargés à la demande). `ready` passe à vrai une fois les textes disponibles. */
export function useParagraphs(textId: string | undefined, lang: Lang | undefined, paragraphs = 0) {
  const [state, setState] = useState<{ list: string[]; ready: boolean }>({ list: [], ready: false })
  useEffect(() => {
    if (!textId || !lang) return
    let alive = true
    loadTexts().then((texts) => alive && setState({ list: pickParagraphs(texts, textId, lang, paragraphs), ready: true }))
    return () => { alive = false }
  }, [textId, lang, paragraphs])
  return state
}
