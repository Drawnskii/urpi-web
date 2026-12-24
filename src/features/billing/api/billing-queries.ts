import { queryOptions } from '@tanstack/react-query'

import { tenantQueries } from '@/features/tenants'

import { billingApi } from './billing-api'

export const billingKeys = {
  all: ['billing'] as const,
  entitlements: () => [...billingKeys.all, 'entitlements'] as const,
  charges: () => [...billingKeys.all, 'charges'] as const,
  details: () => [...billingKeys.all, 'details'] as const,
  plans: () => [...billingKeys.all, 'plans'] as const,
}

// A status moves with the clock, not with anything the app does: a few minutes old is as good as fresh
export const billingQueries = {
  entitlements: () =>
    queryOptions({ queryKey: billingKeys.entitlements(), queryFn: billingApi.getEntitlements, staleTime: 300_000 }),
  plans: () => queryOptions({ queryKey: billingKeys.plans(), queryFn: billingApi.listPlans, staleTime: 300_000 }),
  charges: () => queryOptions({ queryKey: billingKeys.charges(), queryFn: billingApi.listCharges }),
  details: () => queryOptions({ queryKey: billingKeys.details(), queryFn: billingApi.getDetails }),
  // What became of the payment Payphone sent the owner back from. A query, so arriving asks once, with its own
  // key: the plan and the history it makes stale are read again
  confirmation: (clientTransactionId: string, cardToken: string | null) =>
    queryOptions({
      queryKey: ['billing-confirmation', clientTransactionId, cardToken] as const,
      queryFn: async ({ client }) => {
        const charge = await billingApi.confirmCharge(clientTransactionId, cardToken)
        void client.invalidateQueries({ queryKey: billingKeys.all })
        void client.invalidateQueries({ queryKey: tenantQueries.list().queryKey }) // another plan, other modules
        return charge
      },
      staleTime: Infinity,
    }),
}
