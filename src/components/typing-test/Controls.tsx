'use client'

import { motion } from 'framer-motion'
import { Clock, RotateCw } from 'lucide-react'
import DurationField from '@/components/DurationField'

/** Commandes du test solo : durée libre (validée selon le texte) ou sans minuteur, minuteur en cours, recommencer. */
export const Controls = ({
  timed, onTimedChange, remaining, totalChars, onDurationChange, locked, onRestart,
}: {
  timed: boolean
  onTimedChange: (v: boolean) => void
  /** Secondes restantes (minuteur en cours). */
  remaining: number
  totalChars: number
  onDurationChange: (sec: number | null) => void
  /** Épreuve en cours : les réglages sont verrouillés. */
  locked: boolean
  onRestart: () => void
}) => (
  <div className="flex flex-col gap-4">
    {timed && (
      <div className="flex items-center justify-center gap-2 rounded-xl border border-line bg-surface p-3 shadow-lg">
        <Clock className="text-brand" size={20} />
        <span className="font-mono text-2xl font-bold tabular-nums">{remaining}s</span>
      </div>
    )}
    <div className="rounded-xl border border-line-strong bg-surface p-3 shadow-lg">
      <label className="mb-2 flex cursor-pointer items-center justify-between text-sm">
        <span>Minuteur</span>
        <input type="checkbox" checked={timed} disabled={locked} onChange={(e) => onTimedChange(e.target.checked)} className="h-4 w-4 accent-[#FE277E]" />
      </label>
      {timed ? <DurationField totalChars={totalChars} initial={60} onChange={onDurationChange} disabled={locked} /> : <p className="text-xs text-muted">Va au bout du texte, à ton rythme.</p>}
    </div>
    <motion.button onClick={onRestart} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
      className="flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lg">
      <RotateCw size={18} /> Recommencer
    </motion.button>
  </div>
)
