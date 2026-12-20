'use client'

import { memo, useEffect, useMemo, useRef } from 'react'

const Paragraph = memo(function Paragraph({ text, typed, current }: { text: string; typed: string; current: boolean }) {
  return (
    <p data-current={current || undefined} className="mb-5 last:mb-0">
      {text.split('').map((ch, i) => {
        const t = typed[i]
        const cls = t === undefined ? 'text-muted/70' : t === ch ? 'text-fg' : 'rounded-sm bg-red-500/20 text-red-500 underline'
        const caret = current && i === typed.length ? 'border-l-2 border-brand -ml-px animate-pulse' : ''
        return <span key={i} className={`${cls} ${caret}`}>{ch}</span>
      })}
    </p>
  )
})

/**
 * Zone de frappe par paragraphes : le texte défile automatiquement pour garder le paragraphe en cours en haut,
 * les paragraphes terminés s'estompent en remontant.
 */
export default function TypingArea({ paragraphs, input, height = 'h-[17rem]' }: { paragraphs: string[]; input: string; height?: string }) {
  const box = useRef<HTMLDivElement>(null)
  // paragraphes joints par un espace : chaque bloc (sauf le dernier) porte son espace final
  const blocks = useMemo(() => paragraphs.map((p, i) => (i < paragraphs.length - 1 ? p + ' ' : p)), [paragraphs])
  const starts = useMemo(() => blocks.reduce<number[]>((a, b, i) => (a.push(i ? a[i - 1] + blocks[i - 1].length : 0), a), []), [blocks])
  let cur = starts.findLastIndex((s) => input.length >= s)
  if (cur < 0) cur = 0
  const curEl = useRef(cur)

  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>('[data-current]')
    if (!el || !box.current) return
    if (curEl.current !== cur || input.length === 0) { box.current.scrollTo({ top: Math.max(0, el.offsetTop - 12), behavior: input.length === 0 ? 'auto' : 'smooth' }); curEl.current = cur }
  }, [cur, input.length])

  return (
    <div className="relative rounded-2xl border border-line bg-surface shadow-xl backdrop-blur-sm">
      <div ref={box} className={`${height} overflow-hidden px-6 py-5 font-mono text-xl leading-9 tracking-wide select-none sm:px-8 sm:text-2xl sm:leading-10`}>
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
