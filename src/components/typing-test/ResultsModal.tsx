'use client'

import { Award, BarChart2, Info, Sparkles, Trophy, XCircle } from 'lucide-react'
import Link from 'next/link'
import Modal from '@/components/ui/Modal'

interface Props {
  isOpen: boolean
  wpm: number
  accuracy: number
  errors: number
  /** null = enregistrement en cours ; false = test trop court, non comptabilisé. */
  counted: boolean | null
  pointsGained: number
  unlocked?: string[]
  onRestart: () => void
  onClose: () => void
}

export const ResultsModal = ({ isOpen, wpm, accuracy, errors, counted, pointsGained, unlocked = [], onRestart, onClose }: Props) => (
  <Modal open={isOpen} onClose={onClose} title={<span className="flex items-center gap-2"><Trophy className="text-yellow-500" size={22} /> Test terminé</span>} size="max-w-md">
    <div className="grid grid-cols-3 gap-3 text-center">
      <div className="rounded-xl border border-line bg-surface p-3"><BarChart2 className="mx-auto mb-1 text-brand" size={18} /><div className="text-xs text-muted">Vitesse</div><div className="text-lg font-bold">{wpm} <span className="text-xs font-medium">mpm</span></div></div>
      <div className="rounded-xl border border-line bg-surface p-3"><Award className="mx-auto mb-1 text-green-500" size={18} /><div className="text-xs text-muted">Précision</div><div className="text-lg font-bold">{accuracy}%</div></div>
      <div className="rounded-xl border border-line bg-surface p-3"><XCircle className="mx-auto mb-1 text-red-500" size={18} /><div className="text-xs text-muted">Erreurs</div><div className="text-lg font-bold">{errors}</div></div>
    </div>

    <div className="mt-4 rounded-xl border border-line bg-surface p-3 text-sm">
      {counted === null && <p className="text-muted">Enregistrement du résultat…</p>}
      {counted === true && <p className="flex items-center gap-2"><Sparkles size={16} className="text-brand" /> Test comptabilisé : <strong>+{pointsGained} point{pointsGained > 1 ? 's' : ''}</strong>. Les points les plus rentables viennent des duels et des compétitions.</p>}
      {counted === false && <p className="flex items-start gap-2 text-muted"><Info size={16} className="mt-0.5 shrink-0" /> Test non comptabilisé : tape au moins 60 caractères pour qu’il compte dans tes statistiques.</p>}
    </div>

    {unlocked.length > 0 && (
      <Link href="/certifications" className="mt-3 flex items-center gap-2 rounded-xl border border-brand/40 bg-brand/10 p-3 text-sm">
        <Award className="shrink-0 text-brand" size={18} /> <span>Certification disponible : <strong>{unlocked.join(', ')}</strong>. Réclamer →</span>
      </Link>
    )}

    <div className="mt-5 flex gap-3">
      <button onClick={onClose} className="flex-1 rounded-xl border border-line-strong py-2.5 text-sm hover:bg-surface-2">Voir le texte</button>
      <button onClick={onRestart} className="flex-1 rounded-xl bg-brand py-2.5 text-sm font-semibold text-white hover:opacity-90">Nouveau test</button>
    </div>
  </Modal>
)
