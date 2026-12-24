import { keepPreviousData, queryOptions } from '@tanstack/react-query'

import { AUDIT_PAGE_SIZE, msUntilLocked } from '../model/platform'
import type { PlatformRange } from '../model/platform-stats'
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
  plans: () => queryOptions({ queryKey: [...platformQueries.all(), 'plans'], queryFn: platformApi.plans }),
  // The numbers move all day but are read, not watched: a minute of staleness is fine
  announcements: () => queryOptions({ queryKey: [...platformQueries.all(), 'announcements'], queryFn: platformApi.announcements }),
  // Settings and seed data: they change with a deploy
  modelPrices: () => queryOptions({ queryKey: [...platformQueries.all(), 'config', 'model-prices'], queryFn: platformApi.modelPrices, staleTime: 5 * 60_000 }),
  agentCatalog: () => queryOptions({ queryKey: [...platformQueries.all(), 'config', 'agent-catalog'], queryFn: platformApi.agentCatalog, staleTime: 5 * 60_000 }),
  businessStats: (range: PlatformRange) =>
    queryOptions({
      queryKey: [...platformQueries.all(), 'stats', 'business', range],
      queryFn: () => platformApi.businessStats(range),
      staleTime: 60_000,
    }),
  costs: () =>
    queryOptions({ queryKey: [...platformQueries.all(), 'stats', 'costs'], queryFn: platformApi.costs, staleTime: 60_000 }),
  // The queues are what is waiting right now: read again every half minute while the page is open
  operations: (range: PlatformRange) =>
    queryOptions({
      queryKey: [...platformQueries.all(), 'stats', 'operations', range],
      queryFn: () => platformApi.operations(range),
      refetchInterval: 30_000,
    }),
  tenant: (tenantId: string) =>
    queryOptions({
      queryKey: [...platformQueries.all(), 'tenants', tenantId],
      queryFn: () => platformApi.tenant(tenantId),
    }),
}
