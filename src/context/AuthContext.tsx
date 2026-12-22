'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { services } from '@/services'
import { tokenStore, UNAUTHORIZED_EVENT } from '@/services/http/client'
import type { LoginInput, RegisterInput, Result, TR_User } from '@/types/api'

interface AuthContextType {
  /** Identité minimale de la session (uid, email, displayName). */
  currentUser: { uid: string; email: string; displayName: string } | null
  userData: TR_User | null
  loading: boolean
  /** Vrai quand le serveur a refusé le jeton (session expirée ou révoquée) : sert à afficher un message à la reconnexion. */
  expired: boolean
  login: (input: LoginInput) => Promise<Result<TR_User>>
  register: (input: RegisterInput) => Promise<Result<TR_User>>
  logout: () => Promise<void>
  /** Recharge l'utilisateur (après un test, une modification de profil…). */
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>')
  return ctx
}

const CACHE_KEY = 'ft:user'

/** Dernier profil connu : affiché immédiatement au rechargement pendant que la session se revalide en arrière-plan. */
const readCache = (): TR_User | null => {
  try {
    if (!tokenStore.get()) return null
    const raw = window.localStorage.getItem(CACHE_KEY)
    return raw ? (JSON.parse(raw, (k, v) => (typeof v === 'string' && /^(createdAt|lastLogin)$/.test(k) ? new Date(v) : v)) as TR_User) : null
  } catch { return null }
}
const writeCache = (u: TR_User | null) => {
  try { if (u) window.localStorage.setItem(CACHE_KEY, JSON.stringify(u)); else window.localStorage.removeItem(CACHE_KEY) } catch { /* indisponible */ }
}

/** Renouvelle le jeton quand la moitié de sa durée de vie est écoulée (session glissante, sans jamais exposer de mot de passe). */
const REFRESH_CHECK_MS = 5 * 60_000

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userData, setUserData] = useState<TR_User | null>(null)
  const [loading, setLoading] = useState(true)
  const [expired, setExpired] = useState(false)

  const apply = useCallback((u: TR_User | null) => { setUserData(u); writeCache(u) }, [])

  const refresh = useCallback(async () => { apply(await services.auth.getSession()) }, [apply])

  useEffect(() => {
    const cached = readCache()
    if (cached) { setUserData(cached); setLoading(false) }
    services.auth.getSession().then(apply).finally(() => setLoading(false))
  }, [apply])

  // Le serveur a refusé le jeton : on vide la session proprement
  useEffect(() => {
    const onUnauthorized = () => { setExpired(true); apply(null) }
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
  }, [apply])

  // Session glissante
  useEffect(() => {
    if (!userData) return
    const t = setInterval(() => {
      const life = tokenStore.lifetime()
      if (life && Date.now() > life.issuedAt + (life.expiresAt - life.issuedAt) / 2) void services.auth.refresh()
    }, REFRESH_CHECK_MS)
    return () => clearInterval(t)
  }, [userData?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const login = useCallback(async (input: LoginInput) => {
    const r = await services.auth.login(input)
    if (r.success) { apply(r.data); setExpired(false) }
    return r
  }, [apply])

  const register = useCallback(async (input: RegisterInput) => {
    const r = await services.auth.register(input)
    if (r.success) { apply(r.data); setExpired(false) }
    return r
  }, [apply])

  const logout = useCallback(async () => {
    await services.auth.logout()
    apply(null)
  }, [apply])

  const value = useMemo<AuthContextType>(
    () => ({
      currentUser: userData ? { uid: userData.id, email: userData.email, displayName: userData.fullName } : null,
      userData, loading, expired, login, register, logout, refresh,
    }),
    [userData, loading, expired, login, register, logout, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
