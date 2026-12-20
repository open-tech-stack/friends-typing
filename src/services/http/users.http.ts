import type { UsersApi } from '../contracts'
import type { PublicProfile, TR_User } from '@/types/api'
import { del, enc, get, patch, post, tokenStore } from './client'

/** L'identité vient du jeton JWT : les `userId` des contrats ne sont envoyés que par compatibilité. */
export const usersHttp: UsersApi = {
  getById: (userId) => get<TR_User>(`/users/${enc(userId)}`),
  findByHandle: (handle) => get<PublicProfile>(`/users/lookup/${enc(handle.trim().replace(/^@/, ''))}`),
  getPublic: (userId) => get<PublicProfile>(`/users/${enc(userId)}/public`),
  updateProfile: (_userId, p) => patch<TR_User>('/users/me/profile', p),
  updatePreferences: (_userId, p) => patch<TR_User>('/users/me/preferences', p),
  updatePrivacy: (_userId, p) => patch<TR_User>('/users/me/privacy', p),
  recordTest: (_userId, r) => post<TR_User>('/users/me/tests', r),

  async deleteAccount() {
    const r = await del<{ deleted: true }>('/users/me')
    if (r.success) tokenStore.clear()
    return r
  },
}
