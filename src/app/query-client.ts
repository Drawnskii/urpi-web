import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

import { tenantQueries } from '@/features/tenants'
import { isApiError } from '@/shared/api'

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
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      // 4xx answers won't change on retry; network errors and 5xx get one more try
      retry: (failureCount, error) => !(isApiError(error) && error.status < 500) && failureCount < 1,
    },
  },
})
