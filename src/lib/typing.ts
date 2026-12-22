/** Mots par minute : 5 caractères corrects = 1 mot (plafonné à 350 : au-delà, c'est impossible à la main). */
export const wpmOf = (correctChars: number, elapsedMs: number) =>
  Math.min(350, Math.round(correctChars / 5 / (Math.max(elapsedMs, 1000) / 60000)))

/** Précision en % ; 0 tant que rien n'est tapé (jamais 100 % par défaut). */
export const accuracyOf = (correct: number, typed: number) => (typed > 0 ? Math.round((correct / typed) * 100) : 0)

export const MODE_LABEL = { timed: 'Minuteur', 'first-to-finish': 'Premier à finir' } as const

/** Frappe minimale pour qu'une partie compte (miroir du serveur) : 25 caractères et 10 % du texte. */
export const isValidTyping = (typed: number, totalChars: number) =>
  typed >= Math.min(Math.max(25, Math.ceil(totalChars * 0.1)), Math.max(totalChars, 1))
