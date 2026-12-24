import { http } from '@/shared/api'

import type { BillingDetails } from '../model/buyer'
import type { Charge, Checkout, Entitlements, Plan } from '../model/entitlements'

export const billingApi = {
  // Any member, a support session too. 404 TenantNotFoundError
  getEntitlements: () => http<Entitlements>('/billing/entitlements'),
  // The plans on sale, the cheapest first: anyone's to read
  listPlans: () => http<Plan[]>('/billing/plans'),
  // The rest is the owner's alone. 503 PaymentProviderUnavailableError while Payphone is down or not set up.
  // 409 SubscriptionPaidError (nothing to pay yet), PlanSeatsExceededError or PlanNeedsCardError
  startCheckout: ({ plan, includesSetup }: { plan: string; includesSetup: boolean }) =>
    http<Checkout>('/billing/checkout', { method: 'POST', body: { plan, includes_setup: includesSetup } }),
  // Safe to repeat: a settled charge answers as it is. 404 ChargeNotFoundError
  confirmCharge: (clientTransactionId: string, cardToken: string | null) =>
    http<Charge>('/billing/charges/confirm', {
      method: 'POST',
      body: { client_transaction_id: clientTransactionId, card_token: cardToken },
    }),
  listCharges: () => http<Charge[]>('/billing/charges'),
  // The tax data the invoices are made out to. null: none given, so they go to consumidor final
  getDetails: () => http<BillingDetails | null>('/billing/details'),
  // 422 InvalidBuyerError
  setDetails: (details: BillingDetails) => http<BillingDetails>('/billing/details', { method: 'PUT', body: details }),
  setRenewal: (renews: boolean) => http<void>('/billing/renewal', { method: 'PUT', body: { renews } }),
}
