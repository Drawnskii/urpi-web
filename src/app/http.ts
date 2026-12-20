import { getCurrentTenantId, isSupport, tenantQueries } from '@/features/tenants'
import { configureHttp, leavePage } from '@/shared/api'

import { queryClient } from './query-client'
import { redirectToLogin } from './session'

// Who is calling comes from the session cookie, which the browser sends by itself (same origin
// through the /api proxy). The app adds only the business the user is working in
export function setupHttp() {
  configureHttp({
    getHeaders: (): Record<string, string> => {
      const tenantId = getCurrentTenantId()
      return tenantId ? { 'X-Tenant-ID': tenantId } : {}
    },
    // Streams (EventSource) can't send headers: the business goes in the query string, the cookie by itself
    getStreamParams: () => ({ tenant_id: getCurrentTenantId() }),
    // The session ended (signed out in another tab, or it expired): sign in again, then come back here. A support
    // visit that ended has nothing to sign back into: it says so
    onUnauthorized: () => {
      const tenant = queryClient.getQueryData(tenantQueries.list().queryKey)?.[0]
      if (tenant && isSupport(tenant)) return leavePage('/support')
      void redirectToLogin()
    },
  })
}
