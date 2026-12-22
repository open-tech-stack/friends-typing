'use client'

import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { useToast } from '@/context/ToastContext'

/** Puce cliquable qui copie une valeur (code joueur, code d'invitation…). */
export default function CopyChip({ value, label, mono = true }: { value: string; label?: string; mono?: boolean }) {
  const [done, setDone] = useState(false)
  const toast = useToast()
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setDone(true); toast.success(`${label ?? 'Valeur'} copié dans le presse-papiers.`); setTimeout(() => setDone(false), 1500) }
    catch { toast.error('Copie impossible : sélectionne le texte manuellement.') }
  }
  return (
    <button type="button" onClick={copy} title="Copier"
      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-2.5 py-1 text-sm transition hover:border-brand/50 hover:text-brand">
      <span className={mono ? 'font-mono tracking-wider' : ''}>{value}</span>
      {done ? <Check size={14} className="text-green-500" /> : <Copy size={14} className="text-muted" />}
    </button>
  )
}
