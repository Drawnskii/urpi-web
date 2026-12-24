import { http } from '@/shared/api'

import type { Charge, Entitlements } from '../model/entitlements'

export const billingApi = {
  // Any member, a support session too. 404 TenantNotFoundError
  getEntitlements: () => http<Entitlements>('/billing/entitlements'),
  // The rest is the owner's alone. 503 PaymentProviderUnavailableError while Payphone is down or not set up.
  // 409 SubscriptionPaidError: nothing to pay yet
  startCheckout: (includesSetup: boolean) =>
    http<{ pay_url: string }>('/billing/checkout', { method: 'POST', body: { includes_setup: includesSetup } }),
  // Safe to repeat: a settled charge answers as it is. 404 ChargeNotFoundError
  confirmCharge: (clientTransactionId: string, cardToken: string | null) =>
    http<Charge>('/billing/charges/confirm', {
      method: 'POST',
      body: { client_transaction_id: clientTransactionId, card_token: cardToken },
    }),
  listCharges: () => http<Charge[]>('/billing/charges'),
  setRenewal: (renews: boolean) => http<void>('/billing/renewal', { method: 'PUT', body: { renews } }),
}
