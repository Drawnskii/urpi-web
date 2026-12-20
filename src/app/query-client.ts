import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

import { tenantQueries } from '@/features/tenants'
import { isApiError, queryDefaults } from '@/shared/api'

// Refused over the member's role, or because the business was suspended: it changed while the page was open.
// Reading the businesses again takes what's no longer theirs off the screen, or says the business is suspended;
// the error itself says why
function handleError(error: Error) {
  if (isApiError(error) && (error.code === 'MissingPermissionError' || error.code === 'TenantSuspendedError')) {
    void queryClient.invalidateQueries({ queryKey: tenantQueries.list().queryKey })
  }
}

export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
  defaultOptions: queryDefaults,
})
