import type { AuthApi } from '../contracts'
import type { TR_User } from '@/types/api'
import { enc, get, post, tokenStore } from './client'

interface Session { user: TR_User; accessToken: string }

async function open(path: string, body: unknown) {
  const r = await post<Session>(path, body, { keepTokenOn401: true })
  if (!r.success) return r
  tokenStore.set(r.data.accessToken)
  return { success: true as const, data: r.data.user }
}

export const authHttp: AuthApi = {
  register: (input) => open('/auth/register', { ...input, username: input.username?.trim() || undefined }),
  login: (input) => open('/auth/login', input),

  async logout() {
    if (tokenStore.get()) await post('/auth/logout').catch(() => undefined)
    tokenStore.clear()
  },

  async logoutEverywhere() {
    const r = await post<{ loggedOut: true }>('/auth/logout-all')
    tokenStore.clear()
    return r
  },

  async getSession() {
    if (!tokenStore.get()) return null
    const r = await get<TR_User>('/auth/session')
    return r.success ? r.data : null
  },

  async refresh() {
    const r = await post<Session>('/auth/refresh')
    if (!r.success) return false
    tokenStore.set(r.data.accessToken)
    return true
  },

  requestPasswordReset: (email) => post('/auth/password-reset', { email }, { keepTokenOn401: true }),
  confirmPasswordReset: (token, password) => post('/auth/password-reset/confirm', { token, password }, { keepTokenOn401: true }),
  checkUsername: (username) => get(`/auth/username-available?username=${enc(username.trim())}`),
}
