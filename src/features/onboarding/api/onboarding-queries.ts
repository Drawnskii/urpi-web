import { queryOptions } from '@tanstack/react-query'

import { onboardingApi } from './onboarding-api'

// The mutation refetches by these keys: change both together
export const onboardingKeys = {
  all: ['onboarding'] as const,
}

export const onboardingQueries = {
  checklist: () =>
    queryOptions({
      queryKey: onboardingKeys.all,
      queryFn: onboardingApi.get,
      // A step is done on another page, and coming back to the dashboard must show it. Complete, it stays complete
      staleTime: (query) => (query.state.data?.complete ? Infinity : 0),
    }),
}
