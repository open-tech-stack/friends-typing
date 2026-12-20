'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import { type ThemeMode, useTheme } from '@/context/ThemeContext'

const OPTIONS: { id: ThemeMode; icon: typeof Sun; label: string }[] = [
  { id: 'light', icon: Sun, label: 'Clair' },
  { id: 'dark', icon: Moon, label: 'Sombre' },
  { id: 'system', icon: Monitor, label: 'Système' },
]

export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { mode, setMode } = useTheme()
  return (
    <div role="radiogroup" aria-label="Thème" className={`inline-flex rounded-full border border-line bg-surface p-0.5 backdrop-blur ${className}`}>
      {OPTIONS.map(({ id, icon: Icon, label }) => (
        <button key={id} role="radio" aria-checked={mode === id} aria-label={label} title={label} onClick={() => setMode(id)}
          className={`flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 ${mode === id ? 'bg-brand text-fg shadow' : 'text-muted hover:text-fg'}`}>
          <Icon size={15} />
        </button>
      ))}
    </div>
  )
}
