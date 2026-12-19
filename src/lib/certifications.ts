import type { CertificationLevel } from '@/types/api'

/** Seuils des certifications (partagés plus tard avec le backend). */
export const CERTIFICATION_LEVELS: CertificationLevel[] = [
  { id: 'bronze', title: 'Dactylo Initié', description: 'Les bases sont posées : frappe régulière et précise.', requirement: { wpm: 25, accuracy: 85, tests: 5 } },
  { id: 'silver', title: 'Dactylo Confirmé', description: 'Une frappe fluide qui tient dans la durée.', requirement: { wpm: 45, accuracy: 90, tests: 15 } },
  { id: 'gold', title: 'Dactylo Expert', description: 'Vitesse et précision de niveau professionnel.', requirement: { wpm: 70, accuracy: 94, tests: 40 } },
  { id: 'platinum', title: 'Maître Dactylo', description: "L'élite : rapidité exceptionnelle et quasi-sans-faute.", requirement: { wpm: 100, accuracy: 96, tests: 80 } },
]

export const levelById = (id: string) => CERTIFICATION_LEVELS.find((l) => l.id === id)

export const LEVEL_COLORS: Record<string, { from: string; to: string; label: string }> = {
  bronze: { from: '#cd7f32', to: '#8a5420', label: 'Bronze' },
  silver: { from: '#d8dde6', to: '#8b95a7', label: 'Argent' },
  gold: { from: '#f7d774', to: '#c9971c', label: 'Or' },
  platinum: { from: '#9fe3ff', to: '#5b7cff', label: 'Platine' },
}
