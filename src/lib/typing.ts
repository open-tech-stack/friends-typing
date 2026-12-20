/** Mots par minute : 5 caractères corrects = 1 mot (plafonné à 350 : au-delà, c'est impossible à la main). */
export const wpmOf = (correctChars: number, elapsedMs: number) =>
  Math.min(350, Math.round(correctChars / 5 / (Math.max(elapsedMs, 1000) / 60000)))

export const accuracyOf = (correct: number, typed: number) => (typed > 0 ? Math.round((correct / typed) * 100) : 100)

export const MODE_LABEL = { timed: 'Minuteur', 'first-to-finish': 'Premier à finir' } as const
