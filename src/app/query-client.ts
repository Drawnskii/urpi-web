import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

import { billingQueries } from '@/features/billing'
import { supportKeys } from '@/features/support'
import { tenantQueries } from '@/features/tenants'
import { isApiError, queryDefaults } from '@/shared/api'

// Refused over the member's role, a module the plan no longer has, or because the business was suspended: it changed
// while the page was open. Reading the businesses again takes what's no longer theirs off the screen, or says the
// business is suspended; the error itself says why
const ACCESS_CHANGED = ['MissingPermissionError', 'TenantSuspendedError', 'ModuleNotInPlanError']

function handleError(error: Error) {
  if (isApiError(error) && error.code !== null && ACCESS_CHANGED.includes(error.code)) {
    void queryClient.invalidateQueries({ queryKey: tenantQueries.list().queryKey })
  }
  // The plan lapsed or the card went while the page was open: the app reads where it stands and locks
  if (isApiError(error) && (error.code === 'SubscriptionReadOnlyError' || error.code === 'MetaCardRequiredError')) {
    void queryClient.invalidateQueries({ queryKey: billingQueries.entitlements().queryKey })
  }
  // The support session stopped writing (another tab switched it): the banner and the write lock catch up
  if (isApiError(error) && error.code === 'SupportViewOnlyError') {
    void queryClient.invalidateQueries({ queryKey: supportKeys.session() })
  }
}

export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
  defaultOptions: queryDefaults,
})
