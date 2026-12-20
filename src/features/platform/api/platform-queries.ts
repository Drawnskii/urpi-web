import { keepPreviousData, queryOptions } from '@tanstack/react-query'

import { AUDIT_PAGE_SIZE, msUntilLocked } from '../model/platform'
import { platformApi } from './platform-api'

export const platformQueries = {
  all: () => ['platform'] as const,
  // Read again when the admin session runs out, so the screen locks by itself
  me: () =>
    queryOptions({
      queryKey: [...platformQueries.all(), 'me'],
      queryFn: platformApi.me,
      staleTime: Infinity,
      retry: false,
      refetchInterval: (query) => (query.state.error ? false : msUntilLocked(query.state.data?.verified_until)),
    }),
  // One more than the page, to know whether there is a next one
  auditLog: (page: number) =>
    queryOptions({
      queryKey: [...platformQueries.all(), 'audit-log', page],
      queryFn: () => platformApi.auditLog({ limit: AUDIT_PAGE_SIZE + 1, offset: (page - 1) * AUDIT_PAGE_SIZE }),
      placeholderData: keepPreviousData,
    }),
  tenants: () => queryOptions({ queryKey: [...platformQueries.all(), 'tenants'], queryFn: platformApi.tenants }),
  tenant: (tenantId: string) =>
    queryOptions({
      queryKey: [...platformQueries.all(), 'tenants', tenantId],
      queryFn: () => platformApi.tenant(tenantId),
    }),
}
