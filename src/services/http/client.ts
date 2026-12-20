import type { Result } from '@/types/api'
import { fail, ok } from '@/types/api'

/** URL de l'API NestJS (typerace-api), ex. http://localhost:3000/api — vide = mode local (localStorage). */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '')

const TOKEN_KEY = 'ft:token'

export const tokenStore = {
  get(): string | null {
    try { return typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY) } catch { return null }
  },
  set(token: string) {
    try { window.localStorage.setItem(TOKEN_KEY, token) } catch { /* stockage indisponible */ }
  },
  clear() {
    try { window.localStorage.removeItem(TOKEN_KEY) } catch { /* stockage indisponible */ }
  },
}

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/
const DATE_KEYS = new Set(['createdAt', 'lastLogin', 'issuedAt', 'lastUpdated', 'completedAt', 'registrationStart', 'registrationEnd', 'startTime', 'endTime'])

/** Les dates arrivent en ISO : on les convertit en `Date` pour retrouver exactement les types du frontend. */
const reviver = (key: string, value: unknown) => (typeof value === 'string' && DATE_KEYS.has(key) && ISO.test(value) ? new Date(value) : value)

type Envelope<T> = { success: true; data: T } | { success: false; error: string }

interface Options {
  body?: unknown
  /** Ne pas considérer un 401 comme une session expirée (ex. mauvais mot de passe). */
  keepTokenOn401?: boolean
}

export async function request<T>(method: string, path: string, opts: Options = {}): Promise<Result<T>> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  const token = tokenStore.get()
  if (token) headers.Authorization = `Bearer ${token}`
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json'

  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body), cache: 'no-store' })
  } catch {
    return fail('Serveur injoignable. Vérifie ta connexion et réessaie.')
  }

  let payload: Envelope<T> | null = null
  try {
    payload = JSON.parse(await res.text(), reviver) as Envelope<T>
  } catch { /* réponse non JSON */ }

  if (res.status === 401 && !opts.keepTokenOn401) tokenStore.clear()
  if (payload && payload.success === true) return ok(payload.data)
  if (payload && payload.success === false) return fail(payload.error)
  return fail(`Erreur serveur (${res.status})`)
}

export const get = <T,>(path: string) => request<T>('GET', path)
export const post = <T,>(path: string, body?: unknown, opts?: Omit<Options, 'body'>) => request<T>('POST', path, { body: body ?? {}, ...opts })
export const patch = <T,>(path: string, body: unknown) => request<T>('PATCH', path, { body })
export const del = <T,>(path: string) => request<T>('DELETE', path)

/** Pour les listes : en cas d'erreur, liste vide (la page reste utilisable). */
export async function list<T>(path: string): Promise<T[]> {
  const r = await get<T[]>(path)
  return r.success ? r.data : []
}

export const enc = encodeURIComponent
