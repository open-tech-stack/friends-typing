import type { Result } from '@/types/api'
import { fail, ok } from '@/types/api'

/**
 * URL de l'API NestJS (typerace-api), ex. https://api.exemple.com/api.
 * En développement, `http://localhost:4000/api` est utilisé par défaut ; en production la variable est obligatoire.
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:4000/api')).replace(/\/+$/, '')

const TOKEN_KEY = 'ft:token'
/** Événement émis quand le serveur refuse le jeton (session expirée ou révoquée). */
export const UNAUTHORIZED_EVENT = 'ft:unauthorized'

/**
 * Le jeton JWT vit dans le localStorage (l'API est sur un autre domaine que le frontend : un cookie httpOnly
 * serait un cookie tiers). Il est court (12 h), renouvelé automatiquement et révocable côté serveur.
 */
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
  /** Instants (ms) d'émission et d'expiration lus dans le jeton (sans vérifier la signature : c'est le rôle du serveur). */
  lifetime(): { issuedAt: number; expiresAt: number } | null {
    const token = this.get()
    if (!token) return null
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) as { iat?: number; exp?: number }
      return payload.iat && payload.exp ? { issuedAt: payload.iat * 1000, expiresAt: payload.exp * 1000 } : null
    } catch { return null }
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

const TIMEOUT_MS = 20_000
/** Requêtes GET identiques simultanées : une seule part sur le réseau (les pages interrogent souvent les mêmes routes). */
const inflight = new Map<string, Promise<Result<unknown>>>()

async function send<T>(method: string, path: string, opts: Options): Promise<Result<T>> {
  if (!API_URL) return fail("L'adresse de l'API n'est pas configurée (NEXT_PUBLIC_API_URL).")
  const headers: Record<string, string> = { Accept: 'application/json' }
  const token = tokenStore.get()
  if (token) headers.Authorization = `Bearer ${token}`
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json'

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body), cache: 'no-store', signal: ctrl.signal })
  } catch {
    return fail('Serveur injoignable. Vérifie ta connexion et réessaie.')
  } finally {
    clearTimeout(timer)
  }

  let payload: Envelope<T> | null = null
  try {
    payload = JSON.parse(await res.text(), reviver) as Envelope<T>
  } catch { /* réponse non JSON */ }

  if (res.status === 401 && !opts.keepTokenOn401 && token) {
    tokenStore.clear()
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
  }
  if (res.status === 429) return fail('Trop de requêtes : patiente quelques secondes.')
  if (payload && payload.success === true) return ok(payload.data)
  if (payload && payload.success === false) return fail(payload.error)
  return fail(`Erreur serveur (${res.status})`)
}

export function request<T>(method: string, path: string, opts: Options = {}): Promise<Result<T>> {
  if (method !== 'GET') return send<T>(method, path, opts)
  const key = `${tokenStore.get() ?? ''}|${path}`
  const pending = inflight.get(key) as Promise<Result<T>> | undefined
  if (pending) return pending
  const p = send<T>(method, path, opts).finally(() => inflight.delete(key))
  inflight.set(key, p)
  return p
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
