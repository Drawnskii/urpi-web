import type { LogoutResult } from '@/features/auth'
import { http } from '@/shared/api'

import type { AuditEntry, Enrollment, Staff } from '../model/platform'

export const platformApi = {
  // 401 means "nobody signed in": an answer, which the admin app shows as its sign-in screen
  me: () => http<Staff>('/admin/me', { skipUnauthorizedHandler: true }),
  enroll: () => http<Enrollment>('/admin/mfa/enroll', { method: 'POST' }),
  verify: (code: string) => http<{ verified_until: string }>('/admin/mfa/verify', { method: 'POST', body: { code } }),
  endSession: () => http<void>('/admin/session', { method: 'DELETE' }),
  logout: () => http<LogoutResult>('/auth/admin/logout', { method: 'POST' }),
  auditLog: (params: { limit: number; offset: number }) => http<AuditEntry[]>('/admin/audit-log', { params }),
}
