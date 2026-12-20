import { http } from '@/shared/api'

import type { Security, SupportMode, SupportSession } from '../model/support'

// The session's own routes are the cookie's: a 401 means it is over, which its screens say themselves
const ofSession = { skipUnauthorizedHandler: true }

export const supportApi = {
  // 204, with the cookie. 401 SupportSessionEndedError: the ticket is spent, old, or the session over
  enter: (ticket: string) => http<void>('/support/session', { method: 'POST', body: { ticket }, ...ofSession }),
  session: () => http<SupportSession>('/support/session', ofSession),
  // 422 without a reason to act
  changeMode: (input: { mode: SupportMode; reason?: string }) =>
    http<SupportSession>('/support/session/mode', { method: 'PUT', body: input, ...ofSession }),
  extend: () => http<SupportSession>('/support/session/extend', { method: 'POST', ...ofSession }),
  exit: () => http<void>('/support/session', { method: 'DELETE', ...ofSession }),

  // The owner's (X-Tenant-ID)
  security: () => http<Security>('/security'),
  allowAccess: (allowed: boolean) => http<void>('/security/support-access', { method: 'PUT', body: { allowed } }),
  approve: (sessionId: string) => http<void>(`/security/support-sessions/${sessionId}/approve`, { method: 'POST' }),
  end: (sessionId: string) => http<void>(`/security/support-sessions/${sessionId}`, { method: 'DELETE' }),
}
