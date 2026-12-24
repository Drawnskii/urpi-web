import { useMutation, useQueryClient } from '@tanstack/react-query'

import { onboardingApi } from './onboarding-api'
import { onboardingKeys } from './onboarding-queries'

export function useSkipOnboardingStep() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: onboardingApi.skip,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: onboardingKeys.all }),
  })
}
