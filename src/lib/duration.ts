/** Durées réalistes (miroir de l'API) : 15 s minimum ; au plus le temps d'un frappeur lent (15 mpm) pour finir le texte, 1 h maximum. */
export const MIN_DURATION_SEC = 15
export const MAX_DURATION_SEC = 3600

export function durationBounds(totalChars: number) {
  const slowest = Math.ceil((totalChars / 5 / 15) * 60)
  return { minSec: MIN_DURATION_SEC, maxSec: Math.min(MAX_DURATION_SEC, Math.max(60, slowest)) }
}

/** « 90 » → « 1 min 30 s » */
export function formatDuration(sec: number) {
  if (sec < 60) return `${sec} s`
  const m = Math.floor(sec / 60), s = sec % 60
  return s ? `${m} min ${s} s` : `${m} min`
}

/** Accepte « 45 », « 90s », « 1:30 », « 2m », « 1m30 » et renvoie des secondes (NaN si illisible). */
export function parseDuration(raw: string): number {
  const v = raw.trim().toLowerCase().replace(',', '.')
  let m = /^(\d+):(\d{1,2})$/.exec(v)
  if (m) return Number(m[1]) * 60 + Number(m[2])
  m = /^(\d+)\s*(?:m|min)\s*(?:(\d+)\s*s?)?$/.exec(v)
  if (m) return Number(m[1]) * 60 + Number(m[2] ?? 0)
  m = /^(\d+(?:\.\d+)?)\s*(?:s|sec)?$/.exec(v)
  if (m) return Math.round(Number(m[1]))
  return NaN
}

/** Message d'erreur lisible, ou null si la durée est réaliste pour ce texte. */
export function validateDuration(sec: number, totalChars: number): string | null {
  const { minSec, maxSec } = durationBounds(totalChars)
  if (!Number.isFinite(sec)) return 'Saisis une durée valide (ex. 45, 90 s, 1:30 ou 2 min).'
  if (sec < minSec) return `Trop court : ${formatDuration(minSec)} minimum pour ce texte.`
  if (sec > maxSec) return `Trop long pour ce texte : ${formatDuration(maxSec)} maximum (le texte serait fini bien avant).`
  return null
}
