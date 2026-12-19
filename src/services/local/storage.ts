const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/

/** Relit les dates ISO stockées en JSON et en refait des objets Date. */
const reviver = (_: string, v: unknown) => (typeof v === 'string' && ISO.test(v) ? new Date(v) : v)

const isBrowser = () => typeof window !== 'undefined'

export function readJson<T>(key: string): T | null {
  if (!isBrowser()) return null
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw, reviver) as T) : null
  } catch {
    return null
  }
}

export function writeJson(key: string, value: unknown) {
  if (!isBrowser()) return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* stockage plein ou indisponible : on ignore */
  }
}

export function removeKey(key: string) {
  if (isBrowser()) window.localStorage.removeItem(key)
}

export const uid = (prefix = '') => `${prefix}${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`

export async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
}
