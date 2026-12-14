import { queryOptions } from '@tanstack/react-query'

import type { PaymentFilters } from '../model/payments'
import { paymentsApi } from './payments-api'

// Every change invalidates by these keys: change both together
export const paymentsKeys = {
  all: ['payments'] as const,
  lists: () => [...paymentsKeys.all, 'list'] as const,
  list: (filters: PaymentFilters) => [...paymentsKeys.lists(), filters] as const,
  counts: () => [...paymentsKeys.all, 'counts'] as const,
  methods: () => [...paymentsKeys.all, 'methods'] as const,
  settings: () => [...paymentsKeys.all, 'settings'] as const,
}

// A receipt arrives while a member works on something else: the lists and the badge look again every half minute
export const RECEIPTS_POLL_MS = 30_000

export const paymentsQueries = {
  list: (filters: PaymentFilters = {}) =>
    queryOptions({
      queryKey: paymentsKeys.list(filters),
      queryFn: () => paymentsApi.list(filters),
      refetchInterval: RECEIPTS_POLL_MS,
    }),
  counts: () =>
    queryOptions({ queryKey: paymentsKeys.counts(), queryFn: paymentsApi.counts, refetchInterval: RECEIPTS_POLL_MS }),
  methods: () => queryOptions({ queryKey: paymentsKeys.methods(), queryFn: paymentsApi.listMethods }),
  settings: () => queryOptions({ queryKey: paymentsKeys.settings(), queryFn: paymentsApi.getSettings }),
}
