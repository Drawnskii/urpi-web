import type { LogoutResult } from '@/features/auth'
import type { SupportSession } from '@/features/support'
import { http } from '@/shared/api'

import type { AuditEntry, Enrollment, Staff } from '../model/platform'
import type { Announcement, AgentCatalog, ModelPrice, PublishAnnouncementInput } from '../model/config'
import type { AdminPlan, PlanFields } from '../model/plans'
import type { BusinessStats, Costs, Operations, PlatformRange } from '../model/platform-stats'
import type { TenantAction, TenantPage, TenantRow } from '../model/tenants'

// Each action on a business has its own route
function actionRequest(action: TenantAction): [path: string, method: string, body?: unknown] {
  switch (action.kind) {
    case 'suspend':
      return ['suspension', 'PUT', { reason: action.reason }]
    case 'reactivate':
      return ['suspension', 'DELETE']
    case 'templates':
      return ['templates', 'PUT', { enabled: action.enabled }]
    case 'sync-templates':
      return ['templates/sync', 'POST']
    case 'retry-connection':
      return ['connection/retry', 'POST']
    case 'agent-off':
      return ['agent/off', 'POST']
    case 'feature':
      return [`features/${action.flag}`, 'PUT', { enabled: action.enabled }]
    case 'pilot':
      return ['pilot', 'PUT', { until: action.until, plan: action.plan }]
    case 'plan':
      return ['plan', 'PUT', { plan: action.plan }]
    case 'resend-invitation':
      return [`invitations/${action.invitationId}/resend`, 'POST']
  }
}

export const platformApi = {
  // 401 means "nobody signed in": an answer, which the admin app shows as its sign-in screen
  me: () => http<Staff>('/admin/me', { skipUnauthorizedHandler: true }),
  enroll: () => http<Enrollment>('/admin/mfa/enroll', { method: 'POST' }),
  verify: (code: string) => http<{ verified_until: string }>('/admin/mfa/verify', { method: 'POST', body: { code } }),
  endSession: () => http<void>('/admin/session', { method: 'DELETE' }),
  logout: () => http<LogoutResult>('/auth/admin/logout', { method: 'POST' }),
  auditLog: (params: { limit: number; offset: number }) => http<AuditEntry[]>('/admin/audit-log', { params }),
  tenants: () => http<TenantRow[]>('/admin/tenants'),
  tenant: (tenantId: string) => http<TenantPage>(`/admin/tenants/${tenantId}`),
  // 201: it waits for the owner when the business asks for that
  startSupport: (tenantId: string, input: { reason: string; minutes: number }) =>
    http<SupportSession>(`/admin/tenants/${tenantId}/support`, { method: 'POST', body: input }),
  // A link that opens the session in the business's app, once, for two minutes
  supportLink: (tenantId: string, sessionId: string) =>
    http<{ url: string }>(`/admin/tenants/${tenantId}/support/${sessionId}/ticket`, { method: 'POST' }),
  endSupport: (tenantId: string, sessionId: string) =>
    http<void>(`/admin/tenants/${tenantId}/support/${sessionId}`, { method: 'DELETE' }),
  announcements: () => http<Announcement[]>('/admin/announcements'),
  publishAnnouncement: (input: PublishAnnouncementInput) => http<Announcement>('/admin/announcements', { method: 'POST', body: input }),
  endAnnouncement: (announcementId: string) => http<void>(`/admin/announcements/${announcementId}`, { method: 'DELETE' }),
  modelPrices: () => http<ModelPrice[]>('/admin/config/model-prices'),
  agentCatalog: () => http<AgentCatalog>('/admin/config/agent-catalog'),
  businessStats: ({ from, to }: PlatformRange) => http<BusinessStats>('/admin/stats/business', { params: { from, to } }),
  costs: () => http<Costs>('/admin/stats/costs'),
  plans: () => http<AdminPlan[]>('/admin/plans'),
  createPlan: (body: PlanFields & { code: string }) => http<AdminPlan>('/admin/plans', { method: 'POST', body }),
  updatePlan: (code: string, body: PlanFields) => http<void>(`/admin/plans/${code}`, { method: 'PUT', body }),
  operations: ({ from, to }: PlatformRange) => http<Operations>('/admin/stats/operations', { params: { from, to } }),
  act: (tenantId: string, action: TenantAction) => {
    const [path, method, body] = actionRequest(action)
    return http<void>(`/admin/tenants/${tenantId}/${path}`, { method, body })
  },
}
