import type { CertificationLevel } from '@/types/api'

/** Seuils des certifications (miroir de l'API ; la source de vérité reste `GET /certifications/progress`). */
export const CERTIFICATION_LEVELS: CertificationLevel[] = [
  { id: 'bronze', title: 'Dactylo Initié', description: 'Les bases sont posées : frappe régulière, précise et premières victoires.', requirement: { wpm: 30, accuracy: 90, tests: 15, wins: 3, competitionsWon: 0, points: 400 } },
  { id: 'silver', title: 'Dactylo Confirmé', description: 'Une frappe fluide qui tient dans la durée et gagne ses duels.', requirement: { wpm: 50, accuracy: 93, tests: 40, wins: 12, competitionsWon: 0, points: 1500 } },
  { id: 'gold', title: 'Dactylo Expert', description: 'Vitesse et précision de niveau professionnel, vainqueur de compétition.', requirement: { wpm: 75, accuracy: 95, tests: 100, wins: 30, competitionsWon: 1, points: 6000 } },
  { id: 'platinum', title: 'Maître Dactylo', description: "L'élite : rapidité exceptionnelle, quasi-sans-faute et palmarès solide.", requirement: { wpm: 105, accuracy: 97, tests: 200, wins: 75, competitionsWon: 3, points: 16000 } },
]

export const levelById = (id: string) => CERTIFICATION_LEVELS.find((l) => l.id === id)

export const LEVEL_COLORS: Record<string, { from: string; to: string; label: string }> = {
  bronze: { from: '#cd7f32', to: '#8a5420', label: 'Bronze' },
  silver: { from: '#d8dde6', to: '#8b95a7', label: 'Argent' },
  gold: { from: '#f7d774', to: '#c9971c', label: 'Or' },
  platinum: { from: '#9fe3ff', to: '#5b7cff', label: 'Platine' },
}
