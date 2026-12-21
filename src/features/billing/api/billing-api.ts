import { http } from '@/shared/api'

import type { Entitlements } from '../model/entitlements'

export const billingApi = {
  // Any member, a support session too. 404 TenantNotFoundError
  getEntitlements: () => http<Entitlements>('/billing/entitlements'),
}
