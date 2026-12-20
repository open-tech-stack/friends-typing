'use client'

import { CATALOG, type Lang, THEME_COUNT } from '@/lib/catalog'

export interface TextChoice { textId: string; lang: Lang; paragraphs: number }

const LENGTHS = [{ v: 1, label: '1 paragraphe' }, { v: 2, label: '2 paragraphes' }, { v: 0, label: 'Texte complet' }]

const field = 'w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-brand/50'

/** Choix catégorie / thème / langue / longueur (utilisé en solo, défi, création de compétition). */
export default function TextPicker({ value, onChange, disabled }: { value: TextChoice; onChange: (v: TextChoice) => void; disabled?: boolean }) {
  const [cid, tid] = value.textId.split('/')
  const cat = CATALOG.find((c) => c.id === cid) ?? CATALOG[0]
  const set = (p: Partial<TextChoice>) => onChange({ ...value, ...p })
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <label className="block text-xs text-muted">Catégorie
        <select disabled={disabled} className={field + ' mt-1'} value={cat.id} onChange={(e) => { const c = CATALOG.find((x) => x.id === e.target.value)!; set({ textId: `${c.id}/${c.themes[0].id}` }) }}>
          {CATALOG.map((c) => <option key={c.id} value={c.id}>{c.name[value.lang]}</option>)}
        </select>
      </label>
      <label className="block text-xs text-muted">Thème ({THEME_COUNT} au total)
        <select disabled={disabled} className={field + ' mt-1'} value={tid} onChange={(e) => set({ textId: `${cat.id}/${e.target.value}` })}>
          {cat.themes.map((t) => <option key={t.id} value={t.id}>{t.name[value.lang]}</option>)}
        </select>
      </label>
      <label className="block text-xs text-muted">Langue du texte
        <select disabled={disabled} className={field + ' mt-1'} value={value.lang} onChange={(e) => set({ lang: e.target.value as Lang })}>
          <option value="fr">Français</option><option value="en">English</option>
        </select>
      </label>
      <label className="block text-xs text-muted">Longueur
        <select disabled={disabled} className={field + ' mt-1'} value={value.paragraphs} onChange={(e) => set({ paragraphs: Number(e.target.value) })}>
          {LENGTHS.map((l) => <option key={l.v} value={l.v}>{l.label}</option>)}
        </select>
      </label>
    </div>
  )
}
