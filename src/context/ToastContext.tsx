'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

type Kind = 'success' | 'error' | 'info' | 'warning'
interface ToastItem { id: number; kind: Kind; title?: string; message: string }
interface ToastApi {
  success: (message: string, title?: string) => void
  error: (message: string, title?: string) => void
  info: (message: string, title?: string) => void
  warning: (message: string, title?: string) => void
}

const ToastContext = createContext<ToastApi | null>(null)

/** Notifications personnalisées (inscription terminée, joueur introuvable, erreurs…). */
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast doit être utilisé dans <ToastProvider>')
  return ctx
}

const STYLE: Record<Kind, { icon: typeof Info; ring: string; color: string }> = {
  success: { icon: CheckCircle2, ring: 'border-green-500/40', color: 'text-green-500' },
  error: { icon: XCircle, ring: 'border-red-500/40', color: 'text-red-500' },
  info: { icon: Info, ring: 'border-sky-500/40', color: 'text-sky-500' },
  warning: { icon: AlertTriangle, ring: 'border-amber-500/40', color: 'text-amber-500' },
}
const DEFAULT_TITLE: Record<Kind, string> = { success: 'C’est fait', error: 'Oups', info: 'Information', warning: 'Attention' }

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const seq = useRef(0)

  const dismiss = useCallback((id: number) => setItems((l) => l.filter((t) => t.id !== id)), [])
  const push = useCallback((kind: Kind, message: string, title?: string) => {
    const id = ++seq.current
    // un même message n'est pas affiché deux fois en même temps
    setItems((l) => [...l.filter((t) => t.message !== message), { id, kind, message, title }].slice(-4))
    setTimeout(() => dismiss(id), kind === 'error' ? 6500 : 4200)
  }, [dismiss])

  const api = useMemo<ToastApi>(() => ({
    success: (m, t) => push('success', m, t), error: (m, t) => push('error', m, t),
    info: (m, t) => push('info', m, t), warning: (m, t) => push('warning', m, t),
  }), [push])

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6" aria-live="polite" role="status">
        <AnimatePresence initial={false}>
          {items.map((t) => {
            const s = STYLE[t.kind]
            const Icon = s.icon
            return (
              <motion.div key={t.id} layout initial={{ opacity: 0, y: -12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.18 }}
                className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border ${s.ring} bg-[var(--bg-2)] p-3.5 shadow-2xl`}>
                <Icon className={`mt-0.5 shrink-0 ${s.color}`} size={20} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{t.title ?? DEFAULT_TITLE[t.kind]}</p>
                  <p className="text-sm text-muted break-words">{t.message}</p>
                </div>
                <button onClick={() => dismiss(t.id)} aria-label="Fermer" className="rounded p-1 text-muted hover:bg-surface-2"><X size={16} /></button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
