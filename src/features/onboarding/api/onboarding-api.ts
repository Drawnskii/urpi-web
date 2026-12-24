import { http } from '@/shared/api'

import type { Onboarding, OnboardingStepKey } from '../model/onboarding'

export const onboardingApi = {
  // The owner's and a support visit's (403 MissingPermissionError)
  get: () => http<Onboarding>('/onboarding'),

  // Optional steps only (422 otherwise). 403 for a support visit or a read-only business
  skip: (step: OnboardingStepKey) => http<void>(`/onboarding/${step}/skip`, { method: 'PUT' }),
}
