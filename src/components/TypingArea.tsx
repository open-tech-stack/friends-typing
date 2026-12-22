'use client'

import { memo, useEffect, useMemo, useRef } from 'react'

const Paragraph = memo(function Paragraph({ text, typed, current }: { text: string; typed: string; current: boolean }) {
  return (
    <p data-current={current || undefined} className="mb-5 last:mb-0">
      {text.split('').map((ch, i) => {
        const t = typed[i]
        const cls = t === undefined ? 'text-muted/70' : t === ch ? 'text-fg' : 'rounded-sm bg-red-500/20 text-red-500 underline'
        const isCaret = current && i === typed.length
        return <span key={i} data-caret={isCaret || undefined} className={`${cls} ${isCaret ? 'border-l-2 border-brand -ml-px animate-pulse' : ''}`}>{ch}</span>
      })}
    </p>
  )
})

/**
 * Zone de frappe par paragraphes — identique partout (solo, duel, compétition).
 * Le joueur peut faire défiler le texte pour le relire ; dès qu'il tape, la vue suit le curseur en douceur
 * (elle redescend progressivement avec lui) et les paragraphes terminés s'estompent.
 */
export default function TypingArea({ paragraphs, input, height = 'h-[17rem]' }: { paragraphs: string[]; input: string; height?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const blocks = useMemo(() => paragraphs.map((p, i) => (i < paragraphs.length - 1 ? p + ' ' : p)), [paragraphs])
  const starts = useMemo(() => blocks.reduce<number[]>((a, b, i) => (a.push(i ? a[i - 1] + blocks[i - 1].length : 0), a), []), [blocks])
  let cur = starts.findLastIndex((s) => input.length >= s)
  if (cur < 0) cur = 0

  // À chaque frappe : le curseur est ramené dans la fenêtre (autour du tiers supérieur), même si le joueur avait fait défiler.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const caret = el.querySelector<HTMLElement>('[data-caret]') ?? el.querySelector<HTMLElement>('[data-current]')
    if (!caret) return
    const top = caret.offsetTop
    const view = el.clientHeight
    const target = Math.max(0, top - view * 0.33)
    if (input.length === 0) { el.scrollTo({ top: 0, behavior: 'auto' }); return }
    const lineH = caret.offsetHeight || 36
    const visibleTop = el.scrollTop + lineH, visibleBottom = el.scrollTop + view - lineH * 2
    if (top < visibleTop || top > visibleBottom) el.scrollTo({ top: target, behavior: 'smooth' })
  }, [input.length, cur])

  return (
    <div className="relative rounded-2xl border border-line bg-surface shadow-xl">
      <div ref={box} tabIndex={0} aria-label="Texte à recopier" className={`${height} overflow-y-auto px-6 py-5 font-mono text-xl leading-9 tracking-wide select-none outline-none sm:px-8 sm:text-2xl sm:leading-10`}>
        {blocks.map((b, i) => (
          <div key={i} className={i < cur ? 'opacity-40 transition-opacity duration-500' : ''}>
            <Paragraph text={b} typed={input.slice(starts[i], starts[i] + b.length)} current={i === cur} />
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 rounded-b-2xl bg-gradient-to-t from-[var(--bg)] to-transparent opacity-60" />
      <div className="absolute right-4 top-3 rounded-full bg-surface-2 px-2.5 py-0.5 text-xs text-muted">Paragraphe {cur + 1}/{blocks.length}</div>
    </div>
  )
}
