import type { CertificationsApi } from '../contracts'
import type { CertificationProgress, TR_Certificate } from '@/types/api'
import { enc, get, list, post } from './client'

export const certificationsHttp: CertificationsApi = {
  progress: () => list<CertificationProgress>('/certifications/progress'),
  claim: (_userId, levelId) => post<TR_Certificate>('/certifications/claim', { levelId }),
  listForUser: () => list<TR_Certificate>('/certifications'),
  getById: (id) => get<TR_Certificate>(`/certifications/${enc(id)}`),
  verify: (code) => get<TR_Certificate>(`/certifications/verify/${enc(code.trim())}`),
}
