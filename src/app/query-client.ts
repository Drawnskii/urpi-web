import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

import { tenantQueries } from '@/features/tenants'
import { isApiError, queryDefaults } from '@/shared/api'

// Refused over the member's role: it changed while the page was open. Reading the businesses again
// takes what's no longer theirs off the screen; the error itself says why
function handleError(error: Error) {
  if (isApiError(error) && error.code === 'MissingPermissionError') {
    void queryClient.invalidateQueries({ queryKey: tenantQueries.list().queryKey })
  }
}

export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
  defaultOptions: queryDefaults,
})
