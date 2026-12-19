'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { services } from '@/services'
import type { LoginInput, RegisterInput, Result, TR_User } from '@/types/api'

interface AuthContextType {
  /** Identité minimale de la session (même forme qu'avec l'ancien SDK : uid, email, displayName). */
  currentUser: { uid: string; email: string; displayName: string } | null
  userData: TR_User | null
  loading: boolean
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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userData, setUserData] = useState<TR_User | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setUserData(await services.auth.getSession())
  }, [])

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [refresh])

  const login = useCallback(async (input: LoginInput) => {
    const r = await services.auth.login(input)
    if (r.success) setUserData(r.data)
    return r
  }, [])

  const register = useCallback(async (input: RegisterInput) => {
    const r = await services.auth.register(input)
    if (r.success) setUserData(r.data)
    return r
  }, [])

  const logout = useCallback(async () => {
    await services.auth.logout()
    setUserData(null)
  }, [])

  const value = useMemo<AuthContextType>(
    () => ({
      currentUser: userData ? { uid: userData.id, email: userData.email, displayName: userData.fullName } : null,
      userData, loading, login, register, logout, refresh,
    }),
    [userData, loading, login, register, logout, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
