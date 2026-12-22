'use client'

import { CATALOG, MAX_PARAGRAPHS, type Lang, THEME_COUNT } from '@/lib/catalog'

export interface TextChoice { textId: string; lang: Lang; paragraphs: number }

const LENGTHS = [
  ...Array.from({ length: MAX_PARAGRAPHS - 1 }, (_, i) => ({ v: i + 1, label: `${i + 1} paragraphe${i ? 's' : ''}` })),
  { v: 0, label: `Texte complet (${MAX_PARAGRAPHS} paragraphes)` },
]

export const fieldClass = 'w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-brand/50'

/**
 * Choix du thème (les 60 thèmes, groupés par catégorie dans une seule liste), de la langue et du nombre de paragraphes.
 * Utilisé en solo, en défi, en duel aléatoire et à la création de compétition.
 */
export default function TextPicker({ value, onChange, disabled, compact }: { value: TextChoice; onChange: (v: TextChoice) => void; disabled?: boolean; compact?: boolean }) {
  const set = (p: Partial<TextChoice>) => onChange({ ...value, ...p })
  return (
    <div className={`grid gap-3 ${compact ? 'sm:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]'}`}>
      <label className={`block text-xs text-muted ${compact ? 'sm:col-span-3' : ''}`}>Thème — {THEME_COUNT} au choix
        <select disabled={disabled} className={fieldClass + ' mt-1'} value={value.textId} onChange={(e) => set({ textId: e.target.value })}>
          {CATALOG.map((c) => (
            <optgroup key={c.id} label={c.name[value.lang]}>
              {c.themes.map((t) => <option key={t.id} value={`${c.id}/${t.id}`}>{t.name[value.lang]}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <label className="block text-xs text-muted">Langue du texte
        <select disabled={disabled} className={fieldClass + ' mt-1'} value={value.lang} onChange={(e) => set({ lang: e.target.value as Lang })}>
          <option value="fr">Français</option><option value="en">English</option>
        </select>
      </label>
      <label className={`block text-xs text-muted ${compact ? 'sm:col-span-2' : ''}`}>Longueur
        <select disabled={disabled} className={fieldClass + ' mt-1'} value={value.paragraphs} onChange={(e) => set({ paragraphs: Number(e.target.value) })}>
          {LENGTHS.map((l) => <option key={l.v} value={l.v}>{l.label}</option>)}
        </select>
      </label>
    </div>
  )
}
