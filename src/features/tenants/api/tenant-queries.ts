import { queryOptions } from '@tanstack/react-query'

import { tenantApi } from './tenant-api'

export const tenantKeys = {
  all: ['tenants'] as const,
  list: () => [...tenantKeys.all, 'list'] as const,
  // The current business's: switching business reloads the page, so no tenant id in the key
  members: () => [...tenantKeys.all, 'members'] as const,
  invitations: () => [...tenantKeys.all, 'invitations'] as const,
  details: () => [...tenantKeys.all, 'details'] as const,
  scheduleOverrides: (from: string, to: string) => [...tenantKeys.all, 'schedule-overrides', from, to] as const,
}

export const tenantQueries = {
  list: () => queryOptions({ queryKey: tenantKeys.list(), queryFn: tenantApi.list }),
  members: () => queryOptions({ queryKey: tenantKeys.members(), queryFn: tenantApi.members }),
  invitations: () => queryOptions({ queryKey: tenantKeys.invitations(), queryFn: tenantApi.invitations }),
  details: () => queryOptions({ queryKey: tenantKeys.details(), queryFn: tenantApi.details }),
  scheduleOverrides: (from: string, to: string) =>
    queryOptions({
      queryKey: tenantKeys.scheduleOverrides(from, to),
      queryFn: () => tenantApi.listScheduleOverrides(from, to),
    }),
}
