'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: React.ReactNode
  children: React.ReactNode
  /** Largeur maximale Tailwind (défaut : max-w-lg). */
  size?: string
  /** Empêche la fermeture par clic extérieur / Échap (ex. décision obligatoire). */
  persistent?: boolean
}

/** Fenêtre modale accessible : se ferme au clic en dehors, avec Échap, et rend le focus à l'élément précédent. */
export default function Modal({ open, onClose, title, children, size = 'max-w-lg', persistent }: ModalProps) {
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !persistent) onClose() }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); previous?.focus?.() }
  }, [open, onClose, persistent])

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget && !persistent) onClose() }}>
          <motion.div ref={panel} tabIndex={-1} role="dialog" aria-modal="true"
            initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.16 }}
            className={`max-h-[90vh] w-full ${size} overflow-y-auto rounded-2xl border border-line bg-[var(--bg-2)] p-6 shadow-2xl outline-none`}>
            {(title || !persistent) && (
              <div className="mb-4 flex items-start justify-between gap-3">
                <h2 className="text-xl font-semibold">{title}</h2>
                {!persistent && <button onClick={onClose} aria-label="Fermer" className="rounded-lg p-1.5 text-muted hover:bg-surface-2"><X size={18} /></button>}
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
