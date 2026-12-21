import { queryOptions } from '@tanstack/react-query'

import { billingApi } from './billing-api'

export const billingKeys = {
  all: ['billing'] as const,
  entitlements: () => [...billingKeys.all, 'entitlements'] as const,
}

// A status moves with the clock, not with anything the app does: a few minutes old is as good as fresh
export const billingQueries = {
  entitlements: () =>
    queryOptions({ queryKey: billingKeys.entitlements(), queryFn: billingApi.getEntitlements, staleTime: 300_000 }),
}
